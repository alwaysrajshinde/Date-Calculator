import React, { useMemo, useState } from 'react';
import {
  getDateInfo,
  getFiscalInfo,
  type FiscalSystem,
  getTodayISO,
  parseISODate,
  formatISODate,
  addDaysToCalendarDate,
} from '../../utils/dateEngine';
import { ResetIcon } from '../Icons';
import { ResultActions } from '../ResultActions';
import { MiniCalendar } from '../MiniCalendar';
import { DatePicker } from '../DatePicker';
import { CustomSelect, type SelectOption } from '../CustomSelect';

const FISCAL_OPTIONS: Array<SelectOption<FiscalSystem>> = [
  { value: 'jan-dec', label: 'Jan–Dec (Calendar)' },
  { value: 'apr-mar', label: 'Apr–Mar (India / UK)' },
  { value: 'oct-sep', label: 'Oct–Sep (US Federal)' },
  { value: 'jul-jun', label: 'Jul–Jun (Australia)' },
];

interface DateInfoCalcProps {
  selectedDate: string;
  onChangeDate: (v: string) => void;
  onSaveFavorite: (title: string, summary: string, payload: Record<string, unknown>) => void;
  onShareLink?: () => string;
}

export const DateInfoCalc: React.FC<DateInfoCalcProps> = ({
  selectedDate,
  onChangeDate,
  onSaveFavorite,
  onShareLink,
}) => {
  const todayISO = getTodayISO();
  const [fiscalSystem, setFiscalSystem] = useState<FiscalSystem>('apr-mar');
  const info = useMemo(() => getDateInfo(selectedDate), [selectedDate]);
  const fiscal = useMemo(
    () => getFiscalInfo(selectedDate, fiscalSystem),
    [selectedDate, fiscalSystem]
  );

  const shiftDay = (delta: number) => {
    const parsed = parseISODate(selectedDate) ?? parseISODate(todayISO)!;
    onChangeDate(formatISODate(addDaysToCalendarDate(parsed, delta)));
  };

  const copyText = info.valid
    ? `${info.readableDate} (${info.weekday}) — ISO Week ${info.isoWeekNumber}, Day ${info.dayOfYear}/${info.daysInYear}, Q${info.quarter}, ${info.isLeapYear ? 'Leap Year' : 'Common Year'}`
    : '';

  const yearPct = info.valid
    ? ((info.dayOfYear / info.daysInYear) * 100).toFixed(1)
    : '0';

  return (
    <div className="panel-grid">
      <section className="card" aria-label="Date information input">
        <div className="card-header">
          <h2 className="card-title">Select date</h2>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => onChangeDate(todayISO)}
          >
            <ResetIcon size={16} />
            <span>Today</span>
          </button>
        </div>

        <div className="form-stack">
          <div className="field-group">
            <label className="field-label" htmlFor="info-date">
              Calendar date
            </label>
            <DatePicker
              id="info-date"
              ariaLabel="Select date"
              value={selectedDate}
              onChange={onChangeDate}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="info-fiscal">
              Fiscal year calendar
            </label>
            <CustomSelect
              id="info-fiscal"
              ariaLabel="Fiscal year calendar"
              value={fiscalSystem}
              options={FISCAL_OPTIONS}
              onChange={setFiscalSystem}
            />
          </div>

          <div className="presets-section">
            <span className="presets-label">Step & landmarks</span>
            <div className="presets-list">
              <button type="button" className="preset-chip" onClick={() => shiftDay(-1)}>
                −1 day
              </button>
              <button type="button" className="preset-chip" onClick={() => shiftDay(1)}>
                +1 day
              </button>
              <button type="button" className="preset-chip" onClick={() => shiftDay(7)}>
                +1 week
              </button>
              <button type="button" className="preset-chip" onClick={() => onChangeDate('2024-02-29')}>
                Feb 29, 2024
              </button>
              <button
                type="button"
                className="preset-chip"
                onClick={() => onChangeDate(`${new Date().getFullYear()}-12-31`)}
              >
                Dec 31
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="card-raised" aria-label="Date information results">
        {!info.valid ? (
          <div className="note-box error">{info.error}</div>
        ) : (
          <>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <span className="result-kicker">
                <span className="status-dot" />
                {info.isWeekend ? 'Weekend' : 'Weekday'}
              </span>
              <ResultActions
                copyText={copyText}
                structuredData={{ ...info, fiscal }}
                onShareLink={onShareLink}
                onSaveFavorite={() =>
                  onSaveFavorite(
                    info.readableDate,
                    `${info.weekday} · Week ${info.isoWeekNumber} · Q${info.quarter}`,
                    { selectedDate }
                  )
                }
              />
            </div>

            <div className="result-hero">
              <h3 className="result-headline">{info.weekday}</h3>
              <p className="result-subline">{info.readableDate}</p>
            </div>

            <MiniCalendar dateISO={info.dateISO} />

            <div className="visual-block">
              <div className="span-bar">
                <div className="span-seg-work" style={{ width: `${yearPct}%` }} />
              </div>
              <div className="span-legend tabular">
                <span>
                  Day {info.dayOfYear} of {info.daysInYear} ({yearPct}% through year)
                </span>
              </div>
            </div>

            <div className="ledger-list">
              <div className="ledger-row">
                <span className="ledger-key">ISO week number</span>
                <span className="ledger-val tabular">
                  Week {info.isoWeekNumber}
                  <span className="ledger-meta">ISO year {info.isoWeekYear}</span>
                </span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Days remaining in year</span>
                <span className="ledger-val tabular">{info.remainingDaysInYear}</span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Month length</span>
                <span className="ledger-val tabular">
                  {info.monthName}
                  <span className="ledger-meta">{info.daysInMonth} days</span>
                </span>
              </div>
              <div className="ledger-row">
                <span className="ledger-key">Quarter & year type</span>
                <span className="ledger-val">
                  Q{info.quarter}
                  <span className="ledger-meta">{info.isLeapYear ? 'Leap year (366d)' : 'Common year (365d)'}</span>
                </span>
              </div>
              {fiscal && (
                <div className="ledger-row">
                  <span className="ledger-key">Fiscal period</span>
                  <span className="ledger-val tabular">
                    {fiscal.fiscalYearLabel} · Q{fiscal.fiscalQuarter}
                    <span className="ledger-meta">Day {fiscal.fiscalDayOfYear}/{fiscal.fiscalDaysInYear}</span>
                  </span>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
