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
import { getMarksZone, getZoneLabel } from "../utils/zones";
import Loader from "../components/Loader";
import Icon from "../components/Icon";

const QUICK_LINKS = [
  { name: "Subjects", path: "/subjects", icon: "book" },
  { name: "Attendance", path: "/attendance", icon: "calendar" },
  { name: "Jobs", path: "/jobs", icon: "briefcase" },
  { name: "Marks", path: "/marks", icon: "chart" },
  { name: "Study", path: "/study", icon: "cap" },
];

// green / yellow / red / none -> color name used by the CSS classes
const TONE = { green: "green", yellow: "yellow", red: "red", none: "muted" };

// 'YYYY-MM-DD' -> "30 Nov"
function formatShort(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

// 'YYYY-MM-DD' -> "Mon, 14 Dec 2026"
function formatLong(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Today's date as text, like "Wednesday, 2 December"
function formatToday() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

// Overall attendance % after every day that had classes
function buildTrend(records) {
  const byDate = {};

  records.forEach((r) => {
    if (r.status === "noclass") return;
    if (!byDate[r.date]) byDate[r.date] = { present: 0, total: 0 };
    byDate[r.date].total += 1;
    if (r.status === "present") byDate[r.date].present += 1;
  });

  let present = 0;
  let total = 0;

  return Object.keys(byDate)
    .sort()
    .map((date) => {
      present += byDate[date].present;
      total += byDate[date].total;
      return { date, percent: (present * 100) / total };
    });
}

// Donut chart with the value in the middle
function Ring({ percent, tone, text, label }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.min(100, Math.max(0, percent));
  const offset = circumference - (safe / 100) * circumference;

  return (
    <div className="ring-wrap">
      <svg className="ring-svg" viewBox="0 0 140 140">
        <circle className="ring-track" cx="70" cy="70" r={radius} />
        <circle
          className="ring-value"
          cx="70"
          cy="70"
          r={radius}
          style={{
            stroke: `var(--${tone === "muted" ? "border-strong" : tone})`,
            strokeDasharray: circumference,
            "--circ": circumference,
            "--offset": offset,
          }}
        />
      </svg>
      <div className="ring-center">
        <span className={`ring-num text-${tone}`}>{text}</span>
        <span className="ring-label">{label}</span>
      </div>
    </div>
  );
}

// Area chart of the attendance trend (needs 2 or more points)
function TrendChart({ points }) {
  const W = 600;
  const H = 200;
  const n = points.length;

  const x = (i) => (i * W) / (n - 1);
  const y = (percent) => H - (percent / 100) * H;

  // Smooth line through all points
  let line = `M ${x(0)} ${y(points[0].percent)}`;
  for (let i = 1; i < n; i++) {
    const mid = (x(i - 1) + x(i)) / 2;
    line += ` C ${mid} ${y(points[i - 1].percent)}, ${mid} ${y(points[i].percent)}, ${x(i)} ${y(points[i].percent)}`;
  }
  const area = `${line} L ${x(n - 1)} ${H} L ${x(0)} ${H} Z`;

  return (
    <div className="chart">
      <div className="chart-y">
        <span>100%</span>
        <span>75%</span>
        <span>50%</span>
        <span>25%</span>
        <span>0%</span>
      </div>

      <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--primary)", stopOpacity: 0.4 }} />
            <stop offset="100%" style={{ stopColor: "var(--primary)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((v) => (
          <line key={v} className="chart-grid" x1="0" x2={W} y1={y(v)} y2={y(v)} />
        ))}
        <line className="chart-target" x1="0" x2={W} y1={y(75)} y2={y(75)} />

        <path d={area} fill="url(#trendFill)" />
        <path className="chart-line" d={line} />
      </svg>

      <div className="chart-x">
        <span>{formatShort(points[0].date)}</span>
        <span>{formatShort(points[n - 1].date)}</span>
      </div>
    </div>
  );
}

// List of bars (one per subject)
function BarList({ items }) {
  return (
    <div className="bar-list">
      {items.map((item) => (
        <div key={item.id}>
          <div className="bar-top">
            <span className="bar-name">{item.name}</span>
            <span className={`bar-value text-${item.tone}`}>{item.valueText}</span>
          </div>
          <div className="progress">
            <div
              className="progress-bar"
              style={{
                width: `${item.percent}%`,
                background: `var(--${item.tone === "muted" ? "border-strong" : item.tone})`,
              }}
            />
          </div>
          <p className="bar-hint">{item.hint}</p>
        </div>
      ))}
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
  const overallTone = TONE[overall.status];

  // Stats of every subject, and the ones below 75%
  const subjectStats = subjects.map((subject) => ({
    subject,
    stats: calculateStats(records.filter((r) => r.subjectId === subject.id)),
  }));
  const redSubjects = subjectStats.filter((x) => x.stats.status === "red");

  const attendanceBars = subjectStats.map(({ subject, stats }) => ({
    id: subject.id,
    name: subject.name,
    percent: stats.percent,
    tone: TONE[stats.status],
    valueText: stats.total > 0 ? `${Number(stats.percent.toFixed(1))}%` : "-",
    hint:
      stats.total > 0
        ? `${stats.present}/${stats.total} classes attended`
        : "No classes marked yet",
  }));

  const trend = buildTrend(classRecords).slice(-30);

  /* ---------- Marks ---------- */
  const marksBars = subjects.map((subject) => {
    const list = marks.filter((m) => m.subjectId === subject.id);
    const max = list.reduce((sum, m) => sum + m.max, 0);
    const obtained = list.reduce((sum, m) => sum + m.obtained, 0);

    if (max <= 0) {
      return {
        id: subject.id,
        name: subject.name,
        percent: 0,
        zone: "none",
        tone: "muted",
        valueText: "-",
        hint: "No marks added yet",
      };
    }

    const percent = (obtained * 100) / max;
    const zone = getMarksZone(percent);

    return {
      id: subject.id,
      name: subject.name,
      percent,
      zone,
      tone: TONE[zone],
      valueText: `${Number(percent.toFixed(1))}% · ${getZoneLabel(zone)}`,
      hint: `${obtained} / ${max} marks`,
    };
  });
  const marksRedCount = marksBars.filter((b) => b.zone === "red").length;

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
  let examNumber = "-";
  let examUnit = "No exam date set";
  let examTone = "muted";

  if (examDate) {
    const days = daysLeft(examDate);

    if (days > 0) {
      examNumber = String(days);
      examUnit = days === 1 ? "day left" : "days left";
      examTone = "teal";
    } else if (days === 0) {
      examNumber = "Today";
      examUnit = "Exam day";
      examTone = "red";
    } else {
      examNumber = "Over";
      examUnit = "Exam is over";
      examTone = "muted";
    }
  }

  const examDays = examDate ? daysLeft(examDate) : null;

  /* ---------- Hero ---------- */
  const todayText = formatToday();

  const statCards = [
    {
      label: "Overall attendance",
      value: overall.total > 0 ? `${Number(overall.percent.toFixed(1))}%` : "-",
      tone: overallTone,
      icon: "calendar",
    },
    {
      label: "Subjects below 75% attendance",
      value: redSubjects.length,
      tone: redSubjects.length > 0 ? "red" : "green",
      icon: "alert",
    },
    {
      label: "Subjects in marks red zone",
      value: marksRedCount,
      tone: marksRedCount > 0 ? "red" : "green",
      icon: "chart",
    },
    {
      label: "Jobs expiring within 2 days",
      value: soonJobs.length,
      tone: soonJobs.length > 0 ? "yellow" : "green",
      icon: "clock",
    },
    {
      label: "Expired jobs",
      value: expiredCount,
      tone: expiredCount > 0 ? "red" : "green",
      icon: "xcircle",
    },
  ];

  return (
    <div className="dash">
      {/* Error of sample data / clear data */}
      {actionError && (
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
          {actionError}
        </p>
      )}

      {/* Greeting */}
      <div className="card hero">
        <div>
          <p className="hero-date">{todayText}</p>
          <h1>Hello, {firstName}</h1>
          <p className="hero-sub">
            {subjects.length === 0
              ? "Welcome to Student Hub. Add your subjects to start tracking."
              : "Here is how your semester looks today."}
          </p>

          {subjects.length > 0 && (
            <div className="chips">
              {overall.total > 0 ? (
                <span className={`badge-${overallTone}`}>
                  Attendance {Number(overall.percent.toFixed(1))}%
                </span>
              ) : (
                <span className="badge-muted">No attendance yet</span>
              )}

              {redSubjects.length > 0 && (
                <span className="badge-red">
                  {redSubjects.length} below 75%
                </span>
              )}

              {soonJobs.length > 0 && (
                <span className="badge-yellow">
                  {soonJobs.length} job{soonJobs.length === 1 ? "" : "s"} closing soon
                </span>
              )}

              {examDays !== null && examDays > 0 && (
                <span className="badge-teal">
                  {examDays} day{examDays === 1 ? "" : "s"} to exam
                </span>
              )}
            </div>
          )}

          {subjects.length === 0 && (
            <div className="chips">
              <button className="button" onClick={handleLoadSample} disabled={busy}>
                {working === "sample" ? "Loading..." : "Load sample data"}
              </button>
              <Link to="/subjects" className="button button-ghost">
                Add subjects
              </Link>
            </div>
          )}
        </div>

        <Ring
          percent={overall.percent}
          tone={overallTone}
          text={overall.total > 0 ? `${Number(overall.percent.toFixed(1))}%` : "-"}
          label="Attendance"
        />
      </div>

      {/* Stat cards */}
      <div className="stat-grid">
        {statCards.map((card) => (
          <div className="card stat-card" key={card.label}>
            <span className={`stat-icon tone-${card.tone}`}>
              <Icon name={card.icon} />
            </span>
            <div>
              <p className={`stat-value text-${card.tone}`}>{card.value}</p>
              <p className="stat-label">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Attendance trend + exam countdown */}
      <div className="dash-row">
        <div className="card">
          <div className="card-head">
            <h3>Attendance trend</h3>
            <span className="card-head-sub">All subjects, day by day</span>
          </div>

          {trend.length >= 2 ? (
            <>
              <TrendChart points={trend} />
              <div className="chart-legend">
                <span className="legend-dash" />
                75% target
              </div>
            </>
          ) : (
            <p className="empty-note">
              Mark attendance on at least two days to see your trend here.
            </p>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Exam countdown</h3>
          </div>

          <p className={`exam-number text-${examTone}`}>{examNumber}</p>
          <p className="exam-sub">
            {examDate ? `${examUnit} · ${formatLong(examDate)}` : examUnit}
          </p>

          <div className="exam-form">
            <input
              className="input"
              type="date"
              value={examDraft}
              onChange={(e) => setExamDraft(e.target.value)}
            />
            <button className="button" onClick={handleSaveExam} disabled={busy}>
              {savingExam ? "Saving..." : "Save"}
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
      </div>

      {/* Subject-wise attendance and marks */}
      {subjects.length > 0 && (
        <div className="dash-row even">
          <div className="card">
            <div className="card-head">
              <h3>Attendance by subject</h3>
              <span className="card-head-sub">Target 75%</span>
            </div>
            <BarList items={attendanceBars} />
          </div>

          <div className="card">
            <div className="card-head">
              <h3>Marks by subject</h3>
              <span className="card-head-sub">Safe 75+, Improve 50+</span>
            </div>
            <BarList items={marksBars} />
          </div>
        </div>
      )}

      {/* Needs attention + jobs expiring soon */}
      <div className="dash-row even">
        <div className="card">
          <div className="card-head">
            <h3>Attendance needs attention</h3>
          </div>

          {subjects.length === 0 ? (
            <p className="empty-note">
              No subjects yet.{" "}
              <Link to="/subjects" className="text-teal" style={{ fontWeight: 600 }}>
                Add your subjects
              </Link>{" "}
              to get started.
            </p>
          ) : redSubjects.length === 0 ? (
            <p className="empty-note">No subject is below 75%. Keep it up!</p>
          ) : (
            <div>
              {redSubjects.map(({ subject, stats }) => (
                <div className="list-row" key={subject.id}>
                  <div>
                    <p className="list-title">{subject.name}</p>
                    <p className="list-sub">{getAttendanceMessage(stats)}</p>
                  </div>
                  <span className="badge-red">
                    {Number(stats.percent.toFixed(1))}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Jobs expiring soon</h3>
          </div>

          {soonJobs.length === 0 ? (
            <p className="empty-note">No jobs are expiring in the next 2 days.</p>
          ) : (
            <div>
              {soonJobs.map(({ job, days }) => (
                <div className="list-row" key={job.id}>
                  <div>
                    <p className="list-title">{job.title}</p>
                    <p className="list-sub">{job.company}</p>
                  </div>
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
      </div>

      {/* Quick links */}
      <h2 className="section-title">Quick actions</h2>
      <div className="tile-grid">
        {QUICK_LINKS.map((link) => (
          <Link key={link.path} to={link.path} className="tile">
            <span className="tile-icon tone-teal">
              <Icon name={link.icon} />
            </span>
            {link.name}
          </Link>
        ))}
      </div>

      {/* Clear all data */}
      <div className="card danger-zone">
        <div>
          <h3>Reset my data</h3>
          <p>Deletes all your subjects, attendance, jobs, marks, notes and exam date.</p>
        </div>
        <button
          className="button button-danger"
          onClick={handleClearAll}
          disabled={busy}
        >
          <Icon name="trash" />
          {working === "clear" ? "Deleting..." : "Clear all my data"}
        </button>
      </div>
    </div>
  );
}

export default Home;