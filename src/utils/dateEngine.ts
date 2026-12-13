export interface CalendarDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export type DateUnit = 'days' | 'weeks' | 'months' | 'years';
export type DateOperation = 'add' | 'subtract';

export interface HolidayItem {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
}

export interface DateDifferenceResult {
  valid: true;
  isReversed: boolean;
  startISO: string;
  endISO: string;
  inclusive: boolean;
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  remainingDaysAfterWeeks: number;
  totalMonths: number;
  remainingDaysAfterMonths: number;
  decimalMonths: number;
  decimalYears: number;
  workingDays: number;
  weekendDays: number;
  explanation: string;
}

export interface DateCalculationError {
  valid: false;
  error: string;
}

export interface AddSubtractResult {
  valid: true;
  startISO: string;
  resultISO: string;
  readableDate: string;
  weekday: string;
  operation: DateOperation;
  amount: number;
  unit: DateUnit;
  daysDelta: number;
  clamped: boolean;
  explanation: string;
}

export interface AgeResult {
  valid: true;
  birthISO: string;
  asOfISO: string;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  remainingDaysAfterMonths: number;
  totalWeeks: number;
  remainingDaysAfterWeeks: number;
  totalDays: number;
  birthWeekday: string;
  nextBirthdayISO: string;
  nextBirthdayReadable: string;
  nextBirthdayWeekday: string;
  daysUntilNextBirthday: number;
  isBirthdayToday: boolean;
  isBornOnLeapDay: boolean;
  nextLeapBirthdayISO?: string;
  explanation: string;
}

export interface BusinessDaysResult {
  valid: true;
  isReversed: boolean;
  startISO: string;
  endISO: string;
  inclusive: boolean;
  totalCalendarDays: number;
  workingDays: number;
  excludedDays: number;
  weekendDaysExcluded: number;
  holidayDaysExcluded: number;
  holidaysIgnoredOnNonWorkingDays: number;
  matchedHolidays: HolidayItem[];
  explanation: string;
}

export interface DateInfoResult {
  valid: true;
  dateISO: string;
  readableDate: string;
  weekday: string;
  weekdayIndex: number;
  isoWeekNumber: number;
  isoWeekYear: number;
  dayOfYear: number;
  daysInYear: number;
  remainingDaysInYear: number;
  monthName: string;
  monthNumber: number;
  quarter: number;
  isLeapYear: boolean;
  daysInMonth: number;
  isWeekend: boolean;
}

export interface CountdownBreakdown {
  valid: boolean;
  isPast: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}

const MS_PER_DAY = 86_400_000;

export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const DEFAULT_WORKING_WEEKDAYS: boolean[] = [
  false, // Sun
  true,  // Mon
  true,  // Tue
  true,  // Wed
  true,  // Thu
  true,  // Fri
  false, // Sat
];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

export function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 1 || year > 9999) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > daysInMonth(year, month)) return false;
  return true;
}

export function parseISODate(iso: string): CalendarDate | null {
  if (typeof iso !== 'string') return null;
  const trimmed = iso.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidCalendarDate(year, month, day)) return null;
  return { year, month, day };
}

export function formatISODate(d: CalendarDate): string {
  const y = String(d.year).padStart(4, '0');
  const m = String(d.month).padStart(2, '0');
  const day = String(d.day).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toUTCMillis(d: CalendarDate): number {
  const dt = new Date(0);
  dt.setUTCFullYear(d.year, d.month - 1, d.day);
  dt.setUTCHours(0, 0, 0, 0);
  return dt.getTime();
}

export function fromUTCMillis(ms: number): CalendarDate {
  const dt = new Date(ms);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

export function compareDates(a: CalendarDate, b: CalendarDate): number {
  if (a.year !== b.year) return a.year < b.year ? -1 : 1;
  if (a.month !== b.month) return a.month < b.month ? -1 : 1;
  if (a.day !== b.day) return a.day < b.day ? -1 : 1;
  return 0;
}

export function getTodayISO(): string {
  const now = new Date();
  return formatISODate({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

export function getDayOfWeekIndex(d: CalendarDate): number {
  const dt = new Date(toUTCMillis(d));
  return dt.getUTCDay();
}

export function getWeekdayName(d: CalendarDate): string {
  return WEEKDAY_NAMES[getDayOfWeekIndex(d)];
}

export function formatReadableDate(d: CalendarDate, longMonth = false): string {
  const monthLabel = longMonth ? MONTH_NAMES[d.month - 1] : MONTH_SHORT[d.month - 1];
  return `${monthLabel} ${d.day}, ${d.year}`;
}

export function addDaysToCalendarDate(d: CalendarDate, days: number): CalendarDate {
  return fromUTCMillis(toUTCMillis(d) + days * MS_PER_DAY);
}

export function diffDaysBetween(a: CalendarDate, b: CalendarDate): number {
  return Math.round((toUTCMillis(b) - toUTCMillis(a)) / MS_PER_DAY);
}

export function addMonthsToCalendarDate(
  d: CalendarDate,
  deltaMonths: number
): { date: CalendarDate; clamped: boolean } {
  const zeroBasedMonth = d.year * 12 + (d.month - 1) + deltaMonths;
  const targetYear = Math.floor(zeroBasedMonth / 12);
  const targetMonth = (zeroBasedMonth % 12 + 12) % 12 + 1;
  const maxDay = daysInMonth(targetYear, targetMonth);
  const clamped = d.day > maxDay;
  const targetDay = Math.min(d.day, maxDay);
  return {
    date: { year: targetYear, month: targetMonth, day: targetDay },
    clamped,
  };
}

/**
 * Computes exact calendar years, months, and remaining days between `start` and `end` (start <= end).
 * Uses month-stepping from `start` with month-end clamping so results are always non-negative
 * and consistent with `addMonthsToCalendarDate`.
 */
export function computeCalendarBreakdown(
  start: CalendarDate,
  end: CalendarDate
): { years: number; months: number; days: number; totalMonths: number } {
  if (compareDates(start, end) >= 0) {
    return { years: 0, months: 0, days: 0, totalMonths: 0 };
  }

  let approxMonths = (end.year - start.year) * 12 + (end.month - start.month);
  if (approxMonths < 0) approxMonths = 0;

  let stepped = addMonthsToCalendarDate(start, approxMonths).date;
  if (compareDates(stepped, end) > 0) {
    approxMonths -= 1;
    stepped = addMonthsToCalendarDate(start, approxMonths).date;
  } else {
    // Check if one more month still fits
    const nextStepped = addMonthsToCalendarDate(start, approxMonths + 1).date;
    if (compareDates(nextStepped, end) <= 0) {
      approxMonths += 1;
      stepped = nextStepped;
    }
  }

  const days = diffDaysBetween(stepped, end);
  const years = Math.floor(approxMonths / 12);
  const months = approxMonths % 12;

  return { years, months, days, totalMonths: approxMonths };
}

/**
 * Counts how many days in [start, end] (inclusive of both endpoints) match `workingWeekdays[dayOfWeek] === true`.
 * Runs in O(1) time regardless of date span.
 */
export function countMatchingWeekdaysInclusive(
  start: CalendarDate,
  end: CalendarDate,
  workingWeekdays: boolean[] = DEFAULT_WORKING_WEEKDAYS
): number {
  if (compareDates(start, end) > 0) return 0;
  const totalDays = diffDaysBetween(start, end) + 1;
  const fullWeeks = Math.floor(totalDays / 7);
  const remainder = totalDays % 7;

  let perWeekCount = 0;
  for (let i = 0; i < 7; i++) {
    if (workingWeekdays[i]) perWeekCount++;
  }

  let count = fullWeeks * perWeekCount;
  const startDow = getDayOfWeekIndex(start);
  for (let i = 0; i < remainder; i++) {
    const dow = (startDow + i) % 7;
    if (workingWeekdays[dow]) count++;
  }
  return count;
}

export function calculateDateDifference(
  startISO: string,
  endISO: string,
  inclusive = false,
  workingWeekdays: boolean[] = DEFAULT_WORKING_WEEKDAYS
): DateDifferenceResult | DateCalculationError {
  const start = parseISODate(startISO);
  if (!start) {
    return { valid: false, error: 'Please enter a valid start date.' };
  }
  const end = parseISODate(endISO);
  if (!end) {
    return { valid: false, error: 'Please enter a valid end date.' };
  }

  const cmp = compareDates(start, end);
  const isReversed = cmp > 0;
  const earlier = isReversed ? end : start;
  const later = isReversed ? start : end;

  const rawDays = diffDaysBetween(earlier, later);
  const totalDays = inclusive ? rawDays + 1 : rawDays;

  const effectiveEnd = inclusive ? addDaysToCalendarDate(later, 1) : later;
  const breakdown = computeCalendarBreakdown(earlier, effectiveEnd);

  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;

  let workingDays = 0;
  if (totalDays > 0) {
    const workingEnd = inclusive ? later : addDaysToCalendarDate(later, -1);
    if (compareDates(earlier, workingEnd) <= 0) {
      workingDays = countMatchingWeekdaysInclusive(earlier, workingEnd, workingWeekdays);
    }
  }
  const weekendDays = Math.max(0, totalDays - workingDays);

  const decimalMonths = Number((totalDays / 30.436875).toFixed(2));
  const decimalYears = Number((totalDays / 365.2425).toFixed(2));

  const ruleText = inclusive
    ? 'Inclusive counting adds 1 day so both start and end dates are counted.'
    : 'Exclusive counting measures the elapsed span between dates (end date not counted).';

  const reversedNote = isReversed
    ? ' Start date is after end date; showing the absolute span.'
    : '';

  return {
    valid: true,
    isReversed,
    startISO: formatISODate(start),
    endISO: formatISODate(end),
    inclusive,
    years: breakdown.years,
    months: breakdown.months,
    days: breakdown.days,
    totalDays,
    totalWeeks,
    remainingDaysAfterWeeks,
    totalMonths: breakdown.totalMonths,
    remainingDaysAfterMonths: breakdown.days,
    decimalMonths,
    decimalYears,
    workingDays,
    weekendDays,
    explanation: `${ruleText}${reversedNote}`,
  };
}

export function addOrSubtractDate(
  startISO: string,
  operation: DateOperation,
  amount: number,
  unit: DateUnit
): AddSubtractResult | DateCalculationError {
  const start = parseISODate(startISO);
  if (!start) {
    return { valid: false, error: 'Please enter a valid starting date.' };
  }
  if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount < 0) {
    return { valid: false, error: 'Amount must be a non-negative whole number.' };
  }
  if (amount > 100000) {
    return { valid: false, error: 'Amount is too large (max 100,000).' };
  }

  const sign = operation === 'add' ? 1 : -1;
  const signedAmount = sign * amount;

  let resultDate: CalendarDate;
  let clamped = false;

  if (unit === 'days') {
    resultDate = addDaysToCalendarDate(start, signedAmount);
  } else if (unit === 'weeks') {
    resultDate = addDaysToCalendarDate(start, signedAmount * 7);
  } else if (unit === 'months') {
    const res = addMonthsToCalendarDate(start, signedAmount);
    resultDate = res.date;
    clamped = res.clamped;
  } else {
    const res = addMonthsToCalendarDate(start, signedAmount * 12);
    resultDate = res.date;
    clamped = res.clamped;
  }

  if (resultDate.year < 1 || resultDate.year > 9999) {
    return { valid: false, error: 'Resulting date is outside the supported year range (0001–9999).' };
  }

  const daysDelta = diffDaysBetween(start, resultDate);
  const unitLabel = amount === 1 ? unit.slice(0, -1) : unit;
  const opVerb = operation === 'add' ? 'Added' : 'Subtracted';
  const dirWord = operation === 'add' ? 'to' : 'from';

  let explanation = `${opVerb} ${amount.toLocaleString()} ${unitLabel} ${dirWord} ${formatReadableDate(start)} (${Math.abs(daysDelta).toLocaleString()} calendar days).`;
  if (clamped) {
    explanation += ` Day of month was clamped to ${resultDate.day} because ${MONTH_NAMES[resultDate.month - 1]} ${resultDate.year} has fewer days.`;
  }

  return {
    valid: true,
    startISO: formatISODate(start),
    resultISO: formatISODate(resultDate),
    readableDate: formatReadableDate(resultDate, true),
    weekday: getWeekdayName(resultDate),
    operation,
    amount,
    unit,
    daysDelta,
    clamped,
    explanation,
  };
}

export function calculateAge(
  birthISO: string,
  asOfISO: string = getTodayISO()
): AgeResult | DateCalculationError {
  const birth = parseISODate(birthISO);
  if (!birth) {
    return { valid: false, error: 'Please enter a valid date of birth.' };
  }
  const asOf = parseISODate(asOfISO);
  if (!asOf) {
    return { valid: false, error: 'Please enter a valid reference date.' };
  }
  if (compareDates(birth, asOf) > 0) {
    return { valid: false, error: 'Date of birth cannot be in the future.' };
  }

  const breakdown = computeCalendarBreakdown(birth, asOf);
  const totalDays = diffDaysBetween(birth, asOf);
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;

  const isBornOnLeapDay = birth.month === 2 && birth.day === 29;

  // Next birthday calculation
  const candidateYear = asOf.year;
  const candidateDay = isBornOnLeapDay && !isLeapYear(candidateYear) ? 28 : birth.day;
  let nextBirthday: CalendarDate = {
    year: candidateYear,
    month: birth.month,
    day: candidateDay,
  };

  let isBirthdayToday = compareDates(nextBirthday, asOf) === 0;
  if (compareDates(nextBirthday, asOf) < 0) {
    const nextYear = candidateYear + 1;
    nextBirthday = {
      year: nextYear,
      month: birth.month,
      day: isBornOnLeapDay && !isLeapYear(nextYear) ? 28 : birth.day,
    };
  }

  const daysUntilNextBirthday = isBirthdayToday ? 0 : diffDaysBetween(asOf, nextBirthday);

  let nextLeapBirthdayISO: string | undefined;
  if (isBornOnLeapDay) {
    let leapYear = asOf.year;
    if (compareDates({ year: leapYear, month: 2, day: 29 }, asOf) <= 0 && !isLeapYear(leapYear)) {
      leapYear++;
    } else if (isLeapYear(leapYear) && compareDates({ year: leapYear, month: 2, day: 29 }, asOf) < 0) {
      leapYear++;
    }
    while (!isLeapYear(leapYear)) {
      leapYear++;
    }
    nextLeapBirthdayISO = formatISODate({ year: leapYear, month: 2, day: 29 });
  }

  let explanation = `Exact calendar age from ${formatReadableDate(birth)} to ${formatReadableDate(asOf)}.`;
  if (isBornOnLeapDay) {
    explanation += ` Born on Feb 29 (leap day): in non-leap years, annual birthday is aligned to Feb 28 (next true Feb 29 is ${nextLeapBirthdayISO}).`;
  }

  return {
    valid: true,
    birthISO: formatISODate(birth),
    asOfISO: formatISODate(asOf),
    years: breakdown.years,
    months: breakdown.months,
    days: breakdown.days,
    totalMonths: breakdown.totalMonths,
    remainingDaysAfterMonths: breakdown.days,
    totalWeeks,
    remainingDaysAfterWeeks,
    totalDays,
    birthWeekday: getWeekdayName(birth),
    nextBirthdayISO: formatISODate(nextBirthday),
    nextBirthdayReadable: formatReadableDate(nextBirthday, true),
    nextBirthdayWeekday: getWeekdayName(nextBirthday),
    daysUntilNextBirthday,
    isBirthdayToday,
    isBornOnLeapDay,
    nextLeapBirthdayISO,
    explanation,
  };
}

export function calculateBusinessDays(
  startISO: string,
  endISO: string,
  inclusive = true,
  workingWeekdays: boolean[] = DEFAULT_WORKING_WEEKDAYS,
  holidays: HolidayItem[] = []
): BusinessDaysResult | DateCalculationError {
  const start = parseISODate(startISO);
  if (!start) {
    return { valid: false, error: 'Please enter a valid start date.' };
  }
  const end = parseISODate(endISO);
  if (!end) {
    return { valid: false, error: 'Please enter a valid end date.' };
  }

  const isReversed = compareDates(start, end) > 0;
  const earlier = isReversed ? end : start;
  const later = isReversed ? start : end;

  const rawDays = diffDaysBetween(earlier, later);
  const totalCalendarDays = inclusive ? rawDays + 1 : rawDays;

  if (totalCalendarDays === 0) {
    return {
      valid: true,
      isReversed,
      startISO: formatISODate(start),
      endISO: formatISODate(end),
      inclusive,
      totalCalendarDays: 0,
      workingDays: 0,
      excludedDays: 0,
      weekendDaysExcluded: 0,
      holidayDaysExcluded: 0,
      holidaysIgnoredOnNonWorkingDays: 0,
      matchedHolidays: [],
      explanation: 'Start and end dates are identical with exclusive counting (0 days).',
    };
  }

  const rangeEnd = inclusive ? later : addDaysToCalendarDate(later, -1);
  const grossWorkingDays = countMatchingWeekdaysInclusive(earlier, rangeEnd, workingWeekdays);
  const weekendDaysExcluded = totalCalendarDays - grossWorkingDays;

  // Deduplicate holiday dates within [earlier, rangeEnd]
  const seenDates = new Set<string>();
  const matchedHolidays: HolidayItem[] = [];
  let holidaysIgnoredOnNonWorkingDays = 0;

  for (const h of holidays) {
    const hd = parseISODate(h.date);
    if (!hd) continue;
    const iso = formatISODate(hd);
    if (seenDates.has(iso)) continue;
    if (compareDates(hd, earlier) >= 0 && compareDates(hd, rangeEnd) <= 0) {
      seenDates.add(iso);
      const dow = getDayOfWeekIndex(hd);
      if (workingWeekdays[dow]) {
        matchedHolidays.push({ ...h, date: iso });
      } else {
        holidaysIgnoredOnNonWorkingDays++;
      }
    }
  }

  const holidayDaysExcluded = matchedHolidays.length;
  const workingDays = Math.max(0, grossWorkingDays - holidayDaysExcluded);
  const excludedDays = weekendDaysExcluded + holidayDaysExcluded;

  const workingDayLabels = WEEKDAY_SHORT.filter((_, i) => workingWeekdays[i]).join(', ') || 'None';
  let explanation = `${inclusive ? 'Inclusive' : 'Exclusive'} range with working days set to ${workingDayLabels}.`;
  if (holidaysIgnoredOnNonWorkingDays > 0) {
    explanation += ` ${holidaysIgnoredOnNonWorkingDays} custom holiday(s) fell on non-working days and were not double-counted.`;
  }

  return {
    valid: true,
    isReversed,
    startISO: formatISODate(start),
    endISO: formatISODate(end),
    inclusive,
    totalCalendarDays,
    workingDays,
    excludedDays,
    weekendDaysExcluded,
    holidayDaysExcluded,
    holidaysIgnoredOnNonWorkingDays,
    matchedHolidays,
    explanation,
  };
}

export function getDateInfo(dateISO: string): DateInfoResult | DateCalculationError {
  const d = parseISODate(dateISO);
  if (!d) {
    return { valid: false, error: 'Please enter a valid date.' };
  }

  const leap = isLeapYear(d.year);
  const totalDaysInYear = leap ? 366 : 365;
  const jan1: CalendarDate = { year: d.year, month: 1, day: 1 };
  const dayOfYear = diffDaysBetween(jan1, d) + 1;
  const remainingDaysInYear = totalDaysInYear - dayOfYear;

  const weekdayIndex = getDayOfWeekIndex(d);
  const quarter = Math.ceil(d.month / 3);
  const monthDays = daysInMonth(d.year, d.month);

  // ISO 8601 week number calculation
  // Thursday of the current week determines the ISO week year
  const isoDow = weekdayIndex === 0 ? 7 : weekdayIndex; // Mon=1..Sun=7
  const thursday = addDaysToCalendarDate(d, 4 - isoDow);
  const isoWeekYear = thursday.year;
  const isoJan1: CalendarDate = { year: isoWeekYear, month: 1, day: 1 };
  const dayOfIsoYear = diffDaysBetween(isoJan1, thursday);
  const isoWeekNumber = Math.floor(dayOfIsoYear / 7) + 1;

  return {
    valid: true,
    dateISO: formatISODate(d),
    readableDate: formatReadableDate(d, true),
    weekday: WEEKDAY_NAMES[weekdayIndex],
    weekdayIndex,
    isoWeekNumber,
    isoWeekYear,
    dayOfYear,
    daysInYear: totalDaysInYear,
    remainingDaysInYear,
    monthName: MONTH_NAMES[d.month - 1],
    monthNumber: d.month,
    quarter,
    isLeapYear: leap,
    daysInMonth: monthDays,
    isWeekend: weekdayIndex === 0 || weekdayIndex === 6,
  };
}

export function calculateCountdown(
  targetISO: string,
  targetTime = '00:00',
  now: Date = new Date()
): CountdownBreakdown {
  const parsed = parseISODate(targetISO);
  if (!parsed) {
    return { valid: false, isPast: false, days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 };
  }

  const timeMatch = /^(\d{2}):(\d{2})$/.exec(targetTime.trim());
  const hh = timeMatch ? Math.min(23, Math.max(0, Number(timeMatch[1]))) : 0;
  const mm = timeMatch ? Math.min(59, Math.max(0, Number(timeMatch[2]))) : 0;

  const targetDate = new Date(parsed.year, parsed.month - 1, parsed.day, hh, mm, 0, 0);
  const diffMs = targetDate.getTime() - now.getTime();
  const isPast = diffMs < 0;
  const absSeconds = Math.floor(Math.abs(diffMs) / 1000);

  const days = Math.floor(absSeconds / 86400);
  const hours = Math.floor((absSeconds % 86400) / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);
  const seconds = absSeconds % 60;

  return {
    valid: true,
    isPast,
    days,
    hours,
    minutes,
    seconds,
    totalSeconds: absSeconds,
  };
}
