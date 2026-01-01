import "../styles/auth.css";

export default function FormField({ label, error, children }) {
  return (
    <div className="field">
      {error ? <div className="field-error">{error}</div> : null}
      <label className="field-label">{label}</label>
      {children}
    </div>
  );
}
