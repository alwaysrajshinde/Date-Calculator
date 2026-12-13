import React, { useState, useEffect } from 'react';
import {
  calculateCountdown,
  getTodayISO,
  parseISODate,
  formatISODate,
  addDaysToCalendarDate,
} from '../../utils/dateEngine';
import type { CountdownEvent } from '../../types';
import { PlusIcon, TrashIcon, EditIcon, DownloadIcon } from '../Icons';
import { ResultActions } from '../ResultActions';
import { DatePicker } from '../DatePicker';
import { downloadICSFile } from '../../utils/exportHelpers';

interface CountdownCalcProps {
  events: CountdownEvent[];
  onChangeEvents: (events: CountdownEvent[]) => void;
}

export const CountdownCalc: React.FC<CountdownCalcProps> = ({ events, onChangeEvents }) => {
  const todayISO = getTodayISO();
  const defaultTarget = formatISODate(addDaysToCalendarDate(parseISODate(todayISO)!, 14));

  const [name, setName] = useState('');
  const [targetDate, setTargetDate] = useState(defaultTarget);
  const [targetTime, setTargetTime] = useState('00:00');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Enter an event name');
      return;
    }
    if (!parseISODate(targetDate)) {
      setFormError('Select a valid target date');
      return;
    }
    setFormError(null);

    if (editingId) {
      onChangeEvents(
        events.map((ev) =>
          ev.id === editingId
            ? { ...ev, name: trimmed, targetDate, targetTime }
            : ev
        )
      );
      setEditingId(null);
    } else {
      const next: CountdownEvent = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        targetDate,
        targetTime,
      };
      onChangeEvents([next, ...events]);
    }
    setName('');
  };

  const handleEdit = (ev: CountdownEvent) => {
    setEditingId(ev.id);
    setName(ev.name);
    setTargetDate(ev.targetDate);
    setTargetTime(ev.targetTime || '00:00');
    setFormError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setTargetDate(defaultTarget);
    setTargetTime('00:00');
    setFormError(null);
  };

  const handleDelete = (id: string) => {
    if (editingId === id) handleCancelEdit();
    onChangeEvents(events.filter((ev) => ev.id !== id));
  };

  return (
    <div className="panel-grid">
      <section className="card" aria-label="Create or edit countdown">
        <div className="card-header">
          <h2 className="card-title">{editingId ? 'Edit event' : 'Add event'}</h2>
          {editingId && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="field-group">
            <label className="field-label" htmlFor="cd-name">
              Event name
            </label>
            <input
              id="cd-name"
              type="text"
              className="input"
              placeholder="Product launch, flight, deadline"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field-row-2">
            <div className="field-group">
              <label className="field-label" htmlFor="cd-date">
                Target date
              </label>
              <DatePicker
                id="cd-date"
                ariaLabel="Target date"
                value={targetDate}
                onChange={setTargetDate}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="cd-time">
                Target time
              </label>
              <input
                id="cd-time"
                type="time"
                className="input tabular"
                value={targetTime}
                onChange={(e) => setTargetTime(e.target.value)}
              />
            </div>
          </div>

          {formError && <div className="note-box error">{formError}</div>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <PlusIcon size={16} />
            <span>{editingId ? 'Save changes' : 'Add countdown'}</span>
          </button>
        </form>
      </section>

      <section className="card-raised" aria-label="Saved countdowns">
        <div className="card-header" style={{ marginBottom: 16 }}>
          <span className="result-kicker">
            <span className="status-dot" />
            Live timers ({events.length})
          </span>
        </div>

        {events.length === 0 ? (
          <div className="empty-state">
            <strong>No countdowns saved</strong>
            <p>Add an event to track days, hours, minutes, and seconds</p>
          </div>
        ) : (
          <div className="countdown-cards">
            {events.map((ev) => {
              const cd = calculateCountdown(ev.targetDate, ev.targetTime, now);
              const copyText = `${ev.name} (${ev.targetDate} ${ev.targetTime}): ${cd.days}d ${cd.hours}h ${cd.minutes}m ${cd.seconds}s ${cd.isPast ? 'ago' : 'remaining'}`;

              return (
                <article key={ev.id} className="countdown-card">
                  <div className="countdown-header">
                    <div className="item-main">
                      <span className="item-title" style={{ fontSize: '0.9375rem' }}>
                        {ev.name}
                      </span>
                      <span className="item-sub mono">
                        {ev.targetDate} {ev.targetTime || '00:00'} · {cd.isPast ? 'Elapsed' : 'Upcoming'}
                      </span>
                    </div>

                    <div className="card-actions">
                      <ResultActions copyText={copyText} />
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => downloadICSFile(ev.name, ev.targetDate, ev.targetTime || '09:00')}
                        title="Download .ics calendar file"
                        aria-label={`Download ${ev.name} as .ics`}
                      >
                        <DownloadIcon size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => handleEdit(ev)}
                        aria-label={`Edit ${ev.name}`}
                      >
                        <EditIcon size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-ghost"
                        onClick={() => handleDelete(ev.id)}
                        aria-label={`Delete ${ev.name}`}
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="countdown-digits tabular">
                    <div className="digit-box">
                      <span className="digit-num">{cd.days.toLocaleString()}</span>
                      <span className="digit-unit">Days</span>
                    </div>
                    <div className="digit-box">
                      <span className="digit-num">{String(cd.hours).padStart(2, '0')}</span>
                      <span className="digit-unit">Hours</span>
                    </div>
                    <div className="digit-box">
                      <span className="digit-num">{String(cd.minutes).padStart(2, '0')}</span>
                      <span className="digit-unit">Mins</span>
                    </div>
                    <div className="digit-box">
                      <span className="digit-num">{String(cd.seconds).padStart(2, '0')}</span>
                      <span className="digit-unit">Secs</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
