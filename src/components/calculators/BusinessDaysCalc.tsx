import React, { useState, useMemo } from 'react';
import {
  calculateBusinessDays,
  findBridgeOpportunities,
  DEFAULT_WORKING_WEEKDAYS,
  WEEKDAY_SHORT,
  type HolidayItem,
  getTodayISO,
  parseISODate,
  formatISODate,
  addDaysToCalendarDate,
} from '../../utils/dateEngine';
import { SwapIcon, ResetIcon, PlusIcon, TrashIcon } from '../Icons';
import { ResultActions } from '../ResultActions';
import { SpanBar } from '../SpanBar';
import { DatePicker } from '../DatePicker';
import { HOLIDAY_REGIONS, getRegionalHolidays, type HolidayRegion } from '../../utils/holidays';

interface BusinessDaysCalcProps {
  startDate: string;
  endDate: string;
  inclusive: boolean;
  workingWeekdays: boolean[];
  holidays: HolidayItem[];
  onChangeStart: (v: string) => void;
  onChangeEnd: (v: string) => void;
  onChangeInclusive: (v: boolean) => void;
  onChangeWorkingWeekdays: (v: boolean[]) => void;
  onChangeHolidays: (v: HolidayItem[]) => void;
  onSaveFavorite: (title: string, summary: string, payload: Record<string, unknown>) => void;
  onShareLink?: () => string;
}

export const BusinessDaysCalc: React.FC<BusinessDaysCalcProps> = ({
  startDate,
  endDate,
  inclusive,
  workingWeekdays,
  holidays,
  onChangeStart,
  onChangeEnd,
  onChangeInclusive,
  onChangeWorkingWeekdays,
  onChangeHolidays,
  onSaveFavorite,
  onShareLink,
}) => {
  const todayISO = getTodayISO();
  const [newHolidayDate, setNewHolidayDate] = useState(todayISO);
  const [newHolidayName, setNewHolidayName] = useState('');

  const result = useMemo(
    () => calculateBusinessDays(startDate, endDate, inclusive, workingWeekdays, holidays),
    [startDate, endDate, inclusive, workingWeekdays, holidays]
  );

  const bridgeIdeas = useMemo(
    () => findBridgeOpportunities(holidays, workingWeekdays),
    [holidays, workingWeekdays]
  );

  const toggleWeekday = (index: number) => {
    const next = [...workingWeekdays];
    next[index] = !next[index];
    onChangeWorkingWeekdays(next);
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parseISODate(newHolidayDate)) return;
    if (holidays.some((h) => h.date === newHolidayDate)) return;
    const item: HolidayItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: newHolidayDate,
      name: newHolidayName.trim() || 'Custom holiday',
    };
    onChangeHolidays([...holidays, item].sort((a, b) => a.date.localeCompare(b.date)));
    setNewHolidayName('');
  };

  const handleRemoveHoliday = (id: string) => {
    onChangeHolidays(holidays.filter((h) => h.id !== id));
  };

  const handleLoadRegion = (region: HolidayRegion) => {
    const startYear = parseISODate(startDate)?.year ?? new Date().getFullYear();
    const endYear = parseISODate(endDate)?.year ?? startYear;
    const years = startYear === endYear ? [startYear] : [startYear, endYear];
    const incoming = years.flatMap((y) => getRegionalHolidays(region, y));
    const existingDates = new Set(holidays.map((h) => h.date));
    const merged = [...holidays, ...incoming.filter((h) => !existingDates.has(h.date))].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    onChangeHolidays(merged);
  };

  const handleSwap = () => {
    const prev = startDate;
    onChangeStart(endDate);
    onChangeEnd(prev);
  };

  const handleReset = () => {
    const today = parseISODate(todayISO)!;
    onChangeStart(todayISO);
    onChangeEnd(formatISODate(addDaysToCalendarDate(today, 14)));
    onChangeInclusive(true);
    onChangeWorkingWeekdays([...DEFAULT_WORKING_WEEKDAYS]);
  };

  const copyText = result.valid
    ? `${result.startISO} to ${result.endISO}: ${result.workingDays.toLocaleString()} working days (${result.totalCalendarDays.toLocaleString()} calendar days, ${result.excludedDays.toLocaleString()} excluded)`
    : '';

  return (
    <div className="panel-grid">
      <section className="card" aria-label="Business days inputs">
        <div className="card-header">
          <h2 className="card-title">Work schedule & holidays</h2>
          <button type="button" className="btn btn-sm btn-ghost" onClick={handleReset}>
            <ResetIcon size={16} />
            <span>Reset</span>
          </button>
        </div>

        <div className="form-stack">
          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="biz-start">
                Start date
              </label>
              <DatePicker
                id="biz-start"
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
              <label className="field-label" htmlFor="biz-end">
                End date
              </label>
              <DatePicker
                id="biz-end"
                ariaLabel="End date"
                value={endDate}
                align="right"
                onChange={onChangeEnd}
              />
            </div>
          </div>

          <label className="toggle-row" htmlFor="biz-inclusive">
            <div className="toggle-text">
              <span className="toggle-title">Include both start and end dates</span>
              <span className="toggle-desc">Standard for counting project workdays</span>
            </div>
            <input
              id="biz-inclusive"
              type="checkbox"
              className="toggle-input"
              checked={inclusive}
              onChange={(e) => onChangeInclusive(e.target.checked)}
            />
          </label>

          <div className="field-group">
            <div className="field-label">
              <span>Working weekdays</span>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onChangeWorkingWeekdays([...DEFAULT_WORKING_WEEKDAYS])}
              >
                Mon–Fri
              </button>
            </div>
            <div className="weekday-grid" role="group" aria-label="Working weekdays">
              {WEEKDAY_SHORT.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  className={`weekday-pill ${workingWeekdays[idx] ? 'active' : ''}`}
                  onClick={() => toggleWeekday(idx)}
                  aria-pressed={workingWeekdays[idx]}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <div className="field-label">
              <span>Custom holidays ({holidays.length})</span>
              {holidays.length > 0 && (
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => onChangeHolidays([])}
                >
                  Clear all
                </button>
              )}
            </div>
            <div className="presets-list" style={{ marginBottom: 4 }}>
              {HOLIDAY_REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  className="preset-chip"
                  onClick={() => handleLoadRegion(reg.id)}
                >
                  + {reg.label}
                </button>
              ))}
            </div>
            <form onSubmit={handleAddHoliday} className="field-row-2" style={{ alignItems: 'center' }}>
              <DatePicker
                ariaLabel="Holiday date"
                value={newHolidayDate}
                onChange={setNewHolidayDate}
              />
              <div style={{ display: 'flex', gap: 6, minWidth: 0 }}>
                <input
                  type="text"
                  className="input"
                  placeholder="Holiday name"
                  aria-label="Holiday name"
                  value={newHolidayName}
                  onChange={(e) => setNewHolidayName(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-icon" aria-label="Add holiday" style={{ height: 40, width: 40, flexShrink: 0 }}>
                  <PlusIcon size={16} />
                </button>
              </div>
            </form>

            {holidays.length > 0 && (
              <div className="item-list" style={{ marginTop: 8, maxHeight: 168, overflowY: 'auto' }}>
                {holidays.map((h) => (
                  <div key={h.id} className="item-row">
                    <div className="item-main">
                      <span className="item-title">{h.name}</span>
                      <span className="item-sub mono">{h.date}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => handleRemoveHoliday(h.id)}
                      aria-label={`Remove ${h.name}`}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="card-raised" aria-label="Business days results">
        {!result.valid ? (
          <div className="note-box error">{result.error}</div>
        ) : (
          <>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <span className="result-kicker">
                <span className="status-dot" />
                Working days
              </span>
              <ResultActions
                copyText={copyText}
                structuredData={result}
                onShareLink={onShareLink}
                onSaveFavorite={() =>
                  onSaveFavorite(
                    `Workdays: ${result.startISO} to ${result.endISO}`,
                    `${result.workingDays.toLocaleString()} working days of ${result.totalCalendarDays.toLocaleString()}`,
                    { startDate, endDate, inclusive }
                  )
                }
              />
            </div>

            <div className="result-hero">
              <h3 className="result-headline tabular">
                {result.workingDays.toLocaleString()} working {result.workingDays === 1 ? 'day' : 'days'}
              </h3>
              <p className="result-subline tabular">
                Out of {result.totalCalendarDays.toLocaleString()} total calendar days
              </p>
            </div>

            <SpanBar
              totalDays={result.totalCalendarDays}
              workingDays={result.workingDays}
              weekendDays={result.weekendDaysExcluded}
              holidayDays={result.holidayDaysExcluded}
            />

            <div className="ledger-list">
              <div className="ledger-row">
                <span className="ledger-key">Total calendar days</span>
                <span className="ledger-val tabular">{result.totalCalendarDays.toLocaleString()}</span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Non-working weekdays</span>
                <span className="ledger-val tabular">{result.weekendDaysExcluded.toLocaleString()}</span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Holidays excluded</span>
                <span className="ledger-val tabular">{result.holidayDaysExcluded.toLocaleString()}</span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Total excluded days</span>
                <span className="ledger-val tabular">{result.excludedDays.toLocaleString()}</span>
              </div>
            </div>

            {result.isReversed && (
              <div className="note-box warning" style={{ marginBottom: 12 }}>
                Start date is after end date. Showing the absolute span; use Swap to reverse.
              </div>
            )}

            <div className="note-box info">{result.explanation}</div>

            {bridgeIdeas.length > 0 && (
              <div className="presets-section" style={{ marginTop: 12 }}>
                <span className="presets-label">Leave bridge opportunities (1-tap apply)</span>
                <div className="presets-list">
                  {bridgeIdeas.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className="preset-chip"
                      title={`${b.holidayName}: take ${b.leaveDates.join(', ')} off for ${b.totalBreakDays} days`}
                      onClick={() => {
                        onChangeStart(b.breakStartISO);
                        onChangeEnd(b.breakEndISO);
                        onChangeInclusive(true);
                      }}
                    >
                      {b.leaveDaysNeeded}d leave → {b.totalBreakDays}d break ({b.holidayName})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};
