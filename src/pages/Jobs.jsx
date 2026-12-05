import { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";
import { addJob, getJobs, updateJob, deleteJob } from "../firebase";
import { daysLeft } from "../utils/dates";
import JobCard from "../components/JobCard";
import Icon from "../components/Icon";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import { useToast } from "../components/Toast";
import { useConfirm } from "../components/ConfirmDialog";

const PLATFORMS = ["LinkedIn", "Naukri", "Indeed", "Company site", "Other"];

const STATUS_OPTIONS = [
  { value: "saved", label: "Saved" },
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

const TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "soon", label: "Expiring soon" },
  { key: "expired", label: "Expired" },
];

const EMPTY_FORM = {
  title: "",
  company: "",
  link: "",
  platform: "LinkedIn",
  expiryDate: "",
  status: "saved",
  notes: "",
};

// Expired: past date. Soon: today to 2 days left. Active: everything else.
function getExpiryState(days) {
  if (days < 0) return "expired";
  if (days <= 2) return "soon";
  return "active";
}

// Add https:// if the user pasted a link without it
function cleanLink(link) {
  const text = link.trim();
  if (!text) return "";
  return /^https?:\/\//i.test(text) ? text : `https://${text}`;
}

function Jobs() {
  const { user } = useAuth();
  const showToast = useToast();
  const confirm = useConfirm();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null); // null = adding new
  const [activeTab, setActiveTab] = useState("all");

  // Load jobs when the page opens
  useEffect(() => {
    async function load() {
      try {
        setError("");
        const list = await getJobs(user.uid);
        setJobs(list);
      } catch (err) {
        console.error("Could not load jobs:", err);
        setError(err.message || "Could not load jobs.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user.uid]);

  // Reload the list after add / edit / delete
  async function refreshJobs() {
    const list = await getJobs(user.uid);
    setJobs(list);
  }

  // Update one form field
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Add or update a job
  async function handleSubmit(e) {
    e.preventDefault();

    const data = {
      title: form.title.trim(),
      company: form.company.trim(),
      link: cleanLink(form.link),
      platform: form.platform,
      expiryDate: form.expiryDate,
      status: form.status,
      notes: form.notes.trim(),
    };

    // Validation
    if (!data.title) {
      setError("Job title is required.");
      return;
    }
    if (!data.company) {
      setError("Company is required.");
      return;
    }
    if (!data.expiryDate) {
      setError("Expiry date is required.");
      return;
    }

    try {
      setError("");
      setSaving(true);

      if (editingId) {
        await updateJob(user.uid, editingId, data);
      } else {
        await addJob(user.uid, data);
      }

      showToast(editingId ? "Job updated" : "Job added");

      await refreshJobs();
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      console.error("Could not save job:", err);
      setError(err.message || "Could not save job.");
    } finally {
      setSaving(false);
    }
  }

  // Fill the form with the job to edit
  function handleEdit(job) {
    setEditingId(job.id);
    setForm({
      title: job.title || "",
      company: job.company || "",
      link: job.link || "",
      platform: job.platform || "Other",
      expiryDate: job.expiryDate || "",
      status: job.status || "saved",
      notes: job.notes || "",
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Stop editing
  function handleCancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  // Change only the status (from the dropdown on the card)
  async function handleStatusChange(job, status) {
    try {
      setError("");
      setSaving(true);

      await updateJob(user.uid, job.id, { status });
      showToast("Status updated");

      // Update the list on screen
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, status } : j)));
    } catch (err) {
      console.error("Could not change status:", err);
      setError(err.message || "Could not change status.");
    } finally {
      setSaving(false);
    }
  }

  // Delete after confirmation
  async function handleDelete(job) {
    const sure = await confirm({
      title: "Delete this job?",
      message: `"${job.title}" at ${job.company} will be removed from your dashboard.`,
      confirmText: "Delete job",
    });
    if (!sure) return;

    try {
      setError("");
      setSaving(true);

      await deleteJob(user.uid, job.id);
      showToast("Job deleted");

      // If this job was being edited, reset the form
      if (editingId === job.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }

      await refreshJobs();
    } catch (err) {
      console.error("Could not delete job:", err);
      setError(err.message || "Could not delete job.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader />;
  }

  // Add days left and state to every job, soonest expiry first
  const jobList = jobs
    .map((job) => {
      const days = daysLeft(job.expiryDate);
      return { job, days, state: getExpiryState(days) };
    })
    .sort((a, b) => a.job.expiryDate.localeCompare(b.job.expiryDate));

  // Count for each tab
  const counts = {
    all: jobList.length,
    active: jobList.filter((x) => x.state === "active").length,
    soon: jobList.filter((x) => x.state === "soon").length,
    expired: jobList.filter((x) => x.state === "expired").length,
  };

  // Jobs of the selected tab
  const visibleJobs =
    activeTab === "all" ? jobList : jobList.filter((x) => x.state === activeTab);

  return (
    <div>
      <div className="page-head">
        <h1>Jobs Dashboard</h1>
        <p className="page-sub">Save job openings and never miss a deadline.</p>
      </div>

      {/* Add / Edit form */}
      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="form-head">
          <span className="form-head-icon">
            <Icon name={editingId ? "pencil" : "plus"} />
          </span>
          <h3>{editingId ? "Edit job" : "Add a job"}</h3>
          {editingId && <span className="badge-teal">Editing</span>}
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="job-title">Job title</label>
            <input
              id="job-title"
              className="input"
              name="title"
              placeholder="e.g. React Developer Intern"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="job-company">Company</label>
            <input
              id="job-company"
              className="input"
              name="company"
              placeholder="e.g. TechNova"
              value={form.company}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="job-link">
              Job link <span className="optional">(optional)</span>
            </label>
            <input
              id="job-link"
              className="input"
              name="link"
              placeholder="https://..."
              value={form.link}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="job-platform">Platform</label>
            <select
              id="job-platform"
              className="input"
              name="platform"
              value={form.platform}
              onChange={handleChange}
            >
              {PLATFORMS.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="job-expiry">Expiry date</label>
            <input
              id="job-expiry"
              className="input"
              type="date"
              name="expiryDate"
              value={form.expiryDate}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="job-status">Status</label>
            <select
              id="job-status"
              className="input"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field span-2">
            <label htmlFor="job-notes">
              Notes <span className="optional">(optional)</span>
            </label>
            <textarea
              id="job-notes"
              className="input"
              name="notes"
              rows="3"
              placeholder="Anything to remember about this job"
              value={form.notes}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-actions">
          <button className="button" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update job" : "Add job"}
          </button>

          {editingId && (
            <button
              className="button button-ghost"
              type="button"
              onClick={handleCancelEdit}
              disabled={saving}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Error message */}
      {error && (
        <p
          role="alert"
          style={{
            color: "var(--red)",
            background: "var(--red-bg)",
            padding: "10px 12px",
            borderRadius: "8px",
            marginBottom: "16px",
            fontSize: "14px",
          }}
        >
          {error}
        </p>
      )}

      {/* Filter tabs with counts */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        {TABS.map((tab) => {
          const selected = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              className={selected ? "button" : "button button-ghost"}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label} ({counts[tab.key]})
            </button>
          );
        })}
      </div>

      {/* Empty states */}
      {jobList.length === 0 && !error && (
        <EmptyState
          icon="briefcase"
          title="No jobs yet"
          text="Add your first job using the form above."
        />
      )}

      {jobList.length > 0 && visibleJobs.length === 0 && (
        <EmptyState
          icon="briefcase"
          title="No jobs in this tab"
          text="Try another filter or add a new job."
        />
      )}

      {/* Job list */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "16px",
        }}
      >
        {visibleJobs.map(({ job, days, state }) => (
          <JobCard
            key={job.id}
            job={job}
            days={days}
            state={state}
            statusOptions={STATUS_OPTIONS}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
            disabled={saving}
          />
        ))}
      </div>
    </div>
  );
}

export default Jobs;