import React, { useState, useEffect } from 'react';
import {
  getTodayISO,
  parseISODate,
  formatISODate,
  addDaysToCalendarDate,
  DEFAULT_WORKING_WEEKDAYS,
  type DateOperation,
  type DateUnit,
  type HolidayItem,
} from './utils/dateEngine';
import type { CalculatorTab, CountdownEvent, SavedCalculation } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  AppLogo,
  RangeIcon,
  OffsetIcon,
  AgeIcon,
  WorkdaysIcon,
  CountdownIcon,
  InfoIcon,
  SunIcon,
  MoonIcon,
  StarIcon,
  TrashIcon,
} from './components/Icons';
import { DateDifferenceCalc } from './components/calculators/DateDifferenceCalc';
import { AddSubtractCalc } from './components/calculators/AddSubtractCalc';
import { AgeCalc } from './components/calculators/AgeCalc';
import { BusinessDaysCalc } from './components/calculators/BusinessDaysCalc';
import { CountdownCalc } from './components/calculators/CountdownCalc';
import { DateInfoCalc } from './components/calculators/DateInfoCalc';
import { CustomSelect, type SelectOption } from './components/CustomSelect';

const TABS: Array<{
  id: CalculatorTab;
  label: string;
  subtitle: string;
  icon: React.FC<{ size?: number }>;
}> = [
  {
    id: 'difference',
    label: 'Date difference',
    subtitle: 'Measure exact calendar and working spans between two dates',
    icon: RangeIcon,
  },
  {
    id: 'add-subtract',
    label: 'Add & subtract',
    subtitle: 'Shift a date forward or backward by days, weeks, months, or years',
    icon: OffsetIcon,
  },
  {
    id: 'age',
    label: 'Age',
    subtitle: 'Calculate exact chronological age and next birthday milestone',
    icon: AgeIcon,
  },
  {
    id: 'business-days',
    label: 'Business days',
    subtitle: 'Count working days with custom weekdays and holiday exclusions',
    icon: WorkdaysIcon,
  },
  {
    id: 'countdown',
    label: 'Countdown',
    subtitle: 'Track live time remaining until upcoming events and deadlines',
    icon: CountdownIcon,
  },
  {
    id: 'date-info',
    label: 'Date info',
    subtitle: 'Inspect ISO week numbers, day of year, quarter, and month calendar',
    icon: InfoIcon,
  },
];

export function App() {
  const todayISO = getTodayISO();
  const plus14ISO = formatISODate(addDaysToCalendarDate(parseISODate(todayISO)!, 14));
  const plus30ISO = formatISODate(addDaysToCalendarDate(parseISODate(todayISO)!, 30));

  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>(
    'daymark_theme',
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const [activeTab, setActiveTab] = useState<CalculatorTab>('difference');

  // State for Date Difference
  const [diffStart, setDiffStart] = useState(todayISO);
  const [diffEnd, setDiffEnd] = useState(plus30ISO);
  const [diffInclusive, setDiffInclusive] = useState(false);

  // State for Add / Subtract
  const [offsetStart, setOffsetStart] = useState(todayISO);
  const [offsetOp, setOffsetOp] = useState<DateOperation>('add');
  const [offsetAmount, setOffsetAmount] = useState(30);
  const [offsetUnit, setOffsetUnit] = useState<DateUnit>('days');

  // State for Age
  const [birthDate, setBirthDate] = useState('1995-06-15');
  const [asOfDate, setAsOfDate] = useState(todayISO);

  // State for Business Days
  const [bizStart, setBizStart] = useState(todayISO);
  const [bizEnd, setBizEnd] = useState(plus14ISO);
  const [bizInclusive, setBizInclusive] = useState(true);
  const [workingWeekdays, setWorkingWeekdays] = useLocalStorage<boolean[]>(
    'daymark_working_weekdays',
    [...DEFAULT_WORKING_WEEKDAYS]
  );
  const [holidays, setHolidays] = useLocalStorage<HolidayItem[]>('daymark_holidays', []);

  // State for Countdown
  const [countdowns, setCountdowns] = useLocalStorage<CountdownEvent[]>('daymark_countdowns', []);

  // State for Date Info
  const [infoDate, setInfoDate] = useState(todayISO);

  // Saved Favorites
  const [favorites, setFavorites] = useLocalStorage<SavedCalculation[]>('daymark_favorites', []);
  const [showMobileSaved, setShowMobileSaved] = useState(false);

  const handleSaveFavorite = (
    tab: CalculatorTab,
    title: string,
    summary: string,
    payload: Record<string, unknown>
  ) => {
    const entry: SavedCalculation = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tab,
      title,
      summary,
      timestamp: Date.now(),
      isFavorite: true,
      payload,
    };
    setFavorites((prev) => [entry, ...prev].slice(0, 20));
  };

  const handleRestoreFavorite = (item: SavedCalculation) => {
    setActiveTab(item.tab);
    setShowMobileSaved(false);
    const p = item.payload;
    if (item.tab === 'difference') {
      if (typeof p.startDate === 'string') setDiffStart(p.startDate);
      if (typeof p.endDate === 'string') setDiffEnd(p.endDate);
      if (typeof p.inclusive === 'boolean') setDiffInclusive(p.inclusive);
    } else if (item.tab === 'add-subtract') {
      if (typeof p.startDate === 'string') setOffsetStart(p.startDate);
      if (p.operation === 'add' || p.operation === 'subtract') setOffsetOp(p.operation);
      if (typeof p.amount === 'number') setOffsetAmount(p.amount);
      if (typeof p.unit === 'string') setOffsetUnit(p.unit as DateUnit);
    } else if (item.tab === 'age') {
      if (typeof p.birthDate === 'string') setBirthDate(p.birthDate);
      if (typeof p.asOfDate === 'string') setAsOfDate(p.asOfDate);
    } else if (item.tab === 'business-days') {
      if (typeof p.startDate === 'string') setBizStart(p.startDate);
      if (typeof p.endDate === 'string') setBizEnd(p.endDate);
      if (typeof p.inclusive === 'boolean') setBizInclusive(p.inclusive);
    } else if (item.tab === 'date-info') {
      if (typeof p.selectedDate === 'string') setInfoDate(p.selectedDate);
    }
  };

  const activeMeta = TABS.find((t) => t.id === activeTab)!;

  const mobileTabOptions: Array<SelectOption<CalculatorTab>> = TABS.map((t) => ({
    value: t.id,
    label: t.label,
    icon: t.icon,
  }));

  return (
    <div className="workbench">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Date Calculator navigation">
        <div className="brand-lockup">
          <AppLogo size={20} />
          <span className="brand-name">Date Calculator</span>
        </div>

        <nav className="sidebar-section" aria-label="Calculators">
          <span className="sidebar-label">Calculators</span>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-row ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
                {isActive && <span className="nav-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-section" style={{ marginTop: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 6 }}>
            <span className="sidebar-label">Saved ({favorites.length})</span>
            {favorites.length > 0 && (
              <button type="button" className="text-link-btn" onClick={() => setFavorites([])}>
                Clear
              </button>
            )}
          </div>

          {favorites.length === 0 ? (
            <div style={{ padding: '8px 10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Save any calculation to pin it here
            </div>
          ) : (
            <div className="item-list">
              {favorites.slice(0, 6).map((item) => (
                <div key={item.id} className="item-row" style={{ background: 'var(--bg-card)' }}>
                  <button
                    type="button"
                    onClick={() => handleRestoreFavorite(item)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: 'inherit',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <div className="item-main">
                      <span className="item-title">{item.title}</span>
                      <span className="item-sub">{item.summary}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger-ghost"
                    style={{ padding: '0 6px', height: 28 }}
                    onClick={() => setFavorites((prev) => prev.filter((f) => f.id !== item.id))}
                    aria-label={`Remove ${item.title}`}
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-row"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
            <span>{theme === 'light' ? 'Dark appearance' : 'Light appearance'}</span>
          </button>
        </div>
      </aside>

      {/* Sticky Mobile Navigation — single compact bar */}
      <div className="mobile-sticky-nav">
        <header className="mobile-header">
          <div className="mobile-brand-select">
            <AppLogo size={20} />
            <div className="mobile-tool-inline">
              <CustomSelect
                id="mobile-tool-select"
                ariaLabel="Select calculator"
                value={activeTab}
                options={mobileTabOptions}
                compact
                onChange={(nextTab) => {
                  setActiveTab(nextTab);
                  setShowMobileSaved(false);
                }}
              />
            </div>
          </div>
          <div className="card-actions">
            <button
              type="button"
              className="btn btn-sm"
              aria-expanded={showMobileSaved}
              aria-label={`Saved calculations (${favorites.length})`}
              onClick={() => setShowMobileSaved((s) => !s)}
            >
              <StarIcon size={14} filled={favorites.length > 0} />
              <span className="tabular">{favorites.length}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-icon"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
            </button>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="main-area">
        <div className="page-header">
          <div>
            <h1 className="page-title">{activeMeta.label}</h1>
            <p className="page-subtitle">{activeMeta.subtitle}</p>
          </div>
          <span className="mono" style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            Today: {todayISO}
          </span>
        </div>

        {showMobileSaved && (
          <section className="card" style={{ marginBottom: 20 }} aria-label="Saved calculations">
            <div className="card-header">
              <h2 className="card-title">Saved calculations</h2>
              {favorites.length > 0 && (
                <button type="button" className="text-link-btn" onClick={() => setFavorites([])}>
                  Clear all
                </button>
              )}
            </div>
            {favorites.length === 0 ? (
              <div className="empty-state">
                <strong>No saved calculations</strong>
                <p>Tap Save on any result to pin it here</p>
              </div>
            ) : (
              <div className="item-list">
                {favorites.map((item) => (
                  <div key={item.id} className="item-row">
                    <button
                      type="button"
                      onClick={() => handleRestoreFavorite(item)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: 'inherit',
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      <div className="item-main">
                        <span className="item-title">{item.title}</span>
                        <span className="item-sub">{item.summary}</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => setFavorites((prev) => prev.filter((f) => f.id !== item.id))}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'difference' && (
          <DateDifferenceCalc
            startDate={diffStart}
            endDate={diffEnd}
            inclusive={diffInclusive}
            onChangeStart={setDiffStart}
            onChangeEnd={setDiffEnd}
            onChangeInclusive={setDiffInclusive}
            onSaveFavorite={(title, summary, payload) =>
              handleSaveFavorite('difference', title, summary, payload)
            }
          />
        )}

        {activeTab === 'add-subtract' && (
          <AddSubtractCalc
            startDate={offsetStart}
            operation={offsetOp}
            amount={offsetAmount}
            unit={offsetUnit}
            onChangeStart={setOffsetStart}
            onChangeOperation={setOffsetOp}
            onChangeAmount={setOffsetAmount}
            onChangeUnit={setOffsetUnit}
            onSaveFavorite={(title, summary, payload) =>
              handleSaveFavorite('add-subtract', title, summary, payload)
            }
          />
        )}

        {activeTab === 'age' && (
          <AgeCalc
            birthDate={birthDate}
            asOfDate={asOfDate}
            onChangeBirthDate={setBirthDate}
            onChangeAsOfDate={setAsOfDate}
            onSaveFavorite={(title, summary, payload) =>
              handleSaveFavorite('age', title, summary, payload)
            }
          />
        )}

        {activeTab === 'business-days' && (
          <BusinessDaysCalc
            startDate={bizStart}
            endDate={bizEnd}
            inclusive={bizInclusive}
            workingWeekdays={workingWeekdays}
            holidays={holidays}
            onChangeStart={setBizStart}
            onChangeEnd={setBizEnd}
            onChangeInclusive={setBizInclusive}
            onChangeWorkingWeekdays={setWorkingWeekdays}
            onChangeHolidays={setHolidays}
            onSaveFavorite={(title, summary, payload) =>
              handleSaveFavorite('business-days', title, summary, payload)
            }
          />
        )}

        {activeTab === 'countdown' && (
          <CountdownCalc events={countdowns} onChangeEvents={setCountdowns} />
        )}

        {activeTab === 'date-info' && (
          <DateInfoCalc
            selectedDate={infoDate}
            onChangeDate={setInfoDate}
            onSaveFavorite={(title, summary, payload) =>
              handleSaveFavorite('date-info', title, summary, payload)
            }
          />
        )}
      </main>
    </div>
  );
}

export default App;
