import React, { useState, useMemo } from 'react';
import {
  calculateTimeline,
  type TimelineMilestoneInput,
  type HolidayItem,
  getTodayISO,
  parseISODate,
  formatISODate,
  addDaysToCalendarDate,
} from '../../utils/dateEngine';
import { PlusIcon, TrashIcon, ResetIcon } from '../Icons';
import { DatePicker } from '../DatePicker';
import { ResultActions } from '../ResultActions';

interface TimelineCalcProps {
  milestones: TimelineMilestoneInput[];
  workingWeekdays: boolean[];
  holidays: HolidayItem[];
  onChangeMilestones: (m: TimelineMilestoneInput[]) => void;
  onSaveFavorite: (title: string, summary: string, payload: Record<string, unknown>) => void;
}

export const TimelineCalc: React.FC<TimelineCalcProps> = ({
  milestones,
  workingWeekdays,
  holidays,
  onChangeMilestones,
  onSaveFavorite,
}) => {
  const todayISO = getTodayISO();
  const [newLabel, setNewLabel] = useState('');
  const [newDate, setNewDate] = useState(
    formatISODate(addDaysToCalendarDate(parseISODate(todayISO)!, 45))
  );

  const timeline = useMemo(
    () => calculateTimeline(milestones, workingWeekdays, holidays),
    [milestones, workingWeekdays, holidays]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parseISODate(newDate)) return;
    const item: TimelineMilestoneInput = {
      id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      label: newLabel.trim() || `Milestone ${milestones.length + 1}`,
      date: newDate,
    };
    onChangeMilestones([...milestones, item]);
    setNewLabel('');
  };

  const handleRemove = (id: string) => {
    onChangeMilestones(milestones.filter((m) => m.id !== id));
  };

  const handleUpdateDate = (id: string, date: string) => {
    onChangeMilestones(milestones.map((m) => (m.id === id ? { ...m, date } : m)));
  };

  const handleReset = () => {
    const today = parseISODate(todayISO)!;
    onChangeMilestones([
      { id: 'ms-1', label: 'Kickoff', date: todayISO },
      { id: 'ms-2', label: 'Review', date: formatISODate(addDaysToCalendarDate(today, 14)) },
      { id: 'ms-3', label: 'Launch', date: formatISODate(addDaysToCalendarDate(today, 30)) },
    ]);
  };

  const copyText = timeline.valid
    ? timeline.segments
        .map(
          (s) =>
            `${s.fromLabel} (${s.fromDate}) → ${s.toLabel} (${s.toDate}): ${s.calendarDays}d (${s.workingDays} workdays)`
        )
        .join('\n') +
      `\nTotal: ${timeline.totalCalendarDays} calendar days (${timeline.totalWorkingDays} working days)`
    : '';

  return (
    <div className="panel-grid">
      <section className="card" aria-label="Timeline milestones">
        <div className="card-header">
          <h2 className="card-title">Milestones ({milestones.length})</h2>
          <button type="button" className="btn btn-sm btn-ghost" onClick={handleReset}>
            <ResetIcon size={16} />
            <span>Reset</span>
          </button>
        </div>

        <div className="form-stack">
          <form onSubmit={handleAdd} className="field-row-2" style={{ alignItems: 'end' }}>
            <div className="field-group">
              <label className="field-label" htmlFor="ms-name">
                Milestone
              </label>
              <input
                id="ms-name"
                type="text"
                className="input"
                placeholder="Draft, Review, Launch"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="ms-date">
                Date
              </label>
              <div style={{ display: 'flex', gap: 6, minWidth: 0 }}>
                <DatePicker
                  id="ms-date"
                  ariaLabel="Milestone date"
                  value={newDate}
                  align="right"
                  onChange={setNewDate}
                />
                <button
                  type="submit"
                  className="btn btn-primary btn-icon"
                  aria-label="Add milestone"
                  style={{ height: 40, width: 40, flexShrink: 0 }}
                >
                  <PlusIcon size={16} />
                </button>
              </div>
            </div>
          </form>

          <div className="item-list" style={{ maxHeight: 240, overflowY: 'auto' }}>
            {milestones
              .slice()
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((m) => (
                <div key={m.id} className="item-row">
                  <div className="item-main" style={{ flex: 1 }}>
                    <span className="item-title">{m.label}</span>
                  </div>
                  <div style={{ width: 138, flexShrink: 0 }}>
                    <DatePicker
                      ariaLabel={`Date for ${m.label}`}
                      value={m.date}
                      align="right"
                      onChange={(d) => handleUpdateDate(m.id, d)}
                    />
                  </div>
                  {milestones.length > 2 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => handleRemove(m.id)}
                      aria-label={`Remove ${m.label}`}
                    >
                      <TrashIcon size={15} />
                    </button>
                  )}
                </div>
              ))}
          </div>
        </div>
      </section>

      <section className="card-raised" aria-label="Timeline breakdown">
        {!timeline.valid ? (
          <div className="empty-state">
            <strong>Add at least 2 milestones</strong>
            <p>Compare multiple deadlines on one visual timeline</p>
          </div>
        ) : (
          <>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <span className="result-kicker">
                <span className="status-dot" />
                {timeline.milestones.length} milestones
              </span>
              <ResultActions
                copyText={copyText}
                structuredData={timeline}
                onSaveFavorite={() =>
                  onSaveFavorite(
                    `Timeline (${timeline.milestones.length} steps)`,
                    `${timeline.totalCalendarDays}d (${timeline.totalWorkingDays} workdays)`,
                    {}
                  )
                }
              />
            </div>

            <div className="result-hero">
              <h3 className="result-headline tabular">
                {timeline.totalCalendarDays.toLocaleString()} calendar days
              </h3>
              <p className="result-subline tabular">
                {timeline.totalWorkingDays.toLocaleString()} working days from{' '}
                {timeline.milestones[0].label} to{' '}
                {timeline.milestones[timeline.milestones.length - 1].label}
              </p>
            </div>

            {/* Visual Proportional Timeline Bar */}
            {timeline.totalCalendarDays > 0 && (
              <div className="visual-block">
                <div className="span-bar">
                  {timeline.segments.map((seg, i) => {
                    const pct = (seg.calendarDays / timeline.totalCalendarDays) * 100;
                    const bg =
                      i % 2 === 0 ? 'var(--accent)' : 'var(--text-secondary)';
                    return (
                      <div
                        key={`${seg.fromId}-${seg.toId}`}
                        style={{ width: `${Math.max(2, pct)}%`, background: bg, height: '100%' }}
                        title={`${seg.fromLabel} → ${seg.toLabel}: ${seg.calendarDays}d`}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            <div className="timeline-steps">
              {timeline.segments.map((seg) => (
                <div key={`${seg.fromId}-${seg.toId}`} className="timeline-leg">
                  <div className="timeline-leg-info">
                    <span className="timeline-leg-title">
                      {seg.fromLabel} → {seg.toLabel}
                    </span>
                    <span className="timeline-leg-dates mono">
                      {seg.fromDate} → {seg.toDate}
                    </span>
                  </div>
                  <div className="timeline-leg-metrics tabular">
                    <strong>{seg.calendarDays.toLocaleString()}d</strong>
                    <span>{seg.workingDays.toLocaleString()} work</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
