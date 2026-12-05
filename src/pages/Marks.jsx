import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import {
  getSubjects,
  getMarks,
  addMark,
  updateMark,
  deleteMark,
} from "../firebase";
import { getMarksZone, getZoneLabel } from "../utils/zones";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { useConfirm } from "../components/ConfirmDialog";

// Badge and bar color for each zone
const BADGE_CLASS = {
  green: "badge-green",
  yellow: "badge-yellow",
  red: "badge-red",
};
const BAR_COLOR = {
  green: "var(--green)",
  yellow: "var(--yellow)",
  red: "var(--red)",
};

// Total obtained, total max and percentage for a list of marks
function getTotals(list) {
  const obtained = list.reduce((sum, m) => sum + m.obtained, 0);
  const max = list.reduce((sum, m) => sum + m.max, 0);
  const percent = max > 0 ? (obtained * 100) / max : 0;
  return { obtained, max, percent };
}

// 66.666 -> "66.7%", 50 -> "50%"
function formatPercent(percent) {
  return `${Number(percent.toFixed(1))}%`;
}

// Empty form (keeps the chosen subject so the next exam is quick to add)
function emptyForm(subjectId) {
  return { subjectId, examName: "", obtained: "", max: "" };
}

function Marks() {
  const { user } = useAuth();
  const showToast = useToast();
  const confirm = useConfirm();

  const [subjects, setSubjects] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState(emptyForm(""));
  const [editingId, setEditingId] = useState(null); // null = adding new

  // Load subjects and marks together
  useEffect(() => {
    async function load() {
      try {
        setError("");
        const [subjectList, markList] = await Promise.all([
          getSubjects(user.uid),
          getMarks(user.uid),
        ]);
        setSubjects(subjectList);
        setMarks(markList);

        // Select the first subject in the form
        if (subjectList.length > 0) {
          setForm(emptyForm(subjectList[0].id));
        }
      } catch (err) {
        console.error("Could not load marks:", err);
        setError(err.message || "Could not load marks.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user.uid]);

  // Reload marks after add / edit / delete
  async function refreshMarks() {
    const list = await getMarks(user.uid);
    setMarks(list);
  }

  // Update one form field
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Add or update a mark
  async function handleSubmit(e) {
    e.preventDefault();

    const examName = form.examName.trim();
    const obtainedText = form.obtained.trim();
    const maxText = form.max.trim();
    const obtained = Number(obtainedText);
    const max = Number(maxText);

    // Validation
    if (!form.subjectId) {
      setError("Please choose a subject.");
      return;
    }
    if (!examName) {
      setError("Exam name is required (for example CT-1).");
      return;
    }
    if (
      obtainedText === "" ||
      maxText === "" ||
      !Number.isFinite(obtained) ||
      !Number.isFinite(max)
    ) {
      setError("Obtained marks and max marks must be numbers.");
      return;
    }
    if (obtained < 0) {
      setError("Obtained marks cannot be negative.");
      return;
    }
    if (max <= 0) {
      setError("Max marks must be greater than 0.");
      return;
    }
    if (obtained > max) {
      setError("Obtained marks cannot be more than max marks.");
      return;
    }

    const data = { subjectId: form.subjectId, examName, obtained, max };

    try {
      setError("");
      setSaving(true);

      if (editingId) {
        await updateMark(user.uid, editingId, data);
      } else {
        await addMark(user.uid, data);
      }

      showToast(editingId ? "Marks updated" : "Marks added");

      await refreshMarks();
      setForm(emptyForm(form.subjectId));
      setEditingId(null);
    } catch (err) {
      console.error("Could not save mark:", err);
      setError(err.message || "Could not save mark.");
    } finally {
      setSaving(false);
    }
  }

  // Fill the form with the mark to edit
  function handleEdit(mark) {
    setEditingId(mark.id);
    setForm({
      subjectId: mark.subjectId,
      examName: mark.examName,
      obtained: String(mark.obtained),
      max: String(mark.max),
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Stop editing
  function handleCancelEdit() {
    setEditingId(null);
    setForm(emptyForm(form.subjectId));
    setError("");
  }

  // Delete after confirmation
  async function handleDelete(mark) {
    const sure = await confirm({
      title: "Delete these marks?",
      message: `The marks of "${mark.examName}" will be removed.`,
      confirmText: "Delete marks",
    });
    if (!sure) return;

    try {
      setError("");
      setSaving(true);

      await deleteMark(user.uid, mark.id);
      showToast("Marks deleted");

      // If this mark was being edited, reset the form
      if (editingId === mark.id) {
        setEditingId(null);
        setForm(emptyForm(form.subjectId));
      }

      await refreshMarks();
    } catch (err) {
      console.error("Could not delete mark:", err);
      setError(err.message || "Could not delete mark.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader />;
  }

  // Overall result: only marks that belong to existing subjects
  const subjectIds = subjects.map((s) => s.id);
  const overallMarks = marks.filter((m) => subjectIds.includes(m.subjectId));
  const overall = getTotals(overallMarks);
  const overallZone = getMarksZone(overall.percent);

  return (
    <div>
      <div className="page-head">
        <h1>Sessional Marks</h1>
        <p className="page-sub">Track CT and assignment marks and see your zone for every subject.</p>
      </div>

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

      {/* Empty state: no subjects */}
      {subjects.length === 0 && !error && (
        <EmptyState icon="chart" title="No subjects yet" text="Add subjects first to enter marks.">
          <Link to="/subjects" className="button">
            Go to Subjects
          </Link>
        </EmptyState>
      )}

      {subjects.length > 0 && (
        <>
          {/* Overall result */}
          <div className="card" style={{ marginBottom: "20px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "8px",
                marginBottom: "6px",
              }}
            >
              <h3>Overall</h3>
              {overall.max > 0 && (
                <span className={BADGE_CLASS[overallZone]}>
                  {getZoneLabel(overallZone)}
                </span>
              )}
            </div>

            {overall.max > 0 ? (
              <>
                <p style={{ fontSize: "28px", fontWeight: "700" }}>
                  {formatPercent(overall.percent)}
                </p>
                <p
                  style={{
                    color: "var(--muted)",
                    fontSize: "14px",
                    marginBottom: "10px",
                  }}
                >
                  {overall.obtained} / {overall.max} marks across all subjects
                </p>
                <div className="progress">
                  <div
                    className="progress-bar"
                    style={{
                      width: `${overall.percent}%`,
                      background: BAR_COLOR[overallZone],
                    }}
                  />
                </div>
              </>
            ) : (
              <p style={{ color: "var(--muted)" }}>
                No marks added yet. Add your first exam below.
              </p>
            )}
          </div>

          {/* Add / Edit form */}
          <form className="card form-card" onSubmit={handleSubmit}>
            <div className="form-head">
              <span className="form-head-icon">
                <Icon name={editingId ? "pencil" : "plus"} />
              </span>
              <h3>{editingId ? "Edit marks" : "Add marks"}</h3>
              {editingId && <span className="badge-teal">Editing</span>}
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="marks-subject">Subject</label>
                <select
                  id="marks-subject"
                  className="input"
                  name="subjectId"
                  value={form.subjectId}
                  onChange={handleChange}
                >
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="marks-exam">Exam name</label>
                <input
                  id="marks-exam"
                  className="input"
                  name="examName"
                  placeholder="CT-1, CT-2, Assignment"
                  value={form.examName}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label htmlFor="marks-obtained">Obtained marks</label>
                <input
                  id="marks-obtained"
                  className="input"
                  type="number"
                  step="any"
                  name="obtained"
                  placeholder="e.g. 24"
                  value={form.obtained}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label htmlFor="marks-max">Max marks</label>
                <input
                  id="marks-max"
                  className="input"
                  type="number"
                  step="any"
                  name="max"
                  placeholder="e.g. 30"
                  value={form.max}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button className="button" type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update marks" : "Add marks"}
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

          {/* Subject-wise result */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "16px",
            }}
          >
            {subjects.map((subject) => {
              const subjectMarks = marks.filter((m) => m.subjectId === subject.id);
              const totals = getTotals(subjectMarks);
              const zone = getMarksZone(totals.percent);

              return (
                <div className="card" key={subject.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "10px",
                    }}
                  >
                    <h3>{subject.name}</h3>
                    {subjectMarks.length > 0 && (
                      <span className={BADGE_CLASS[zone]}>{getZoneLabel(zone)}</span>
                    )}
                  </div>

                  {subjectMarks.length === 0 ? (
                    <p style={{ color: "var(--muted)", fontSize: "14px" }}>
                      No exams added yet.
                    </p>
                  ) : (
                    <>
                      {/* Exams list */}
                      <div style={{ display: "grid", gap: "8px", marginBottom: "12px" }}>
                        {subjectMarks.map((mark) => (
                          <div
                            key={mark.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "8px",
                              flexWrap: "wrap",
                              borderBottom: "1px solid var(--border)",
                              paddingBottom: "8px",
                            }}
                          >
                            <span>
                              <strong>{mark.examName}</strong>: {mark.obtained} /{" "}
                              {mark.max}
                            </span>

                            <span style={{ display: "flex", gap: "6px" }}>
                              <button
                                className="button button-ghost button-sm"
                                disabled={saving}
                                onClick={() => handleEdit(mark)}
                              >
                                Edit
                              </button>
                              <button
                                className="button button-danger button-sm"
                                disabled={saving}
                                onClick={() => handleDelete(mark)}
                              >
                                Delete
                              </button>
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Total, percentage and bar */}
                      <p style={{ fontSize: "14px", color: "var(--muted)" }}>
                        Total: {totals.obtained} / {totals.max}
                      </p>
                      <p
                        style={{
                          fontSize: "24px",
                          fontWeight: "700",
                          marginBottom: "8px",
                        }}
                      >
                        {formatPercent(totals.percent)}
                      </p>
                      <div className="progress">
                        <div
                          className="progress-bar"
                          style={{
                            width: `${totals.percent}%`,
                            background: BAR_COLOR[zone],
                          }}
                        />
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default Marks;