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
  type TimelineMilestoneInput,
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
  TimelineIcon,
} from './components/Icons';
import { DateDifferenceCalc } from './components/calculators/DateDifferenceCalc';
import { TimelineCalc } from './components/calculators/TimelineCalc';
import { AddSubtractCalc } from './components/calculators/AddSubtractCalc';
import { AgeCalc } from './components/calculators/AgeCalc';
import { BusinessDaysCalc } from './components/calculators/BusinessDaysCalc';
import { CountdownCalc } from './components/calculators/CountdownCalc';
import { DateInfoCalc } from './components/calculators/DateInfoCalc';
import { CustomSelect, type SelectOption } from './components/CustomSelect';
import { QuickQueryBar } from './components/QuickQueryBar';
import type { ParsedQueryResult } from './utils/nlDateParser';
import {
  downloadTextFile,
  exportCalculationsCSV,
  exportCalculationsMarkdown,
} from './utils/exportHelpers';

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
    id: 'timeline',
    label: 'Timeline planner',
    subtitle: 'Compare multiple project milestones with calendar and working days',
    icon: TimelineIcon,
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

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const paramTool = urlParams?.get('tool') as CalculatorTab | null;
  const validTabs: CalculatorTab[] = [
    'difference',
    'timeline',
    'add-subtract',
    'age',
    'business-days',
    'countdown',
    'date-info',
  ];
  const initialTab: CalculatorTab =
    paramTool && validTabs.includes(paramTool) ? paramTool : 'difference';

  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>(
    'daymark_theme',
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const [activeTab, setActiveTab] = useState<CalculatorTab>(initialTab);

  // State for Date Difference
  const [diffStart, setDiffStart] = useState(
    (initialTab === 'difference' && urlParams?.get('start')) || todayISO
  );
  const [diffEnd, setDiffEnd] = useState(
    (initialTab === 'difference' && urlParams?.get('end')) || plus30ISO
  );
  const [diffInclusive, setDiffInclusive] = useState(
    initialTab === 'difference' && urlParams?.get('inc') === '1'
  );

  // State for Add / Subtract
  const [offsetStart, setOffsetStart] = useState(
    (initialTab === 'add-subtract' && urlParams?.get('start')) || todayISO
  );
  const [offsetOp, setOffsetOp] = useState<DateOperation>(
    initialTab === 'add-subtract' && urlParams?.get('op') === 'subtract' ? 'subtract' : 'add'
  );
  const [offsetAmount, setOffsetAmount] = useState(
    initialTab === 'add-subtract' && urlParams?.get('amt')
      ? Math.max(0, Number(urlParams.get('amt')) || 30)
      : 30
  );
  const [offsetUnit, setOffsetUnit] = useState<DateUnit>(
    ((initialTab === 'add-subtract' && urlParams?.get('unit')) as DateUnit) || 'days'
  );

  // State for Age
  const [birthDate, setBirthDate] = useState(
    (initialTab === 'age' && urlParams?.get('dob')) || '1995-06-15'
  );
  const [asOfDate, setAsOfDate] = useState(
    (initialTab === 'age' && urlParams?.get('asof')) || todayISO
  );

  // State for Business Days
  const [bizStart, setBizStart] = useState(
    (initialTab === 'business-days' && urlParams?.get('start')) || todayISO
  );
  const [bizEnd, setBizEnd] = useState(
    (initialTab === 'business-days' && urlParams?.get('end')) || plus14ISO
  );
  const [bizInclusive, setBizInclusive] = useState(
    initialTab === 'business-days' && urlParams?.get('inc') != null
      ? urlParams?.get('inc') === '1'
      : true
  );
  const [workingWeekdays, setWorkingWeekdays] = useLocalStorage<boolean[]>(
    'daymark_working_weekdays',
    [...DEFAULT_WORKING_WEEKDAYS]
  );
  const [holidays, setHolidays] = useLocalStorage<HolidayItem[]>('daymark_holidays', []);

  // State for Countdown
  const [countdowns, setCountdowns] = useLocalStorage<CountdownEvent[]>('daymark_countdowns', []);

  // State for Timeline
  const [milestones, setMilestones] = useLocalStorage<TimelineMilestoneInput[]>('daymark_timeline', [
    { id: 'ms-1', label: 'Kickoff', date: todayISO },
    { id: 'ms-2', label: 'Review', date: plus14ISO },
    { id: 'ms-3', label: 'Launch', date: plus30ISO },
  ]);

  // State for Date Info
  const [infoDate, setInfoDate] = useState(
    (initialTab === 'date-info' && urlParams?.get('date')) || todayISO
  );

  // Saved Favorites & Recent History
  const [favorites, setFavorites] = useLocalStorage<SavedCalculation[]>('daymark_favorites', []);
  const [recentHistory, setRecentHistory] = useLocalStorage<SavedCalculation[]>('daymark_recent', []);
  const [listMode, setListMode] = useState<'saved' | 'recent'>('saved');
  const [showMobileSaved, setShowMobileSaved] = useState(false);

  const pushRecent = (
    tab: CalculatorTab,
    title: string,
    summary: string,
    payload: Record<string, unknown>
  ) => {
    const entry: SavedCalculation = {
      id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      tab,
      title,
      summary,
      timestamp: Date.now(),
      payload,
    };
    setRecentHistory((prev) =>
      [entry, ...prev.filter((x) => !(x.tab === tab && x.title === title))].slice(0, 12)
    );
  };

  const buildShareURL = (tab: CalculatorTab): string => {
    const p = new URLSearchParams();
    p.set('tool', tab);
    if (tab === 'difference') {
      p.set('start', diffStart);
      p.set('end', diffEnd);
      p.set('inc', diffInclusive ? '1' : '0');
    } else if (tab === 'add-subtract') {
      p.set('start', offsetStart);
      p.set('op', offsetOp);
      p.set('amt', String(offsetAmount));
      p.set('unit', offsetUnit);
    } else if (tab === 'age') {
      p.set('dob', birthDate);
      p.set('asof', asOfDate);
    } else if (tab === 'business-days') {
      p.set('start', bizStart);
      p.set('end', bizEnd);
      p.set('inc', bizInclusive ? '1' : '0');
    } else if (tab === 'date-info') {
      p.set('date', infoDate);
    }
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  };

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
    pushRecent(tab, title, summary, payload);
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

  const handleApplyQuery = (parsed: ParsedQueryResult) => {
    pushRecent(parsed.targetTab, parsed.headline, parsed.subline, parsed.payload);
    handleRestoreFavorite({
      id: `q-${Date.now()}`,
      tab: parsed.targetTab,
      title: parsed.headline,
      summary: parsed.subline,
      timestamp: Date.now(),
      payload: parsed.payload,
    });
  };

  const activeList = listMode === 'saved' ? favorites : recentHistory;

  const activeMeta = TABS.find((t) => t.id === activeTab)!;

  const mobileTabOptions: Array<SelectOption<CalculatorTab>> = TABS.map((t) => ({
    value: t.id,
    label: t.label,
    icon: t.icon,
  }));

  return (
    <div className="workbench">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="mydateCalculater navigation">
        <div className="brand-lockup">
          <AppLogo size={20} />
          <span className="brand-name">mydateCalculater</span>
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 6, marginBottom: 4 }}>
            <div style={{ display: 'flex', gap: 10, paddingLeft: 10 }}>
              <button
                type="button"
                className="text-link-btn"
                style={{ color: listMode === 'saved' ? 'var(--text-primary)' : 'var(--text-muted)' }}
                onClick={() => setListMode('saved')}
              >
                Saved ({favorites.length})
              </button>
              <button
                type="button"
                className="text-link-btn"
                style={{ color: listMode === 'recent' ? 'var(--text-primary)' : 'var(--text-muted)' }}
                onClick={() => setListMode('recent')}
              >
                Recent ({recentHistory.length})
              </button>
            </div>
            {activeList.length > 0 && (
              <button
                type="button"
                className="text-link-btn"
                onClick={() => (listMode === 'saved' ? setFavorites([]) : setRecentHistory([]))}
              >
                Clear
              </button>
            )}
          </div>

          {activeList.length === 0 ? (
            <div style={{ padding: '8px 10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {listMode === 'saved'
                ? 'Save any calculation to pin it here'
                : 'Recent queries appear here'}
            </div>
          ) : (
            <>
              <div className="item-list">
                {activeList.slice(0, 6).map((item) => (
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
                      onClick={() =>
                        listMode === 'saved'
                          ? setFavorites((prev) => prev.filter((f) => f.id !== item.id))
                          : setRecentHistory((prev) => prev.filter((f) => f.id !== item.id))
                      }
                      aria-label={`Remove ${item.title}`}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, padding: '6px 4px 0' }}>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() =>
                    downloadTextFile(
                      `mydatecalculater-${listMode}.csv`,
                      exportCalculationsCSV(activeList),
                      'text/csv;charset=utf-8'
                    )
                  }
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() =>
                    downloadTextFile(
                      `mydatecalculater-${listMode}.md`,
                      exportCalculationsMarkdown(activeList),
                      'text/markdown;charset=utf-8'
                    )
                  }
                >
                  Export MD
                </button>
              </div>
            </>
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

        <QuickQueryBar
          todayISO={todayISO}
          workingWeekdays={workingWeekdays}
          holidays={holidays}
          onApplyQuery={handleApplyQuery}
        />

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
            onShareLink={() => buildShareURL('difference')}
            onSaveFavorite={(title, summary, payload) =>
              handleSaveFavorite('difference', title, summary, payload)
            }
            onCheckBusinessDays={(start, end) => {
              setBizStart(start);
              setBizEnd(end);
              setActiveTab('business-days');
            }}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineCalc
            milestones={milestones}
            workingWeekdays={workingWeekdays}
            holidays={holidays}
            onChangeMilestones={setMilestones}
            onSaveFavorite={(title, summary, payload) =>
              handleSaveFavorite('timeline', title, summary, payload)
            }
          />
        )}

        {activeTab === 'add-subtract' && (
          <AddSubtractCalc
            startDate={offsetStart}
            operation={offsetOp}
            amount={offsetAmount}
            unit={offsetUnit}
            workingWeekdays={workingWeekdays}
            holidays={holidays}
            onChangeStart={setOffsetStart}
            onChangeOperation={setOffsetOp}
            onChangeAmount={setOffsetAmount}
            onChangeUnit={setOffsetUnit}
            onShareLink={() => buildShareURL('add-subtract')}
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
            onShareLink={() => buildShareURL('age')}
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
            onShareLink={() => buildShareURL('business-days')}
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
            onShareLink={() => buildShareURL('date-info')}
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
