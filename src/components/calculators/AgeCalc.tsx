import React, { useMemo } from 'react';
import { calculateAge, getTodayISO } from '../../utils/dateEngine';
import { ResetIcon } from '../Icons';
import { ResultActions } from '../ResultActions';
import { DatePicker } from '../DatePicker';

interface AgeCalcProps {
  birthDate: string;
  asOfDate: string;
  onChangeBirthDate: (v: string) => void;
  onChangeAsOfDate: (v: string) => void;
  onSaveFavorite: (title: string, summary: string, payload: Record<string, unknown>) => void;
  onShareLink?: () => string;
}

export const AgeCalc: React.FC<AgeCalcProps> = ({
  birthDate,
  asOfDate,
  onChangeBirthDate,
  onChangeAsOfDate,
  onSaveFavorite,
  onShareLink,
}) => {
  const todayISO = getTodayISO();
  const result = useMemo(() => calculateAge(birthDate, asOfDate), [birthDate, asOfDate]);

  const handleReset = () => {
    onChangeBirthDate('1995-06-15');
    onChangeAsOfDate(todayISO);
  };

  const copyText = result.valid
    ? `Age: ${result.years} years, ${result.months} months, ${result.days} days (born on ${result.birthWeekday}). Next birthday: ${result.nextBirthdayReadable} (${result.daysUntilNextBirthday} days)`
    : '';

  const yearProgressPct =
    result.valid && !result.isBirthdayToday
      ? Math.max(2, Math.min(99, Math.round(((365 - result.daysUntilNextBirthday) / 365) * 100)))
      : 100;

  return (
    <div className="panel-grid">
      <section className="card" aria-label="Age calculator inputs">
        <div className="card-header">
          <h2 className="card-title">Birth & reference date</h2>
          <button type="button" className="btn btn-sm btn-ghost" onClick={handleReset}>
            <ResetIcon size={16} />
            <span>Reset</span>
          </button>
        </div>

        <div className="form-stack">
          <div className="field-group">
            <label className="field-label" htmlFor="age-dob">
              Date of birth
            </label>
            <DatePicker
              id="age-dob"
              ariaLabel="Date of birth"
              value={birthDate}
              onChange={onChangeBirthDate}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="age-asof">
              <span>Calculate age as of</span>
              <button type="button" className="text-link-btn" onClick={() => onChangeAsOfDate(todayISO)}>
                Today
              </button>
            </label>
            <DatePicker
              id="age-asof"
              ariaLabel="Calculate age as of"
              value={asOfDate}
              onChange={onChangeAsOfDate}
            />
          </div>

          <div className="presets-section">
            <span className="presets-label">Reference examples</span>
            <div className="presets-list">
              <button type="button" className="preset-chip" onClick={() => onChangeBirthDate('2000-02-29')}>
                Feb 29, 2000 (Leap day)
              </button>
              <button type="button" className="preset-chip" onClick={() => onChangeBirthDate('1990-01-01')}>
                Jan 1, 1990
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="card-raised" aria-label="Age calculator results">
        {!result.valid ? (
          <div className="note-box error">{result.error}</div>
        ) : (
          <>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <span className="result-kicker">
                <span className="status-dot" />
                Exact age
              </span>
              <ResultActions
                copyText={copyText}
                structuredData={result}
                onShareLink={onShareLink}
                onSaveFavorite={() =>
                  onSaveFavorite(
                    `Age from ${result.birthISO}`,
                    `${result.years}y ${result.months}m ${result.days}d`,
                    { birthDate, asOfDate }
                  )
                }
              />
            </div>

            <div className="result-hero">
              <h3 className="result-headline tabular">
                {result.years} {result.years === 1 ? 'year' : 'years'},{' '}
                {result.months} {result.months === 1 ? 'month' : 'months'},{' '}
                {result.days} {result.days === 1 ? 'day' : 'days'}
              </h3>
              <p className="result-subline">Born on a {result.birthWeekday}</p>
            </div>

            {result.isBirthdayToday && (
              <div className="note-box success" style={{ marginBottom: 16 }}>
                Birthday anniversary today
              </div>
            )}

            <div className="visual-block">
              <div className="span-bar">
                <div className="span-seg-work" style={{ width: `${yearProgressPct}%` }} />
              </div>
              <div className="span-legend tabular">
                <span>
                  {result.isBirthdayToday
                    ? 'Current year completed'
                    : `${result.daysUntilNextBirthday.toLocaleString()} ${result.daysUntilNextBirthday === 1 ? 'day' : 'days'} until next birthday (${result.nextBirthdayReadable})`}
                </span>
              </div>
            </div>

            <div className="ledger-list">
              <div className="ledger-row">
                <span className="ledger-key">Next birthday</span>
                <span className="ledger-val">
                  {result.nextBirthdayReadable}
                  <span className="ledger-meta">{result.nextBirthdayWeekday}</span>
                </span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Total months lived</span>
                <span className="ledger-val tabular">
                  {result.totalMonths.toLocaleString()}
                  <span className="ledger-meta">+ {result.remainingDaysAfterMonths}d</span>
                </span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Total weeks lived</span>
                <span className="ledger-val tabular">
                  {result.totalWeeks.toLocaleString()}
                  <span className="ledger-meta">+ {result.remainingDaysAfterWeeks}d</span>
                </span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Total days lived</span>
                <span className="ledger-val tabular">{result.totalDays.toLocaleString()}</span>
              </div>
            </div>

            <div className={`note-box ${result.isBornOnLeapDay ? 'warning' : 'info'}`}>
              {result.explanation}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
