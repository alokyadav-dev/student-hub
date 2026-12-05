import Icon from "./Icon";

// Shows one subject with Edit and Delete buttons
function SubjectCard({ subject, onEdit, onDelete, disabled }) {
  const initial = subject.name.trim().charAt(0).toUpperCase() || "S";

  return (
    <div className="card subject-card">
      <div className="subject-top">
        <span className="subject-avatar">{initial}</span>

        <div className="subject-info">
          <h3>{subject.name}</h3>
          <p>
            {subject.code ? subject.code : "No code"} · {subject.units} units
          </p>
        </div>

      </div>

      <div className="card-actions">
        <button
          className="button button-ghost button-sm"
          onClick={() => onEdit(subject)}
          disabled={disabled}
        >
          <Icon name="pencil" />
          Edit
        </button>

        <button
          className="button button-danger button-sm"
          onClick={() => onDelete(subject)}
          disabled={disabled}
        >
          <Icon name="trash" />
          Delete
        </button>
      </div>
    </div>
  );
}

export default SubjectCard;