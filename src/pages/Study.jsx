import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getSubjects, getUnits, saveUnit } from "../firebase";
import Loader from "../components/Loader";

function Study() {
  const { user } = useAuth();

  const [subjects, setSubjects] = useState([]);
  const [selectedId, setSelectedId] = useState("");

  const [unitData, setUnitData] = useState({}); // saved data: { 1: { done, note } }
  const [drafts, setDrafts] = useState({}); // note text being typed: { 1: "text" }

  const [loading, setLoading] = useState(true);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedUnit, setSavedUnit] = useState(null); // unit that just got "Saved"
  const [error, setError] = useState("");

  // Load subjects when the page opens
  useEffect(() => {
    async function load() {
      try {
        setError("");
        const list = await getSubjects(user.uid);
        setSubjects(list);

        // Select the first subject
        if (list.length > 0) {
          setSelectedId(list[0].id);
        }
      } catch (err) {
        console.error("Could not load subjects:", err);
        setError(err.message || "Could not load subjects.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user.uid]);

  // Load the units whenever a subject is selected
  useEffect(() => {
    if (!selectedId) return;

    let cancelled = false; // ignore old answers if the subject changed

    async function loadUnits() {
      try {
        setError("");
        setUnitsLoading(true);

        const list = await getUnits(user.uid, selectedId);
        if (cancelled) return;

        const saved = {};
        const text = {};
        list.forEach((u) => {
          saved[u.unitNumber] = { done: !!u.done, note: u.note || "" };
          text[u.unitNumber] = u.note || "";
        });

        setUnitData(saved);
        setDrafts(text);
      } catch (err) {
        if (cancelled) return;
        console.error("Could not load units:", err);
        setError(err.message || "Could not load units.");
      } finally {
        if (!cancelled) setUnitsLoading(false);
      }
    }

    loadUnits();

    return () => {
      cancelled = true;
    };
  }, [user.uid, selectedId]);

  // Tick / untick a unit (saves immediately)
  async function handleToggle(unitNumber, done) {
    try {
      setError("");
      setSaving(true);

      await saveUnit(user.uid, selectedId, unitNumber, { done });

      setUnitData((prev) => ({
        ...prev,
        [unitNumber]: { done, note: prev[unitNumber]?.note || "" },
      }));
    } catch (err) {
      console.error("Could not save unit:", err);
      setError(err.message || "Could not save unit.");
    } finally {
      setSaving(false);
    }
  }

  // Save the note of a unit
  async function handleSaveNote(unitNumber) {
    const note = (drafts[unitNumber] || "").trim();

    try {
      setError("");
      setSaving(true);

      await saveUnit(user.uid, selectedId, unitNumber, { note });

      setUnitData((prev) => ({
        ...prev,
        [unitNumber]: { done: prev[unitNumber]?.done || false, note },
      }));
      setDrafts((prev) => ({ ...prev, [unitNumber]: note }));

      // Show "Saved" for 2 seconds
      setSavedUnit(unitNumber);
      setTimeout(() => setSavedUnit(null), 2000);
    } catch (err) {
      console.error("Could not save note:", err);
      setError(err.message || "Could not save note.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader />;
  }

  // Selected subject and its unit numbers (1, 2, 3 ...)
  const subject = subjects.find((s) => s.id === selectedId);
  const totalUnits = subject ? subject.units || 5 : 0;
  const unitNumbers = Array.from({ length: totalUnits }, (_, i) => i + 1);

  const doneCount = unitNumbers.filter((n) => unitData[n]?.done).length;
  const percent = totalUnits > 0 ? (doneCount * 100) / totalUnits : 0;

  return (
    <div>
      <h1 style={{ marginBottom: "16px" }}>Study Tracker</h1>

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
        <div className="card" style={{ textAlign: "center", color: "var(--muted)" }}>
          <p style={{ marginBottom: "12px" }}>
            You have no subjects yet. Add subjects first to track your study.
          </p>
          <Link to="/subjects" className="button" style={{ display: "inline-block" }}>
            Go to Subjects
          </Link>
        </div>
      )}

      {subjects.length > 0 && (
        <>
          {/* Subject dropdown */}
          <select
            className="input"
            value={selectedId}
            disabled={saving}
            onChange={(e) => setSelectedId(e.target.value)}
            style={{ maxWidth: "320px", marginBottom: "16px" }}
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          {unitsLoading ? (
            <p style={{ color: "var(--muted)" }}>Loading units...</p>
          ) : (
            <>
              {/* Progress */}
              <div className="card" style={{ marginBottom: "16px" }}>
                <p style={{ fontWeight: "600", marginBottom: "8px" }}>
                  {doneCount}/{totalUnits} units complete
                </p>
                <div className="progress">
                  <div
                    className="progress-bar"
                    style={{
                      width: `${percent}%`,
                      background: "var(--green)",
                    }}
                  />
                </div>
              </div>

              {/* Unit rows */}
              <div style={{ display: "grid", gap: "12px" }}>
                {unitNumbers.map((n) => {
                  const hasNote = !!unitData[n]?.note;

                  return (
                    <div className="card" key={n}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "8px",
                          marginBottom: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            fontWeight: "600",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={!!unitData[n]?.done}
                            disabled={saving}
                            onChange={(e) => handleToggle(n, e.target.checked)}
                          />
                          Unit {n}
                        </label>

                        {hasNote && <span className="badge-green">Has note</span>}
                      </div>

                      <textarea
                        className="input"
                        rows="3"
                        placeholder="Important topics of this unit..."
                        value={drafts[n] || ""}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [n]: e.target.value }))
                        }
                      />

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          marginTop: "10px",
                        }}
                      >
                        <button
                          className="button"
                          disabled={saving}
                          onClick={() => handleSaveNote(n)}
                        >
                          Save
                        </button>

                        {savedUnit === n && (
                          <span style={{ color: "var(--green)", fontSize: "14px" }}>
                            Saved
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default Study;