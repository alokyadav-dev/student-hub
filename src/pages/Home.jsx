import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import {
  getSubjects,
  getAttendance,
  getMarks,
  getJobs,
  getExamDate,
  saveExamDate,
  loadSampleData,
  clearAllData,
} from "../firebase";
import { daysLeft } from "../utils/dates";
import { calculateStats, getAttendanceMessage } from "../utils/attendance";
import { getMarksZone } from "../utils/zones";
import Loader from "../components/Loader";

const COLOR = {
  green: "var(--green)",
  yellow: "var(--yellow)",
  red: "var(--red)",
  none: "var(--muted)",
};

const QUICK_LINKS = [
  { name: "Subjects", path: "/subjects" },
  { name: "Attendance", path: "/attendance" },
  { name: "Jobs", path: "/jobs" },
  { name: "Marks", path: "/marks" },
  { name: "Study", path: "/study" },
];

// Small card with a label and a big number
function StatCard({ label, value, color }) {
  return (
    <div className="card">
      <p style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "6px" }}>
        {label}
      </p>
      <p style={{ fontSize: "28px", fontWeight: "700", color }}>{value}</p>
    </div>
  );
}

function Home() {
  const { user } = useAuth();

  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [marks, setMarks] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [examDate, setExamDate] = useState(""); // saved exam date
  const [examDraft, setExamDraft] = useState(""); // date picked but not saved yet

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [savingExam, setSavingExam] = useState(false);
  const [examError, setExamError] = useState("");

  const [working, setWorking] = useState(""); // "" | "sample" | "clear"
  const [actionError, setActionError] = useState("");
  const [reloadKey, setReloadKey] = useState(0); // change it to load everything again

  // Load everything together
  useEffect(() => {
    async function load() {
      try {
        setLoadError("");

        const [subjectList, recordList, markList, jobList, savedExamDate] =
          await Promise.all([
            getSubjects(user.uid),
            getAttendance(user.uid),
            getMarks(user.uid),
            getJobs(user.uid),
            getExamDate(user.uid),
          ]);

        setSubjects(subjectList);
        setRecords(recordList);
        setMarks(markList);
        setJobs(jobList);
        setExamDate(savedExamDate);
        setExamDraft(savedExamDate);
      } catch (err) {
        console.error("Could not load dashboard:", err);
        setLoadError(err.message || "Could not load your dashboard.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user.uid, reloadKey]);

  // Save the exam date
  async function handleSaveExam() {
    try {
      setExamError("");
      setSavingExam(true);

      await saveExamDate(user.uid, examDraft);
      setExamDate(examDraft);
    } catch (err) {
      console.error("Could not save exam date:", err);
      setExamError(err.message || "Could not save exam date.");
    } finally {
      setSavingExam(false);
    }
  }

  // Fill the app with demo data
  async function handleLoadSample() {
    try {
      setActionError("");
      setWorking("sample");

      await loadSampleData(user.uid);

      setLoading(true);
      setReloadKey((k) => k + 1);
    } catch (err) {
      console.error("Could not load sample data:", err);
      setActionError(err.message || "Could not load sample data.");
    } finally {
      setWorking("");
    }
  }

  // Delete all data of this user after confirmation
  async function handleClearAll() {
    const sure = window.confirm(
      "Delete ALL your subjects, attendance, jobs, marks, notes and exam date? This cannot be undone."
    );
    if (!sure) return;

    try {
      setActionError("");
      setWorking("clear");

      await clearAllData(user.uid);

      setLoading(true);
      setReloadKey((k) => k + 1);
    } catch (err) {
      console.error("Could not clear data:", err);
      setActionError(err.message || "Could not clear your data.");
    } finally {
      setWorking("");
    }
  }

  if (loading) {
    return <Loader />;
  }

  const firstName =
    user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "Student";

  if (loadError) {
    return (
      <div>
        <h1 style={{ marginBottom: "16px" }}>Hello, {firstName}</h1>
        <p
          role="alert"
          style={{
            color: "var(--red)",
            background: "var(--red-bg)",
            padding: "10px 12px",
            borderRadius: "8px",
            fontSize: "14px",
          }}
        >
          {loadError}
        </p>
      </div>
    );
  }

  // True while saving the exam date, loading sample data or clearing data
  const busy = savingExam || working !== "";

  /* ---------- Attendance ---------- */
  // Only records of subjects that still exist
  const subjectIds = subjects.map((s) => s.id);
  const classRecords = records.filter((r) => subjectIds.includes(r.subjectId));

  // Overall attendance across all subjects
  const overall = calculateStats(classRecords);

  // Stats of every subject, and the ones below 75%
  const subjectStats = subjects.map((subject) => ({
    subject,
    stats: calculateStats(records.filter((r) => r.subjectId === subject.id)),
  }));
  const redSubjects = subjectStats.filter((x) => x.stats.status === "red");

  /* ---------- Marks ---------- */
  // Subjects whose total marks are in the red zone
  const marksRedCount = subjects.filter((subject) => {
    const list = marks.filter((m) => m.subjectId === subject.id);
    const max = list.reduce((sum, m) => sum + m.max, 0);
    if (max <= 0) return false;

    const obtained = list.reduce((sum, m) => sum + m.obtained, 0);
    return getMarksZone((obtained * 100) / max) === "red";
  }).length;

  /* ---------- Jobs ---------- */
  const jobsWithDays = jobs
    .filter((job) => job.expiryDate)
    .map((job) => ({ job, days: daysLeft(job.expiryDate) }));

  // Expiring within 2 days (today, tomorrow or day after), soonest first
  const soonJobs = jobsWithDays
    .filter((x) => x.days >= 0 && x.days <= 2)
    .sort((a, b) => a.job.expiryDate.localeCompare(b.job.expiryDate));

  const expiredCount = jobsWithDays.filter((x) => x.days < 0).length;

  /* ---------- Exam countdown ---------- */
  let countdownText = "No exam date set";
  let countdownColor = "var(--muted)";

  if (examDate) {
    const days = daysLeft(examDate);

    if (days > 0) {
      countdownText = `${days} day${days === 1 ? "" : "s"} left`;
      countdownColor = "var(--primary)";
    } else if (days === 0) {
      countdownText = "Exam day";
      countdownColor = "var(--red)";
    } else {
      countdownText = "Exam over";
      countdownColor = "var(--muted)";
    }
  }

  return (
    <div>
      <h1 style={{ marginBottom: "16px" }}>Hello, {firstName}</h1>

      {/* Error of sample data / clear data */}
      {actionError && (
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
          {actionError}
        </p>
      )}

      {/* Welcome card for a new user (no subjects yet) */}
      {subjects.length === 0 && (
        <div className="card" style={{ marginBottom: "20px" }}>
          <h3 style={{ marginBottom: "6px" }}>Welcome to Student Hub</h3>
          <p style={{ color: "var(--muted)", marginBottom: "12px" }}>
            Add your subjects to start tracking, or load sample data to see how
            the app works.
          </p>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button className="button" onClick={handleLoadSample} disabled={busy}>
              {working === "sample" ? "Loading..." : "Load sample data"}
            </button>
            <Link
              to="/subjects"
              className="button"
              style={{ background: "var(--muted)" }}
            >
              Add subjects
            </Link>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
          gap: "16px",
          marginBottom: "20px",
        }}
      >
        <StatCard
          label="Overall attendance"
          value={overall.total > 0 ? `${Number(overall.percent.toFixed(1))}%` : "-"}
          color={COLOR[overall.status]}
        />
        <StatCard
          label="Subjects below 75% attendance"
          value={redSubjects.length}
          color={redSubjects.length > 0 ? COLOR.red : COLOR.green}
        />
        <StatCard
          label="Subjects in marks red zone"
          value={marksRedCount}
          color={marksRedCount > 0 ? COLOR.red : COLOR.green}
        />
        <StatCard
          label="Jobs expiring within 2 days"
          value={soonJobs.length}
          color={soonJobs.length > 0 ? COLOR.yellow : COLOR.green}
        />
        <StatCard
          label="Expired jobs"
          value={expiredCount}
          color={expiredCount > 0 ? COLOR.red : COLOR.green}
        />
      </div>

      {/* Exam countdown */}
      <div className="card" style={{ marginBottom: "20px" }}>
        <h3 style={{ marginBottom: "6px" }}>Exam countdown</h3>

        <p
          style={{
            fontSize: "28px",
            fontWeight: "700",
            color: countdownColor,
            marginBottom: "12px",
          }}
        >
          {countdownText}
        </p>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            className="input"
            type="date"
            value={examDraft}
            onChange={(e) => setExamDraft(e.target.value)}
            style={{ maxWidth: "220px" }}
          />
          <button className="button" onClick={handleSaveExam} disabled={busy}>
            {savingExam ? "Saving..." : "Save exam date"}
          </button>
        </div>

        {examError && (
          <p
            role="alert"
            style={{ color: "var(--red)", fontSize: "14px", marginTop: "10px" }}
          >
            {examError}
          </p>
        )}
      </div>

      {/* Attendance red-zone subjects */}
      <div className="card" style={{ marginBottom: "20px" }}>
        <h3 style={{ marginBottom: "10px" }}>Attendance needs attention</h3>

        {subjects.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>
            No subjects yet.{" "}
            <Link to="/subjects" style={{ color: "var(--primary)", fontWeight: "600" }}>
              Add your subjects
            </Link>{" "}
            to get started.
          </p>
        ) : redSubjects.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>
            No subject is below 75%. Keep it up!
          </p>
        ) : (
          <div style={{ display: "grid", gap: "10px" }}>
            {redSubjects.map(({ subject, stats }) => (
              <div
                key={subject.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap",
                  borderBottom: "1px solid var(--border)",
                  paddingBottom: "10px",
                }}
              >
                <span>
                  <strong>{subject.name}</strong>{" "}
                  <span className="badge-red">
                    {Number(stats.percent.toFixed(1))}%
                  </span>
                </span>
                <span style={{ fontSize: "14px", color: "var(--muted)" }}>
                  {getAttendanceMessage(stats)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Jobs expiring soon */}
      <div className="card" style={{ marginBottom: "20px" }}>
        <h3 style={{ marginBottom: "10px" }}>Jobs expiring soon</h3>

        {soonJobs.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>
            No jobs are expiring in the next 2 days.
          </p>
        ) : (
          <div style={{ display: "grid", gap: "10px" }}>
            {soonJobs.map(({ job, days }) => (
              <div
                key={job.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap",
                  borderBottom: "1px solid var(--border)",
                  paddingBottom: "10px",
                }}
              >
                <span>
                  <strong>{job.title}</strong> at {job.company}
                </span>
                <span className="badge-yellow">
                  {days === 0
                    ? "Expires today"
                    : `Expires in ${days} day${days === 1 ? "" : "s"}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {QUICK_LINKS.map((link) => (
          <Link key={link.path} to={link.path} className="button">
            {link.name}
          </Link>
        ))}
      </div>

      {/* Clear all data */}
      <div
        style={{
          marginTop: "32px",
          borderTop: "1px solid var(--border)",
          paddingTop: "16px",
        }}
      >
        <button
          className="button"
          onClick={handleClearAll}
          disabled={busy}
          style={{ background: "var(--red)" }}
        >
          {working === "clear" ? "Deleting..." : "Clear all my data"}
        </button>
        <p style={{ color: "var(--muted)", fontSize: "13px", marginTop: "8px" }}>
          Deletes all your subjects, attendance, jobs, marks, notes and exam date.
        </p>
      </div>
    </div>
  );
}

export default Home;