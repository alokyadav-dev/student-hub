// Shows one subject with Edit and Delete buttons
function SubjectCard({ subject, onEdit, onDelete, disabled }) {
  return (
    <div className="card">
      <h3 style={{ marginBottom: "6px" }}>{subject.name}</h3>

      <p style={{ color: "var(--muted)", fontSize: "14px" }}>
        {subject.code ? `Code: ${subject.code}` : "No code"}
      </p>

      <p style={{ color: "var(--muted)", fontSize: "14px", marginBottom: "14px" }}>
        Units: {subject.units}
      </p>

      <div style={{ display: "flex", gap: "10px" }}>
        <button
          className="button button-ghost button-sm"
          onClick={() => onEdit(subject)}
          disabled={disabled}
        >
          Edit
        </button>

        <button
          className="button button-danger button-sm"
          onClick={() => onDelete(subject)}
          disabled={disabled}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default SubjectCard;