import {
  formatISODate,
  getDayOfWeekIndex,
  addDaysToCalendarDate,
  daysInMonth,
  type HolidayItem,
} from './dateEngine';

export type HolidayRegion = 'us' | 'uk' | 'in';

export const HOLIDAY_REGIONS: Array<{ id: HolidayRegion; label: string }> = [
  { id: 'us', label: 'United States (Federal)' },
  { id: 'uk', label: 'United Kingdom (Bank)' },
  { id: 'in', label: 'India (National)' },
];

function nthWeekdayOfMonth(year: number, month: number, weekday: number, nth: number): string {
  const firstDow = getDayOfWeekIndex({ year, month, day: 1 });
  const offset = (weekday - firstDow + 7) % 7;
  const day = 1 + offset + (nth - 1) * 7;
  return formatISODate({ year, month, day });
}

function lastWeekdayOfMonth(year: number, month: number, weekday: number): string {
  const lastDay = daysInMonth(year, month);
  const lastDow = getDayOfWeekIndex({ year, month, day: lastDay });
  const offset = (lastDow - weekday + 7) % 7;
  return formatISODate({ year, month, day: lastDay - offset });
}

function observedWeekendFixed(year: number, month: number, day: number): string {
  const d = { year, month, day };
  const dow = getDayOfWeekIndex(d);
  if (dow === 6) return formatISODate(addDaysToCalendarDate(d, -1)); // Sat -> Fri
  if (dow === 0) return formatISODate(addDaysToCalendarDate(d, 1));  // Sun -> Mon
  return formatISODate(d);
}

export function getRegionalHolidays(region: HolidayRegion, year: number): HolidayItem[] {
  const mk = (date: string, name: string): HolidayItem => ({
    id: `${region}-${date}`,
    date,
    name,
  });

  if (region === 'us') {
    return [
      mk(observedWeekendFixed(year, 1, 1), "New Year's Day"),
      mk(nthWeekdayOfMonth(year, 1, 1, 3), 'Martin Luther King Jr. Day'),
      mk(nthWeekdayOfMonth(year, 2, 1, 3), "Presidents' Day"),
      mk(lastWeekdayOfMonth(year, 5, 1), 'Memorial Day'),
      mk(observedWeekendFixed(year, 6, 19), 'Juneteenth'),
      mk(observedWeekendFixed(year, 7, 4), 'Independence Day'),
      mk(nthWeekdayOfMonth(year, 9, 1, 1), 'Labor Day'),
      mk(nthWeekdayOfMonth(year, 11, 4, 4), 'Thanksgiving Day'),
      mk(observedWeekendFixed(year, 12, 25), 'Christmas Day'),
    ];
  }

  if (region === 'uk') {
    return [
      mk(observedWeekendFixed(year, 1, 1), "New Year's Day"),
      mk(nthWeekdayOfMonth(year, 5, 1, 1), 'Early May Bank Holiday'),
      mk(lastWeekdayOfMonth(year, 5, 1), 'Spring Bank Holiday'),
      mk(lastWeekdayOfMonth(year, 8, 1), 'Summer Bank Holiday'),
      mk(observedWeekendFixed(year, 12, 25), 'Christmas Day'),
      mk(observedWeekendFixed(year, 12, 26), 'Boxing Day'),
    ];
  }

  // India National & Gazetted Fixed Holidays
  return [
    mk(formatISODate({ year, month: 1, day: 1 }), "New Year's Day"),
    mk(formatISODate({ year, month: 1, day: 26 }), 'Republic Day'),
    mk(formatISODate({ year, month: 5, day: 1 }), 'Labour Day'),
    mk(formatISODate({ year, month: 8, day: 15 }), 'Independence Day'),
    mk(formatISODate({ year, month: 10, day: 2 }), 'Gandhi Jayanti'),
    mk(formatISODate({ year, month: 12, day: 25 }), 'Christmas Day'),
  ];
}
