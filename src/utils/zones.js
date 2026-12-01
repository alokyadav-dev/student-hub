// Marks zone from a percentage:
// green = 75 or more, yellow = 50 to 74.99, red = below 50
export function getMarksZone(percent) {
  if (percent >= 75) return "green";
  if (percent >= 50) return "yellow";
  return "red";
}

// Text to show for a zone
export function getZoneLabel(zone) {
  if (zone === "green") return "Safe";
  if (zone === "yellow") return "Improve";
  return "Danger";
}