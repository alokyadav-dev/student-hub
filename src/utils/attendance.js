// Attendance calculations for ONE subject (target is 75%)
// records = [{ status: 'present' | 'absent' | 'noclass', ... }]
export function calculateStats(records) {
  const present = records.filter((r) => r.status === "present").length;
  const absent = records.filter((r) => r.status === "absent").length;

  // 'noclass' is ignored
  const total = present + absent;

  const percent = total > 0 ? (present * 100) / total : 0;

  // How many classes can be skipped and still stay at 75% or more
  const canBunk = Math.max(0, Math.floor((4 * present) / 3) - total);

  // How many classes must be attended in a row to reach 75%
  const mustAttend = Math.max(0, 3 * total - 4 * present);

  let status = "none";
  if (total > 0) {
    if (percent >= 80) status = "green";
    else if (percent >= 75) status = "yellow";
    else status = "red";
  }

  return { present, absent, total, percent, canBunk, mustAttend, status };
}

// Short sentence to show under the percentage
export function getAttendanceMessage(stats) {
  if (stats.total === 0) {
    return "No classes marked yet";
  }

  if (stats.percent < 75) {
    const n = stats.mustAttend;
    return `Attend the next ${n} class${n === 1 ? "" : "es"} to reach 75%`;
  }

  if (stats.canBunk > 0) {
    const n = stats.canBunk;
    return `You can bunk ${n} more class${n === 1 ? "" : "es"}`;
  }

  return "You cannot bunk any class right now";
}