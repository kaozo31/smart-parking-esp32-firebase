export default function MetricCard({ icon, label, value, helper, compact = false }) {
  return (
    <article className={`metric-card ${compact ? "compact" : ""}`}>
      <div className="metric-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <p>{helper}</p>
      </div>
    </article>
  );
}
