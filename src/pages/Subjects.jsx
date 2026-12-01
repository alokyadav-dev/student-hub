import { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";
import {
  addSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
} from "../firebase";
import SubjectCard from "../components/SubjectCard";
import Loader from "../components/Loader";

// Every B.Tech subject has 5 units, so this is fixed
const UNITS = 5;

const EMPTY_FORM = { name: "", code: "" };

function Subjects() {
  const { user } = useAuth();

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
    const sure = window.confirm(
      `Delete "${subject.name}"? Its attendance, marks and study notes will also be deleted.`
    );
    if (!sure) return;

    try {
      setError("");
      setSaving(true);

      await deleteSubject(user.uid, subject.id);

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
      <h1 style={{ marginBottom: "16px" }}>Subjects</h1>

      {/* Add / Edit form */}
      <form
        className="card"
        onSubmit={handleSubmit}
        style={{ marginBottom: "20px", display: "grid", gap: "12px" }}
      >
        <h3>{editingId ? "Edit subject" : "Add a subject"}</h3>

        <input
          className="input"
          name="name"
          placeholder="Subject name (required)"
          value={form.name}
          onChange={handleChange}
        />

        <input
          className="input"
          name="code"
          placeholder="Subject code (optional)"
          value={form.code}
          onChange={handleChange}
        />

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button className="button" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update subject" : "Add subject"}
          </button>

          {editingId && (
            <button
              className="button"
              type="button"
              onClick={handleCancelEdit}
              disabled={saving}
              style={{ background: "var(--muted)" }}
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
        <div className="card" style={{ textAlign: "center", color: "var(--muted)" }}>
          No subjects yet. Add your first subject using the form above.
        </div>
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