import React, { useMemo } from 'react';
import {
  calculateDateDifference,
  formatISODate,
  addDaysToCalendarDate,
  addMonthsToCalendarDate,
  parseISODate,
  getTodayISO,
} from '../../utils/dateEngine';
import { SwapIcon, ResetIcon } from '../Icons';
import { ResultActions } from '../ResultActions';
import { SpanBar } from '../SpanBar';
import { DatePicker } from '../DatePicker';

interface DateDifferenceCalcProps {
  startDate: string;
  endDate: string;
  inclusive: boolean;
  onChangeStart: (v: string) => void;
  onChangeEnd: (v: string) => void;
  onChangeInclusive: (v: boolean) => void;
  onSaveFavorite: (title: string, summary: string, payload: Record<string, unknown>) => void;
  onShareLink?: () => string;
  onCheckBusinessDays?: (start: string, end: string) => void;
}

function formatBreakdown(years: number, months: number, days: number): string {
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
  if (days > 0 || parts.length === 0) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
  return parts.join(', ');
}

export const DateDifferenceCalc: React.FC<DateDifferenceCalcProps> = ({
  startDate,
  endDate,
  inclusive,
  onChangeStart,
  onChangeEnd,
  onChangeInclusive,
  onSaveFavorite,
  onShareLink,
  onCheckBusinessDays,
}) => {
  const todayISO = getTodayISO();
  const result = useMemo(
    () => calculateDateDifference(startDate, endDate, inclusive),
    [startDate, endDate, inclusive]
  );

  const handleSwap = () => {
    const prevStart = startDate;
    onChangeStart(endDate);
    onChangeEnd(prevStart);
  };

  const handleReset = () => {
    const today = parseISODate(todayISO)!;
    onChangeStart(todayISO);
    onChangeEnd(formatISODate(addDaysToCalendarDate(today, 30)));
    onChangeInclusive(false);
  };

  const applyPreset = (type: 'month-end' | 'year-end' | 'next-30' | 'next-90' | 'q-end') => {
    const today = parseISODate(todayISO)!;
    onChangeStart(todayISO);
    if (type === 'next-30') {
      onChangeEnd(formatISODate(addDaysToCalendarDate(today, 30)));
    } else if (type === 'next-90') {
      onChangeEnd(formatISODate(addDaysToCalendarDate(today, 90)));
    } else if (type === 'month-end') {
      const nextMonth1st = addMonthsToCalendarDate({ year: today.year, month: today.month, day: 1 }, 1).date;
      onChangeEnd(formatISODate(addDaysToCalendarDate(nextMonth1st, -1)));
    } else if (type === 'year-end') {
      onChangeEnd(`${today.year}-12-31`);
    } else if (type === 'q-end') {
      const qEndMonth = Math.ceil(today.month / 3) * 3;
      const nextQ1st = addMonthsToCalendarDate({ year: today.year, month: qEndMonth, day: 1 }, 1).date;
      onChangeEnd(formatISODate(addDaysToCalendarDate(nextQ1st, -1)));
    }
  };

  const breakdownText = result.valid ? formatBreakdown(result.years, result.months, result.days) : '';
  const copyText = result.valid
    ? `${result.startISO} to ${result.endISO} (${result.inclusive ? 'inclusive' : 'exclusive'}): ${breakdownText} — ${result.totalDays.toLocaleString()} calendar days (${result.workingDays.toLocaleString()} working days)`
    : '';

  return (
    <div className="panel-grid">
      <section className="card" aria-label="Date difference inputs">
        <div className="card-header">
          <h2 className="card-title">Date range</h2>
          <button type="button" className="btn btn-sm btn-ghost" onClick={handleReset}>
            <ResetIcon size={16} />
            <span>Reset</span>
          </button>
        </div>

        <div className="form-stack">
          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="diff-start">
                <span>Start date</span>
                <button type="button" className="text-link-btn" onClick={() => onChangeStart(todayISO)}>
                  Today
                </button>
              </label>
              <DatePicker
                id="diff-start"
                ariaLabel="Start date"
                value={startDate}
                onChange={onChangeStart}
              />
            </div>

            <button
              type="button"
              className="swap-btn"
              onClick={handleSwap}
              title="Swap start and end dates"
              aria-label="Swap start and end dates"
            >
              <SwapIcon size={16} />
            </button>

            <div className="field-group">
              <label className="field-label" htmlFor="diff-end">
                <span>End date</span>
                <button type="button" className="text-link-btn" onClick={() => onChangeEnd(todayISO)}>
                  Today
                </button>
              </label>
              <DatePicker
                id="diff-end"
                ariaLabel="End date"
                value={endDate}
                align="right"
                onChange={onChangeEnd}
              />
            </div>
          </div>

          <label className="toggle-row" htmlFor="diff-inclusive">
            <div className="toggle-text">
              <span className="toggle-title">Include both start and end dates</span>
              <span className="toggle-desc">Adds 1 day so the end date is counted</span>
            </div>
            <input
              id="diff-inclusive"
              type="checkbox"
              className="toggle-input"
              checked={inclusive}
              onChange={(e) => onChangeInclusive(e.target.checked)}
            />
          </label>

          <div className="presets-section">
            <span className="presets-label">Quick ranges from today</span>
            <div className="presets-list">
              <button type="button" className="preset-chip" onClick={() => applyPreset('next-30')}>
                Next 30 days
              </button>
              <button type="button" className="preset-chip" onClick={() => applyPreset('next-90')}>
                Next 90 days
              </button>
              <button type="button" className="preset-chip" onClick={() => applyPreset('month-end')}>
                End of month
              </button>
              <button type="button" className="preset-chip" onClick={() => applyPreset('q-end')}>
                End of quarter
              </button>
              <button type="button" className="preset-chip" onClick={() => applyPreset('year-end')}>
                End of year
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="card-raised" aria-label="Date difference results">
        {!result.valid ? (
          <div className="note-box error">{result.error}</div>
        ) : (
          <>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <span className="result-kicker">
                <span className="status-dot" />
                {result.inclusive ? 'Inclusive span' : 'Elapsed span'}
              </span>
              <ResultActions
                copyText={copyText}
                structuredData={result}
                onShareLink={onShareLink}
                onSaveFavorite={() =>
                  onSaveFavorite(
                    `${result.startISO} to ${result.endISO}`,
                    `${result.totalDays.toLocaleString()} days (${breakdownText})`,
                    { startDate, endDate, inclusive }
                  )
                }
              />
            </div>

            <div className="result-hero">
              <h3 className="result-headline tabular">{breakdownText}</h3>
              <p className="result-subline tabular">
                {result.totalDays.toLocaleString()} total calendar {result.totalDays === 1 ? 'day' : 'days'}
              </p>
            </div>

            <SpanBar
              totalDays={result.totalDays}
              workingDays={result.workingDays}
              weekendDays={result.weekendDays}
            />

            <div className="ledger-list">
              <div className="ledger-row">
                <span className="ledger-key">Calendar days</span>
                <span className="ledger-val tabular">{result.totalDays.toLocaleString()}</span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Working days (Mon–Fri)</span>
                <span className="ledger-val tabular">
                  {result.workingDays.toLocaleString()}
                  <span className="ledger-meta">{result.weekendDays.toLocaleString()} weekend days</span>
                </span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Total weeks</span>
                <span className="ledger-val tabular">
                  {result.totalWeeks.toLocaleString()}w {result.remainingDaysAfterWeeks}d
                  <span className="ledger-meta">{(result.totalDays / 7).toFixed(1)} wks</span>
                </span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Total months</span>
                <span className="ledger-val tabular">
                  {result.totalMonths.toLocaleString()}m {result.remainingDaysAfterMonths}d
                  <span className="ledger-meta">~{result.decimalMonths} avg</span>
                </span>
              </div>
            </div>

            {result.isReversed && (
              <div className="note-box warning" style={{ marginBottom: 12 }}>
                Start date is after end date. Showing the absolute span; use Swap to reverse.
              </div>
            )}

            <div className="note-box info">{result.explanation}</div>

            {onCheckBusinessDays && (
              <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onCheckBusinessDays(result.startISO, result.endISO)}
                >
                  Check business days with holidays →
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};
