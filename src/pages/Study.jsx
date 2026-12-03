import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getSubjects, getUnits, saveUnit } from "../firebase";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import Ring from "../components/Ring";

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
      <div className="page-head">
        <h1>Study Tracker</h1>
        <p className="page-sub">
          Tick off units as you finish them and keep notes for each one.
        </p>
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
        <EmptyState
          icon="cap"
          title="No subjects yet"
          text="Add subjects first to track your study."
        >
          <Link to="/subjects" className="button">
            Go to Subjects
          </Link>
        </EmptyState>
      )}

      {subjects.length > 0 && (
        <>
          {/* Subject picker and progress */}
          <div className="card study-head">
            <div className="study-pick">
              <label htmlFor="study-subject">Subject</label>
              <select
                id="study-subject"
                className="input"
                value={selectedId}
                disabled={saving}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <p className="study-count">
                {doneCount}/{totalUnits} units complete
              </p>
              <div className="progress">
                <div
                  className="progress-bar"
                  style={{ width: `${percent}%`, background: "var(--green)" }}
                />
              </div>
            </div>

            <div className="ring-sm">
              <Ring
                percent={percent}
                tone={percent >= 100 ? "green" : percent > 0 ? "yellow" : "muted"}
                text={`${Math.round(percent)}%`}
                label="Done"
              />
            </div>
          </div>

          {unitsLoading ? (
            <p style={{ color: "var(--muted)" }}>Loading units...</p>
          ) : (
            <div className="unit-list">
              {unitNumbers.map((n) => {
                const done = !!unitData[n]?.done;
                const hasNote = !!unitData[n]?.note;

                return (
                  <div className={done ? "card unit-card is-done" : "card unit-card"} key={n}>
                    <div className="unit-top">
                      <span className="unit-num">
                        {done ? <Icon name="check" /> : n}
                      </span>

                      <div className="unit-title">
                        <h3>Unit {n}</h3>
                        {hasNote && <span className="badge-green">Has note</span>}
                      </div>

                      <label className="unit-check">
                        <input
                          type="checkbox"
                          checked={done}
                          disabled={saving}
                          onChange={(e) => handleToggle(n, e.target.checked)}
                        />
                        Done
                      </label>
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

                    <div className="unit-actions">
                      <button
                        className="button button-sm"
                        disabled={saving}
                        onClick={() => handleSaveNote(n)}
                      >
                        Save
                      </button>

                      {savedUnit === n && <span className="saved-text">Saved</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Study;