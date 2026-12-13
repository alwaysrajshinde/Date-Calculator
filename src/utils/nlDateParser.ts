import {
  getTodayISO,
  parseISODate,
  formatISODate,
  addDaysToCalendarDate,
  addMonthsToCalendarDate,
  getDayOfWeekIndex,
  calculateDateDifference,
  addOrSubtractDate,
  addBusinessDays,
  calculateAge,
  getDateInfo,
  DEFAULT_WORKING_WEEKDAYS,
  MONTH_SHORT,
  MONTH_NAMES,
  WEEKDAY_NAMES,
  type DateUnit,
  type DateOperation,
  type HolidayItem,
} from './dateEngine';
import type { CalculatorTab } from '../types';

export interface ParsedQueryResult {
  matched: true;
  targetTab: CalculatorTab;
  headline: string;
  subline: string;
  payload: Record<string, unknown>;
}

export interface UnmatchedQueryResult {
  matched: false;
  hint: string;
}

function resolveNamedDate(token: string, todayISO: string): string | null {
  const clean = token.trim().toLowerCase();
  const today = parseISODate(todayISO)!;

  if (clean === 'today' || clean === 'now') return todayISO;
  if (clean === 'tomorrow') return formatISODate(addDaysToCalendarDate(today, 1));
  if (clean === 'yesterday') return formatISODate(addDaysToCalendarDate(today, -1));
  if (clean === 'end of month' || clean === 'month end') {
    const next1st = addMonthsToCalendarDate({ year: today.year, month: today.month, day: 1 }, 1).date;
    return formatISODate(addDaysToCalendarDate(next1st, -1));
  }
  if (clean === 'end of year' || clean === 'year end') {
    return `${today.year}-12-31`;
  }

  // "next monday" .. "next sunday"
  const nextDayMatch = /^next\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/.exec(clean);
  if (nextDayMatch) {
    const targetDow = WEEKDAY_NAMES.findIndex((w) => w.toLowerCase() === nextDayMatch[1]);
    const currentDow = getDayOfWeekIndex(today);
    const delta = ((targetDow - currentDow + 7) % 7) || 7;
    return formatISODate(addDaysToCalendarDate(today, delta));
  }

  // ISO YYYY-MM-DD
  if (parseISODate(clean)) return clean;

  // "Dec 25 2026" or "December 25, 2026"
  const mdy = /^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(clean);
  if (mdy) {
    const mIdx = findMonthIndex(mdy[1]);
    if (mIdx !== -1) {
      const iso = `${mdy[3]}-${String(mIdx + 1).padStart(2, '0')}-${String(Number(mdy[2])).padStart(2, '0')}`;
      if (parseISODate(iso)) return iso;
    }
  }

  // "25 Dec 2026"
  const dmy = /^(\d{1,2})\s+([a-z]+),?\s+(\d{4})$/.exec(clean);
  if (dmy) {
    const mIdx = findMonthIndex(dmy[2]);
    if (mIdx !== -1) {
      const iso = `${dmy[3]}-${String(mIdx + 1).padStart(2, '0')}-${String(Number(dmy[1])).padStart(2, '0')}`;
      if (parseISODate(iso)) return iso;
    }
  }

  return null;
}

function findMonthIndex(name: string): number {
  const lower = name.toLowerCase();
  const shortIdx = MONTH_SHORT.findIndex((m) => m.toLowerCase() === lower);
  if (shortIdx !== -1) return shortIdx;
  return MONTH_NAMES.findIndex((m) => m.toLowerCase() === lower);
}

function normalizeUnit(raw: string): DateUnit | null {
  const u = raw.toLowerCase().trim();
  if (u === 'd' || u === 'day' || u === 'days') return 'days';
  if (u === 'w' || u === 'wk' || u === 'wks' || u === 'week' || u === 'weeks') return 'weeks';
  if (u === 'm' || u === 'mo' || u === 'mos' || u === 'month' || u === 'months') return 'months';
  if (u === 'y' || u === 'yr' || u === 'yrs' || u === 'year' || u === 'years') return 'years';
  if (
    u === 'bd' ||
    u === 'business day' ||
    u === 'business days' ||
    u === 'workday' ||
    u === 'workdays' ||
    u === 'working day' ||
    u === 'working days'
  ) {
    return 'business-days';
  }
  return null;
}

export function parseNaturalDateQuery(
  rawQuery: string,
  todayISO: string = getTodayISO(),
  workingWeekdays: boolean[] = DEFAULT_WORKING_WEEKDAYS,
  holidays: HolidayItem[] = []
): ParsedQueryResult | UnmatchedQueryResult {
  const q = rawQuery.trim();
  if (!q) {
    return { matched: false, hint: 'Try: "45 days from today" or "10 business days from today"' };
  }

  // 1. Offset: "<N> <unit> from <date>" or "<N> <unit> after <date>" or "<N> <unit> before <date>" or "<N> <unit> ago"
  const offsetRegex =
    /^(?:what\s+date\s+is\s+)?(\d+)\s+(business\s+days?|working\s+days?|workdays?|days?|weeks?|months?|years?|d|w|m|y|bd)\s+(from|after|before|ago)(?:\s+(.+))?$/i;
  const offsetMatch = offsetRegex.exec(q);
  if (offsetMatch) {
    const amount = Number(offsetMatch[1]);
    const unit = normalizeUnit(offsetMatch[2]);
    const prep = offsetMatch[3].toLowerCase();
    const dateToken = offsetMatch[4]?.replace(/\?$/, '').trim() || 'today';
    const startISO = resolveNamedDate(dateToken, todayISO);
    if (unit && startISO) {
      const operation: DateOperation = prep === 'before' || prep === 'ago' ? 'subtract' : 'add';
      const res =
        unit === 'business-days'
          ? addBusinessDays(startISO, operation, amount, workingWeekdays, holidays)
          : addOrSubtractDate(startISO, operation, amount, unit);
      if (res.valid) {
        return {
          matched: true,
          targetTab: 'add-subtract',
          headline: `${res.readableDate} (${res.weekday})`,
          subline: `${res.resultISO} · ${res.explanation}`,
          payload: { startDate: startISO, operation, amount, unit },
        };
      }
    }
  }

  // 2. Shorthand "+30 days" / "-2 weeks"
  const shortOffset = /^([+-])\s*(\d+)\s+(business\s+days?|working\s+days?|workdays?|days?|weeks?|months?|years?|d|w|m|y|bd)$/i.exec(q);
  if (shortOffset) {
    const operation: DateOperation = shortOffset[1] === '-' ? 'subtract' : 'add';
    const amount = Number(shortOffset[2]);
    const unit = normalizeUnit(shortOffset[3]);
    if (unit) {
      const res =
        unit === 'business-days'
          ? addBusinessDays(todayISO, operation, amount, workingWeekdays, holidays)
          : addOrSubtractDate(todayISO, operation, amount, unit);
      if (res.valid) {
        return {
          matched: true,
          targetTab: 'add-subtract',
          headline: `${res.readableDate} (${res.weekday})`,
          subline: `${res.resultISO} · ${res.explanation}`,
          payload: { startDate: todayISO, operation, amount, unit },
        };
      }
    }
  }

  // 3. Range: "(working )days between <date1> and <date2>"
  const rangeRegex =
    /^(?:how\s+many\s+)?(working\s+|business\s+)?days?\s+(?:between|from)\s+(.+?)\s+(?:and|to)\s+(.+?)\??$/i;
  const rangeMatch = rangeRegex.exec(q);
  if (rangeMatch) {
    const isBiz = Boolean(rangeMatch[1]);
    const startISO = resolveNamedDate(rangeMatch[2], todayISO);
    const endISO = resolveNamedDate(rangeMatch[3], todayISO);
    if (startISO && endISO) {
      const diff = calculateDateDifference(startISO, endISO, isBiz, workingWeekdays);
      if (diff.valid) {
        return {
          matched: true,
          targetTab: isBiz ? 'business-days' : 'difference',
          headline: isBiz
            ? `${diff.workingDays.toLocaleString()} working days`
            : `${diff.totalDays.toLocaleString()} calendar days`,
          subline: `${diff.startISO} to ${diff.endISO} (${diff.years}y ${diff.months}m ${diff.days}d)`,
          payload: { startDate: startISO, endDate: endISO, inclusive: isBiz },
        };
      }
    }
  }

  // 4. Until: "(days )until <date>"
  const untilRegex = /^(?:(?:how\s+many\s+)?days?\s+)?until\s+(.+?)\??$/i;
  const untilMatch = untilRegex.exec(q);
  if (untilMatch) {
    const endISO = resolveNamedDate(untilMatch[1], todayISO);
    if (endISO) {
      const diff = calculateDateDifference(todayISO, endISO, false, workingWeekdays);
      if (diff.valid) {
        return {
          matched: true,
          targetTab: 'difference',
          headline: `${diff.totalDays.toLocaleString()} days until ${endISO}`,
          subline: `${diff.workingDays.toLocaleString()} working days · ${diff.years}y ${diff.months}m ${diff.days}d`,
          payload: { startDate: todayISO, endDate: endISO, inclusive: false },
        };
      }
    }
  }

  // 5. Age: "age (for )<date>" or "born <date>"
  const ageRegex = /^(?:age(?:\s+for)?|born(?:\s+on)?)\s+(.+?)\??$/i;
  const ageMatch = ageRegex.exec(q);
  if (ageMatch) {
    const birthISO = resolveNamedDate(ageMatch[1], todayISO);
    if (birthISO) {
      const age = calculateAge(birthISO, todayISO);
      if (age.valid) {
        return {
          matched: true,
          targetTab: 'age',
          headline: `${age.years}y ${age.months}m ${age.days}d (born ${age.birthWeekday})`,
          subline: `Next birthday: ${age.nextBirthdayReadable} (${age.daysUntilNextBirthday} days)`,
          payload: { birthDate: birthISO, asOfDate: todayISO },
        };
      }
    }
  }

  // 6. Info / single date lookup: "info <date>" or "what day is <date>" or bare date
  const infoRegex = /^(?:(?:info(?:\s+for)?|what\s+day\s+is)\s+)?(.+?)\??$/i;
  const infoMatch = infoRegex.exec(q);
  if (infoMatch) {
    const targetISO = resolveNamedDate(infoMatch[1], todayISO);
    if (targetISO) {
      const info = getDateInfo(targetISO);
      if (info.valid) {
        return {
          matched: true,
          targetTab: 'date-info',
          headline: `${info.weekday}, ${info.readableDate}`,
          subline: `ISO Week ${info.isoWeekNumber} · Day ${info.dayOfYear}/${info.daysInYear} · Q${info.quarter}`,
          payload: { selectedDate: targetISO },
        };
      }
    }
  }

  return {
    matched: false,
    hint: 'Try "45 days from today", "10 business days from today", "days until 2027-01-01", or "age 1995-06-15"',
  };
}
