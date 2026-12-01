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
          className="button"
          onClick={() => onEdit(subject)}
          disabled={disabled}
        >
          Edit
        </button>

        <button
          className="button"
          onClick={() => onDelete(subject)}
          disabled={disabled}
          style={{ background: "var(--red)" }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default SubjectCard;