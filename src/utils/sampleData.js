// Demo data generator. Pure data only (no Firebase here).
// Dates are relative to today, so the demo always looks fresh.

// Local 'YYYY-MM-DD' for today + offset days (offset can be negative)
function dateFromToday(offset) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Attendance of the last 20 days (first letter = 20 days ago, last = yesterday)
// P = present, A = absent, N = no class
const SUBJECTS = [
  {
    key: "ds",
    name: "Data Structures",
    code: "KCS301",
    pattern: "PPPNPPPAPPNPPPPNPPPN", // 15 present, 1 absent -> green
  },
  {
    key: "os",
    name: "Operating System",
    code: "KCS401",
    pattern: "PPNPAPPPNPPAPPNPPAPN", // 13 present, 3 absent -> green
  },
  {
    key: "dbms",
    name: "Database Management System",
    code: "KCS501",
    pattern: "PPAPPNPAPPPNAPPAPNPP", // 13 present, 4 absent -> yellow
  },
  {
    key: "cn",
    name: "Computer Networks",
    code: "KCS603",
    pattern: "PAPPNAPPAPNPPAPNAPPN", // 11 present, 5 absent -> red
  },
];

const STATUS = { P: "present", A: "absent", N: "noclass" };

export function generateSampleData() {
  // Subjects (every B.Tech subject has 5 units)
  const subjects = SUBJECTS.map((s) => ({
    key: s.key,
    name: s.name,
    code: s.code,
    units: 5,
  }));

  // Attendance for the last 20 days of every subject
  const attendance = [];
  SUBJECTS.forEach((subject) => {
    subject.pattern.split("").forEach((letter, index) => {
      attendance.push({
        subjectKey: subject.key,
        date: dateFromToday(index - 20), // -20 ... -1
        status: STATUS[letter],
      });
    });
  });

  // Jobs: expired (-3), today (0), tomorrow (1), in 2 days (2), later (+10)
  const jobs = [
    {
      title: "Frontend Intern",
      company: "BrightApps",
      link: "https://example.com/jobs/1",
      platform: "LinkedIn",
      expiryDate: dateFromToday(-3),
      status: "applied",
      notes: "Applied last week, no reply yet",
    },
    {
      title: "React Developer Intern",
      company: "CodeNest",
      link: "https://example.com/jobs/2",
      platform: "Naukri",
      expiryDate: dateFromToday(0),
      status: "saved",
      notes: "Last day to apply today",
    },
    {
      title: "Full Stack Trainee",
      company: "TechNova",
      link: "https://example.com/jobs/3",
      platform: "Indeed",
      expiryDate: dateFromToday(1),
      status: "saved",
      notes: "Add portfolio link before applying",
    },
    {
      title: "Software Engineer Intern",
      company: "CloudBay",
      link: "https://example.com/jobs/4",
      platform: "Company site",
      expiryDate: dateFromToday(2),
      status: "interview",
      notes: "Interview round 1 is on Friday",
    },
    {
      title: "Backend Developer Intern",
      company: "DataLeaf",
      link: "https://example.com/jobs/5",
      platform: "LinkedIn",
      expiryDate: dateFromToday(10),
      status: "saved",
      notes: "Node.js and MongoDB required",
    },
  ];

  // Marks: Data Structures green, OS yellow, DBMS green, Networks red
  const marks = [
    { subjectKey: "ds", examName: "CT-1", obtained: 24, max: 30 },
    { subjectKey: "ds", examName: "CT-2", obtained: 26, max: 30 },
    { subjectKey: "ds", examName: "Assignment", obtained: 9, max: 10 },
    { subjectKey: "os", examName: "CT-1", obtained: 20, max: 30 },
    { subjectKey: "os", examName: "CT-2", obtained: 22, max: 30 },
    { subjectKey: "dbms", examName: "CT-1", obtained: 22, max: 30 },
    { subjectKey: "dbms", examName: "CT-2", obtained: 24, max: 30 },
    { subjectKey: "cn", examName: "CT-1", obtained: 9, max: 30 },
    { subjectKey: "cn", examName: "CT-2", obtained: 11, max: 30 },
    { subjectKey: "cn", examName: "Assignment", obtained: 4, max: 10 },
  ];

  // Study tracker: a few units done and a few notes
  const units = [
    { subjectKey: "ds", unitNumber: 1, done: true, note: "Arrays, linked list, stack, queue" },
    { subjectKey: "ds", unitNumber: 2, done: true, note: "Trees and BST traversals" },
    { subjectKey: "ds", unitNumber: 3, done: false, note: "Graph BFS and DFS: revise" },
    { subjectKey: "os", unitNumber: 1, done: true, note: "" },
    { subjectKey: "os", unitNumber: 2, done: true, note: "CPU scheduling algorithms" },
    { subjectKey: "dbms", unitNumber: 1, done: true, note: "ER model and normalization" },
    { subjectKey: "cn", unitNumber: 1, done: false, note: "OSI vs TCP/IP layers" },
  ];

  return { subjects, attendance, jobs, marks, units };
}