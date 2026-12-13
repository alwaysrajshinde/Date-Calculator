import React from 'react';

interface SpanBarProps {
  totalDays: number;
  workingDays: number;
  weekendDays: number;
  holidayDays?: number;
}

export const SpanBar: React.FC<SpanBarProps> = ({
  totalDays,
  workingDays,
  weekendDays,
  holidayDays = 0,
}) => {
  if (totalDays <= 0) return null;

  const workPct = (workingDays / totalDays) * 100;
  const weekendPct = (weekendDays / totalDays) * 100;
  const holidayPct = (holidayDays / totalDays) * 100;

  return (
    <div className="visual-block">
      <div className="span-bar" role="img" aria-label={`${workingDays} working days, ${weekendDays} non-working weekdays, ${holidayDays} holidays`}>
        {workPct > 0 && <div className="span-seg-work" style={{ width: `${workPct}%` }} />}
        {weekendPct > 0 && <div className="span-seg-weekend" style={{ width: `${weekendPct}%` }} />}
        {holidayPct > 0 && <div className="span-seg-holiday" style={{ width: `${holidayPct}%` }} />}
      </div>
      <div className="span-legend tabular">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: 'var(--accent)' }} />
          Working ({workingDays.toLocaleString()})
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: 'var(--text-muted)', opacity: 0.45 }} />
          Weekend ({weekendDays.toLocaleString()})
        </span>
        {holidayDays > 0 && (
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--warning)' }} />
            Holidays ({holidayDays.toLocaleString()})
          </span>
        )}
      </div>
    </div>
  );
};
