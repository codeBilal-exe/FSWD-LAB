export default function Toast({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="toast" role="status">
      <span aria-hidden="true">&#10003;</span>
      {message}
      <button onClick={onDismiss} aria-label="Dismiss notification">
        &times;
      </button>
    </div>
  );
}
