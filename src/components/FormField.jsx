export default function FormField({ label, error, children }) {
  return (
    <div className="support-field">
      <label>{label}</label>
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
