// Shows one job. The page works out `days` and `state` and passes them in.
// state = 'expired' | 'soon' | 'active'
function JobCard({
  job,
  days,
  state,
  statusOptions,
  onEdit,
  onDelete,
  onStatusChange,
  disabled,
}) {
  // Expiry badge: class and text
  let badgeClass = "badge-green";
  let badgeText = `${days} days left`;

  if (state === "expired") {
    badgeClass = "badge-red";
    badgeText = "Expired";
  } else if (state === "soon") {
    badgeClass = "badge-yellow";
    if (days === 0) badgeText = "Expires today";
    else badgeText = `Expires in ${days} day${days === 1 ? "" : "s"}`;
  }

  // Only show a link that starts with http:// or https://
  const hasLink = /^https?:\/\//i.test(job.link || "");

  return (
    <div className="card" style={{ opacity: state === "expired" ? 0.6 : 1 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "8px",
          marginBottom: "6px",
        }}
      >
        <h3>{job.title}</h3>
        <span className={badgeClass} style={{ whiteSpace: "nowrap" }}>
          {badgeText}
        </span>
      </div>

      <p style={{ fontWeight: "600", marginBottom: "4px" }}>{job.company}</p>

      <p style={{ color: "var(--muted)", fontSize: "14px" }}>
        {job.platform} | Expiry: {job.expiryDate}
      </p>

      {hasLink && (
        <p style={{ marginTop: "6px", fontSize: "14px" }}>
          <a
            href={job.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--primary)", fontWeight: "600" }}
          >
            Open job link
          </a>
        </p>
      )}

      {job.notes && (
        <p
          style={{
            marginTop: "8px",
            fontSize: "14px",
            color: "var(--muted)",
            whiteSpace: "pre-wrap",
          }}
        >
          {job.notes}
        </p>
      )}

      <div style={{ marginTop: "12px" }}>
        <label style={{ display: "block", fontSize: "13px", marginBottom: "4px" }}>
          Status
        </label>
        <select
          className="input"
          value={job.status}
          disabled={disabled}
          onChange={(e) => onStatusChange(job, e.target.value)}
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
        <button className="button button-ghost button-sm" onClick={() => onEdit(job)} disabled={disabled}>
          Edit
        </button>

        <button
          className="button button-danger button-sm"
          onClick={() => onDelete(job)}
          disabled={disabled}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default JobCard;