export default function SummaryCard({
  label,
  value,
  icon: Icon,
  variant = 'primary',
  valueClassName = '',
  metaText,
  chip,
}) {
  return (
    <div className="summary-card">
      <div className="summary-card-top">
        <span className="summary-label">{label}</span>
        {Icon && (
          <div className={`summary-icon-wrap ${variant}`} aria-hidden="true">
            <Icon size={19} strokeWidth={2.1} />
          </div>
        )}
      </div>

      <div className={`summary-value tabular-nums ${valueClassName}`}>{value}</div>

      {(metaText || chip) && (
        <div className="summary-meta">
          {chip && (
            <span className={`trend-chip ${chip.tone || 'neutral'}`}>
              {chip.text}
            </span>
          )}
          {metaText && <span>{metaText}</span>}
        </div>
      )}
    </div>
  );
}
