import { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";
import {
  addSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
} from "../firebase";
import SubjectCard from "../components/SubjectCard";
import Icon from "../components/Icon";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import { useToast } from "../components/Toast";
import { useConfirm } from "../components/ConfirmDialog";

// Every B.Tech subject has 5 units, so this is fixed
const UNITS = 5;

const EMPTY_FORM = { name: "", code: "" };

function Subjects() {
  const { user } = useAuth();
  const showToast = useToast();
  const confirm = useConfirm();

  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null); // null = adding new

  // Load subjects when the page opens
  useEffect(() => {
    async function load() {
      try {
        setError("");
        const list = await getSubjects(user.uid);
        setSubjects(list);
      } catch (err) {
        console.error("Could not load subjects:", err);
        setError(err.message || "Could not load subjects.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user.uid]);

  // Reload the list after add / edit / delete
  async function refreshSubjects() {
    const list = await getSubjects(user.uid);
    setSubjects(list);
  }

  // Update one form field
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Add or update a subject
  async function handleSubmit(e) {
    e.preventDefault();

    const name = form.name.trim();
    const code = form.code.trim();

    // Validation
    if (!name) {
      setError("Subject name is required.");
      return;
    }

    try {
      setError("");
      setSaving(true);

      if (editingId) {
        await updateSubject(user.uid, editingId, { name, code, units: UNITS });
      } else {
        await addSubject(user.uid, { name, code, units: UNITS });
      }

      showToast(editingId ? "Subject updated" : "Subject added");

      await refreshSubjects();
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      console.error("Could not save subject:", err);
      setError(err.message || "Could not save subject.");
    } finally {
      setSaving(false);
    }
  }

  // Fill the form with the subject to edit
  function handleEdit(subject) {
    setEditingId(subject.id);
    setForm({
      name: subject.name,
      code: subject.code || "",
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

  // Delete after confirmation
  async function handleDelete(subject) {
    const sure = await confirm({
      title: "Delete subject?",
      message: `"${subject.name}" and all its attendance, marks and study notes will be deleted. This cannot be undone.`,
      confirmText: "Delete subject",
    });
    if (!sure) return;

    try {
      setError("");
      setSaving(true);

      await deleteSubject(user.uid, subject.id);
      showToast("Subject deleted");

      // If this subject was being edited, reset the form
      if (editingId === subject.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }

      await refreshSubjects();
    } catch (err) {
      console.error("Could not delete subject:", err);
      setError(err.message || "Could not delete subject.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      <div className="page-head">
        <h1>Subjects</h1>
        <p className="page-sub">Add the subjects you study. Every other page uses this list.</p>
      </div>

      {/* Add / Edit form */}
      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="form-head">
          <span className="form-head-icon">
            <Icon name={editingId ? "pencil" : "plus"} />
          </span>
          <h3>{editingId ? "Edit subject" : "Add a subject"}</h3>
          {editingId && <span className="badge-teal">Editing</span>}
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="subject-name">Subject name</label>
            <input
              id="subject-name"
              className="input"
              name="name"
              placeholder="e.g. Data Structures"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="subject-code">
              Subject code <span className="optional">(optional)</span>
            </label>
            <input
              id="subject-code"
              className="input"
              name="code"
              placeholder="e.g. KCS301"
              value={form.code}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-actions">
          <button className="button" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update subject" : "Add subject"}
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

      {/* Empty state */}
      {subjects.length === 0 && !error && (
        <EmptyState
          icon="book"
          title="No subjects yet"
          text="Add your first subject using the form above."
        />
      )}

      {/* Subject list */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: "16px",
        }}
      >
        {subjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            onEdit={handleEdit}
            onDelete={handleDelete}
            disabled={saving}
          />
        ))}
      </div>
    </div>
  );
}

export default Subjects;