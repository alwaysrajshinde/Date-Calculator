import React, { useState, useRef, useEffect } from 'react';
import {
  parseISODate,
  formatISODate,
  formatReadableDate,
  daysInMonth,
  getDayOfWeekIndex,
  getTodayISO,
  MONTH_NAMES,
  MONTH_SHORT,
} from '../utils/dateEngine';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface DatePickerProps {
  id?: string;
  ariaLabel?: string;
  value: string; // YYYY-MM-DD
  onChange: (iso: string) => void;
  align?: 'left' | 'right';
}

type PickerView = 'days' | 'months' | 'years';

const DOW_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const DatePicker: React.FC<DatePickerProps> = ({
  id,
  ariaLabel,
  value,
  onChange,
  align = 'left',
}) => {
  const todayISO = getTodayISO();
  const todayParsed = parseISODate(todayISO)!;
  const selectedParsed = parseISODate(value);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<PickerView>('days');
  const [viewYear, setViewYear] = useState(selectedParsed?.year ?? todayParsed.year);
  const [viewMonth, setViewMonth] = useState(selectedParsed?.month ?? todayParsed.month);
  const [draftISO, setDraftISO] = useState(value);
  const [draftError, setDraftError] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleOpenToggle = () => {
    if (!open) {
      const base = parseISODate(value) ?? todayParsed;
      setViewYear(base.year);
      setViewMonth(base.month);
      setView('days');
      setDraftISO(value);
      setDraftError(false);
    }
    setOpen((prev) => !prev);
  };

  const stepMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    if (y >= 1 && y <= 9999) {
      setViewYear(y);
      setViewMonth(m);
    }
  };

  const selectDay = (day: number) => {
    const iso = formatISODate({ year: viewYear, month: viewMonth, day });
    onChange(iso);
    setOpen(false);
  };

  const handleToday = () => {
    onChange(todayISO);
    setOpen(false);
  };

  const handleDraftChange = (next: string) => {
    setDraftISO(next);
    const parsed = parseISODate(next);
    if (parsed) {
      setDraftError(false);
      onChange(formatISODate(parsed));
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    } else {
      setDraftError(next.length >= 10);
    }
  };

  // Build calendar cells for viewYear / viewMonth
  const firstDow = getDayOfWeekIndex({ year: viewYear, month: viewMonth, day: 1 });
  const totalDays = daysInMonth(viewYear, viewMonth);
  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  // Decade grid for year picker
  const decadeStart = Math.floor(viewYear / 12) * 12;
  const yearsList = Array.from({ length: 12 }, (_, i) => decadeStart + i).filter(
    (y) => y >= 1 && y <= 9999
  );

  const displayLabel = selectedParsed
    ? formatReadableDate(selectedParsed)
    : 'Select date';

  return (
    <div ref={containerRef} className="dp-wrap">
      <button
        id={id}
        type="button"
        className={`dp-trigger ${open ? 'open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={handleOpenToggle}
      >
        <span className="dp-trigger-text tabular">{displayLabel}</span>
        <span className="dp-trigger-icon">
          <CalendarIcon size={16} />
        </span>
      </button>

      {open && (
        <div
          className={`dp-popover ${align === 'right' ? 'dp-align-right' : ''}`}
          role="dialog"
          aria-label="Date picker"
        >
          {/* Header */}
          <div className="dp-header">
            <button
              type="button"
              className="dp-nav-btn"
              onClick={() => {
                if (view === 'days') stepMonth(-1);
                else if (view === 'months') setViewYear((y) => Math.max(1, y - 1));
                else setViewYear((y) => Math.max(1, y - 12));
              }}
              aria-label="Previous"
            >
              <ChevronLeftIcon size={16} />
            </button>

            <div className="dp-header-center">
              <button
                type="button"
                className={`dp-header-pill ${view === 'months' ? 'active' : ''}`}
                onClick={() => setView((v) => (v === 'months' ? 'days' : 'months'))}
              >
                {MONTH_NAMES[viewMonth - 1]}
              </button>
              <button
                type="button"
                className={`dp-header-pill tabular ${view === 'years' ? 'active' : ''}`}
                onClick={() => setView((v) => (v === 'years' ? 'days' : 'years'))}
              >
                {viewYear}
              </button>
            </div>

            <button
              type="button"
              className="dp-nav-btn"
              onClick={() => {
                if (view === 'days') stepMonth(1);
                else if (view === 'months') setViewYear((y) => Math.min(9999, y + 1));
                else setViewYear((y) => Math.min(9999, y + 12));
              }}
              aria-label="Next"
            >
              <ChevronRightIcon size={16} />
            </button>
          </div>

          {/* Days View */}
          {view === 'days' && (
            <div className="dp-days-grid">
              {DOW_LABELS.map((d) => (
                <div key={d} className="dp-dow">
                  {d}
                </div>
              ))}
              {cells.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="dp-day-empty" />;
                }
                const isSelected =
                  selectedParsed &&
                  selectedParsed.year === viewYear &&
                  selectedParsed.month === viewMonth &&
                  selectedParsed.day === day;
                const isToday =
                  todayParsed.year === viewYear &&
                  todayParsed.month === viewMonth &&
                  todayParsed.day === day;

                return (
                  <button
                    key={day}
                    type="button"
                    className={`dp-day tabular ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                    onClick={() => selectDay(day)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          )}

          {/* Months View */}
          {view === 'months' && (
            <div className="dp-subgrid">
              {MONTH_SHORT.map((mName, idx) => {
                const mNum = idx + 1;
                const isCurrent = mNum === viewMonth;
                return (
                  <button
                    key={mName}
                    type="button"
                    className={`dp-subcell ${isCurrent ? 'selected' : ''}`}
                    onClick={() => {
                      setViewMonth(mNum);
                      setView('days');
                    }}
                  >
                    {mName}
                  </button>
                );
              })}
            </div>
          )}

          {/* Years View */}
          {view === 'years' && (
            <div className="dp-subgrid">
              {yearsList.map((yr) => {
                const isCurrent = yr === viewYear;
                return (
                  <button
                    key={yr}
                    type="button"
                    className={`dp-subcell tabular ${isCurrent ? 'selected' : ''}`}
                    onClick={() => {
                      setViewYear(yr);
                      setView('months');
                    }}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          )}

          {/* Footer: Direct ISO input + Today */}
          <div className="dp-footer">
            <input
              type="text"
              inputMode="numeric"
              className={`dp-iso-input mono ${draftError ? 'error' : ''}`}
              value={draftISO}
              placeholder="YYYY-MM-DD"
              aria-label="Enter date as YYYY-MM-DD"
              onChange={(e) => handleDraftChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && parseISODate(draftISO)) {
                  setOpen(false);
                }
              }}
            />
            <button type="button" className="btn btn-sm" onClick={handleToday}>
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
