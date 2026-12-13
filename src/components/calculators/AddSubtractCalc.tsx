import React, { useMemo } from 'react';
import {
  addOrSubtractDate,
  addBusinessDays,
  type DateOperation,
  type DateUnit,
  type HolidayItem,
  getTodayISO,
} from '../../utils/dateEngine';
import { ResetIcon, DownloadIcon } from '../Icons';
import { ResultActions } from '../ResultActions';
import { MiniCalendar } from '../MiniCalendar';
import { CustomSelect, type SelectOption } from '../CustomSelect';
import { DatePicker } from '../DatePicker';
import { downloadICSFile } from '../../utils/exportHelpers';

const UNIT_OPTIONS: Array<SelectOption<DateUnit>> = [
  { value: 'days', label: 'Days', description: 'Exact 24h calendar days' },
  { value: 'business-days', label: 'Business days', description: 'Skips weekends & holidays' },
  { value: 'weeks', label: 'Weeks', description: '7-day increments' },
  { value: 'months', label: 'Months', description: 'Calendar months (clamped)' },
  { value: 'years', label: 'Years', description: 'Calendar years' },
];

interface AddSubtractCalcProps {
  startDate: string;
  operation: DateOperation;
  amount: number;
  unit: DateUnit;
  workingWeekdays: boolean[];
  holidays: HolidayItem[];
  onChangeStart: (v: string) => void;
  onChangeOperation: (v: DateOperation) => void;
  onChangeAmount: (v: number) => void;
  onChangeUnit: (v: DateUnit) => void;
  onSaveFavorite: (title: string, summary: string, payload: Record<string, unknown>) => void;
  onShareLink?: () => string;
}

const QUICK_OFFSETS: Array<{ label: string; amount: number; unit: DateUnit }> = [
  { label: '7 days', amount: 7, unit: 'days' },
  { label: '14 days', amount: 14, unit: 'days' },
  { label: '30 days', amount: 30, unit: 'days' },
  { label: '90 days', amount: 90, unit: 'days' },
  { label: '6 months', amount: 6, unit: 'months' },
  { label: '1 year', amount: 1, unit: 'years' },
];

export const AddSubtractCalc: React.FC<AddSubtractCalcProps> = ({
  startDate,
  operation,
  amount,
  unit,
  workingWeekdays,
  holidays,
  onChangeStart,
  onChangeOperation,
  onChangeAmount,
  onChangeUnit,
  onSaveFavorite,
  onShareLink,
}) => {
  const todayISO = getTodayISO();
  const result = useMemo(
    () =>
      unit === 'business-days'
        ? addBusinessDays(startDate, operation, amount, workingWeekdays, holidays)
        : addOrSubtractDate(startDate, operation, amount, unit),
    [startDate, operation, amount, unit, workingWeekdays, holidays]
  );

  const handleReset = () => {
    onChangeStart(todayISO);
    onChangeOperation('add');
    onChangeAmount(30);
    onChangeUnit('days');
  };

  const copyText = result.valid
    ? `${result.readableDate} (${result.weekday}) — ${result.resultISO}`
    : '';

  return (
    <div className="panel-grid">
      <section className="card" aria-label="Add or subtract date inputs">
        <div className="card-header">
          <h2 className="card-title">Offset parameters</h2>
          <button type="button" className="btn btn-sm btn-ghost" onClick={handleReset}>
            <ResetIcon size={16} />
            <span>Reset</span>
          </button>
        </div>

        <div className="form-stack">
          <div className="field-group">
            <label className="field-label" htmlFor="offset-start">
              <span>Starting date</span>
              <button type="button" className="text-link-btn" onClick={() => onChangeStart(todayISO)}>
                Today
              </button>
            </label>
            <DatePicker
              id="offset-start"
              ariaLabel="Starting date"
              value={startDate}
              onChange={onChangeStart}
            />
          </div>

          <div className="field-group">
            <span className="field-label">Direction</span>
            <div className="segmented" role="group" aria-label="Add or subtract">
              <button
                type="button"
                className={`segmented-btn ${operation === 'add' ? 'active' : ''}`}
                onClick={() => onChangeOperation('add')}
              >
                + Add
              </button>
              <button
                type="button"
                className={`segmented-btn ${operation === 'subtract' ? 'active' : ''}`}
                onClick={() => onChangeOperation('subtract')}
              >
                − Subtract
              </button>
            </div>
          </div>

          <div className="field-row-2">
            <div className="field-group">
              <label className="field-label" htmlFor="offset-amount">
                Amount
              </label>
              <input
                id="offset-amount"
                type="number"
                min={0}
                max={100000}
                step={1}
                className="input tabular"
                value={Number.isNaN(amount) ? '' : amount}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Math.max(0, Math.floor(Number(e.target.value)));
                  onChangeAmount(val);
                }}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="offset-unit">
                Unit
              </label>
              <CustomSelect
                id="offset-unit"
                ariaLabel="Unit"
                value={unit}
                options={UNIT_OPTIONS}
                onChange={onChangeUnit}
              />
            </div>
          </div>

          <div className="presets-section">
            <span className="presets-label">Quick offsets</span>
            <div className="presets-list">
              {QUICK_OFFSETS.map((preset) => {
                const isActive = amount === preset.amount && unit === preset.unit;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`preset-chip ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onChangeAmount(preset.amount);
                      onChangeUnit(preset.unit);
                    }}
                  >
                    {operation === 'add' ? '+' : '−'} {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="card-raised" aria-label="Add or subtract date results">
        {!result.valid ? (
          <div className="note-box error">{result.error}</div>
        ) : (
          <>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <span className="result-kicker">
                <span className="status-dot" />
                Resulting date
              </span>
              <ResultActions
                copyText={copyText}
                structuredData={result}
                onShareLink={onShareLink}
                onSaveFavorite={() =>
                  onSaveFavorite(
                    `${result.startISO} ${operation === 'add' ? '+' : '−'} ${amount} ${unit}`,
                    `${result.readableDate} (${result.weekday})`,
                    { startDate, operation, amount, unit }
                  )
                }
              />
            </div>

            <div className="result-hero">
              <h3 className="result-headline">{result.readableDate}</h3>
              <p className="result-subline">
                {result.weekday} · <span className="mono">{result.resultISO}</span>
              </p>
            </div>

            <MiniCalendar dateISO={result.resultISO} />

            <div className="ledger-list">
              <div className="ledger-row">
                <span className="ledger-key">Day of week</span>
                <span className="ledger-val">{result.weekday}</span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Calendar offset</span>
                <span className="ledger-val tabular">
                  {result.daysDelta >= 0 ? `+${result.daysDelta.toLocaleString()}` : result.daysDelta.toLocaleString()} days
                </span>
              </div>
            </div>

            <div className={`note-box ${result.clamped ? 'warning' : 'info'}`}>
              {result.explanation}
            </div>

            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  downloadICSFile(
                    `Target Date (${operation === 'add' ? '+' : '-'}${amount} ${unit})`,
                    result.resultISO
                  )
                }
              >
                <DownloadIcon size={15} />
                <span>Add to calendar (.ics)</span>
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
