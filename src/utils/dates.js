// Today's date as local 'YYYY-MM-DD' (not UTC)
export function todayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Whole days from today to the given 'YYYY-MM-DD' date.
// 0 = today, positive = future, negative = past (local time)
export function daysLeft(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const target = new Date(year, month - 1, day);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Math.round keeps the result a whole number even around clock changes
  return Math.round((target - today) / 86400000);
}