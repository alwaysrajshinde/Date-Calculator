import React from 'react';
import {
  parseISODate,
  daysInMonth,
  getDayOfWeekIndex,
  MONTH_NAMES,
  getTodayISO,
} from '../utils/dateEngine';

interface MiniCalendarProps {
  dateISO: string;
}

const DOW_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const MiniCalendar: React.FC<MiniCalendarProps> = ({ dateISO }) => {
  const parsed = parseISODate(dateISO);
  if (!parsed) return null;

  const today = parseISODate(getTodayISO());
  const firstDow = getDayOfWeekIndex({ year: parsed.year, month: parsed.month, day: 1 });
  const totalDays = daysInMonth(parsed.year, parsed.month);

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  return (
    <div className="cal-wrap" aria-label={`Calendar for ${MONTH_NAMES[parsed.month - 1]} ${parsed.year}`}>
      <div className="cal-header">
        <span>
          {MONTH_NAMES[parsed.month - 1]} {parsed.year}
        </span>
        <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {dateISO}
        </span>
      </div>
      <div className="cal-grid">
        {DOW_HEADERS.map((h, i) => (
          <div key={i} className="cal-dow">
            {h}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} className="cal-cell" />;
          const isSelected = day === parsed.day;
          const isToday =
            today &&
            today.year === parsed.year &&
            today.month === parsed.month &&
            today.day === day;

          return (
            <div
              key={day}
              className={`cal-cell tabular ${isSelected ? 'selected' : ''} ${isToday ? 'today-ring' : ''}`}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
};
