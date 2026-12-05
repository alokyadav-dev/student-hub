import Icon from "./Icon";

// 'YYYY-MM-DD' -> '3 Dec 2026'
function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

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
    <div className="card job-card" style={{ opacity: state === "expired" ? 0.6 : 1 }}>
      <div className="job-top">
        <div>
          <h3>{job.title}</h3>
          <p className="job-company">{job.company}</p>
        </div>
        <span className={badgeClass}>{badgeText}</span>
      </div>

      <div className="job-meta">
        <span className="badge-neutral">{job.platform}</span>
        <span className="job-date">
          <Icon name="calendar" />
          {formatDate(job.expiryDate)}
        </span>
      </div>

      {hasLink && (
        <a
          className="job-link"
          href={job.link}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="link" />
          Open job link
        </a>
      )}

      {job.notes && <p className="job-notes">{job.notes}</p>}

      <div className="field job-status">
        <label htmlFor={`status-${job.id}`}>Status</label>
        <select
          id={`status-${job.id}`}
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

      <div className="card-actions">
        <button
          className="button button-ghost button-sm"
          onClick={() => onEdit(job)}
          disabled={disabled}
        >
          <Icon name="pencil" />
          Edit
        </button>

        <button
          className="button button-danger button-sm"
          onClick={() => onDelete(job)}
          disabled={disabled}
        >
          <Icon name="trash" />
          Delete
        </button>
      </div>
    </div>
  );
}

export default JobCard;