// Donut chart. tone = green | yellow | red | muted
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

export default Ring;