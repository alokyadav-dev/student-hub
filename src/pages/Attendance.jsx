import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import {
  getSubjects,
  getAttendance,
  setAttendance,
  deleteAttendance,
} from "../firebase";
import { todayString } from "../utils/dates";
import { calculateStats, getAttendanceMessage } from "../utils/attendance";
import Loader from "../components/Loader";

const STATUS_OPTIONS = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "noclass", label: "No class" },
];

// Button color when a status is selected
const SELECTED_COLOR = {
  present: "var(--green)",
  absent: "var(--red)",
  noclass: "var(--muted)",
};

// Badge, text and bar color for each attendance status
const BADGE_CLASS = {
  green: "badge-green",
  yellow: "badge-yellow",
  red: "badge-red",
};
const BADGE_TEXT = { green: "Safe", yellow: "Borderline", red: "Low" };
const BAR_COLOR = {
  green: "var(--green)",
  yellow: "var(--yellow)",
  red: "var(--red)",
  none: "var(--border)",
};

function Attendance() {
  const { user } = useAuth();

  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [date, setDate] = useState(todayString());
  const [historySubjectId, setHistorySubjectId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load subjects and attendance together
  useEffect(() => {
    async function load() {
      try {
        setError("");
        const [subjectList, recordList] = await Promise.all([
          getSubjects(user.uid),
          getAttendance(user.uid),
        ]);
        setSubjects(subjectList);
        setRecords(recordList);

        if (subjectList.length > 0) {
          setHistorySubjectId(subjectList[0].id);
        }
      } catch (err) {
        console.error("Could not load attendance:", err);
        setError(err.message || "Could not load attendance.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user.uid]);

  // All records of one subject
  function recordsOf(subjectId) {
    return records.filter((r) => r.subjectId === subjectId);
  }

  // Saved status of a subject on a date (or undefined)
  function statusOn(subjectId, day) {
    const found = records.find((r) => r.subjectId === subjectId && r.date === day);
    return found ? found.status : undefined;
  }

  // Save / change a status (used by the date section and by history)
  async function handleMark(subjectId, day, status) {
    try {
      setError("");
      setSaving(true);

      await setAttendance(user.uid, subjectId, day, status);

      // Update the list on screen: replace the old record of that day
      setRecords((prev) => [
        ...prev.filter((r) => !(r.subjectId === subjectId && r.date === day)),
        { id: `${subjectId}_${day}`, subjectId, date: day, status },
      ]);
    } catch (err) {
      console.error("Could not save attendance:", err);
      setError(err.message || "Could not save attendance.");
    } finally {
      setSaving(false);
    }
  }

  // Delete one record after confirmation
  async function handleDelete(record) {
    const sure = window.confirm(`Delete the record of ${record.date}?`);
    if (!sure) return;

    try {
      setError("");
      setSaving(true);

      await deleteAttendance(user.uid, record.subjectId, record.date);

      setRecords((prev) =>
        prev.filter(
          (r) => !(r.subjectId === record.subjectId && r.date === record.date)
        )
      );
    } catch (err) {
      console.error("Could not delete record:", err);
      setError(err.message || "Could not delete record.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader />;
  }

  // History of the chosen subject, newest first
  const historyRecords = recordsOf(historySubjectId).sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  return (
    <div>
      <h1 style={{ marginBottom: "16px" }}>Attendance</h1>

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
            You have no subjects yet. Add subjects first to mark attendance.
          </p>
          <Link to="/subjects" className="button" style={{ display: "inline-block" }}>
            Go to Subjects
          </Link>
        </div>
      )}

      {subjects.length > 0 && (
        <>
          {/* 1) Mark attendance for a date */}
          <h2 style={{ marginBottom: "10px" }}>Mark attendance</h2>

          <div className="card" style={{ marginBottom: "20px" }}>
            <label
              style={{ display: "block", fontSize: "14px", marginBottom: "6px" }}
            >
              Date
            </label>
            <input
              className="input"
              type="date"
              value={date}
              max={todayString()}
              onChange={(e) => setDate(e.target.value)}
              style={{ maxWidth: "220px", marginBottom: "16px" }}
            />

            {date ? (
              <div style={{ display: "grid", gap: "14px" }}>
                {subjects.map((subject) => {
                  const saved = statusOn(subject.id, date);

                  return (
                    <div key={subject.id}>
                      <p style={{ fontWeight: "600", marginBottom: "6px" }}>
                        {subject.name}
                      </p>

                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {STATUS_OPTIONS.map((option) => {
                          const selected = saved === option.value;

                          return (
                            <button
                              key={option.value}
                              className="button"
                              disabled={saving}
                              onClick={() =>
                                handleMark(subject.id, date, option.value)
                              }
                              style={
                                selected
                                  ? { background: SELECTED_COLOR[option.value] }
                                  : {
                                      background: "white",
                                      color: "var(--text)",
                                      border: "1px solid var(--border)",
                                    }
                              }
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: "var(--muted)" }}>Pick a date to mark attendance.</p>
            )}
          </div>

          {/* 2) Summary cards */}
          <h2 style={{ marginBottom: "10px" }}>Summary</h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: "16px",
              marginBottom: "24px",
            }}
          >
            {subjects.map((subject) => {
              const stats = calculateStats(recordsOf(subject.id));

              return (
                <div className="card" key={subject.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "8px",
                    }}
                  >
                    <h3>{subject.name}</h3>
                    {stats.status !== "none" && (
                      <span className={BADGE_CLASS[stats.status]}>
                        {BADGE_TEXT[stats.status]}
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: "28px", fontWeight: "700" }}>
                    {stats.total > 0 ? `${stats.percent.toFixed(1)}%` : "-"}
                  </p>

                  <p
                    style={{
                      color: "var(--muted)",
                      fontSize: "14px",
                      marginBottom: "10px",
                    }}
                  >
                    {stats.present}/{stats.total} classes attended
                  </p>

                  <div className="progress" style={{ marginBottom: "10px" }}>
                    <div
                      className="progress-bar"
                      style={{
                        width: `${stats.percent}%`,
                        background: BAR_COLOR[stats.status],
                      }}
                    />
                  </div>

                  <p style={{ fontSize: "14px" }}>{getAttendanceMessage(stats)}</p>
                </div>
              );
            })}
          </div>

          {/* 3) History */}
          <h2 style={{ marginBottom: "10px" }}>History</h2>

          <div className="card">
            <select
              className="input"
              value={historySubjectId}
              onChange={(e) => setHistorySubjectId(e.target.value)}
              style={{ maxWidth: "280px", marginBottom: "14px" }}
            >
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            {historyRecords.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>
                No records for this subject yet.
              </p>
            ) : (
              <div style={{ display: "grid", gap: "10px" }}>
                {historyRecords.map((record) => (
                  <div
                    key={record.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      flexWrap: "wrap",
                      borderBottom: "1px solid var(--border)",
                      paddingBottom: "10px",
                    }}
                  >
                    <span style={{ fontWeight: "600" }}>{record.date}</span>

                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <select
                        className="input"
                        value={record.status}
                        disabled={saving}
                        onChange={(e) =>
                          handleMark(record.subjectId, record.date, e.target.value)
                        }
                        style={{ width: "auto" }}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>

                      <button
                        className="button"
                        disabled={saving}
                        onClick={() => handleDelete(record)}
                        style={{ background: "var(--red)" }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Attendance;