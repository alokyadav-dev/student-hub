import Icon from "./Icon";

// Friendly message with an icon, shown when a list is empty.
// Extra content (like a button) can be placed inside as children.
function EmptyState({ icon, title, text, children }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name={icon} />
      </div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

export default EmptyState;