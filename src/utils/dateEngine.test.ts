import { describe, it, expect } from 'vitest';
import {
  isLeapYear,
  daysInMonth,
  parseISODate,
  calculateDateDifference,
  addOrSubtractDate,
  addBusinessDays,
  calculateAge,
  calculateBusinessDays,
  getDateInfo,
  calculateCountdown,
  getFiscalInfo,
  findBridgeOpportunities,
  generateICSContent,
  calculateTimeline,
} from './dateEngine';
import { getRegionalHolidays } from './holidays';
import { parseNaturalDateQuery } from './nlDateParser';

describe('Calendar helpers & validation', () => {
  it('correctly identifies leap years including century rules', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2025)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2100)).toBe(false);
  });

  it('returns accurate days in month', () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2025, 2)).toBe(28);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  it('rejects invalid calendar dates', () => {
    expect(parseISODate('2025-02-29')).toBeNull();
    expect(parseISODate('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 });
    expect(parseISODate('2026-04-31')).toBeNull();
    expect(parseISODate('not-a-date')).toBeNull();
    expect(parseISODate('2026-13-01')).toBeNull();
  });
});

describe('Date Difference Calculator', () => {
  it('handles same start and end dates for exclusive vs inclusive', () => {
    const excl = calculateDateDifference('2026-05-10', '2026-05-10', false);
    expect(excl.valid).toBe(true);
    if (excl.valid) {
      expect(excl.totalDays).toBe(0);
      expect(excl.years).toBe(0);
      expect(excl.months).toBe(0);
      expect(excl.days).toBe(0);
      expect(excl.workingDays).toBe(0);
    }

    const incl = calculateDateDifference('2026-05-10', '2026-05-10', true);
    expect(incl.valid).toBe(true);
    if (incl.valid) {
      expect(incl.totalDays).toBe(1);
      expect(incl.days).toBe(1);
      // 2026-05-10 is Sunday
      expect(incl.workingDays).toBe(0);
      expect(incl.weekendDays).toBe(1);
    }
  });

  it('handles year boundaries and leap years accurately', () => {
    const leapYear = calculateDateDifference('2024-01-01', '2024-12-31', true);
    expect(leapYear.valid).toBe(true);
    if (leapYear.valid) {
      expect(leapYear.totalDays).toBe(366);
      expect(leapYear.years).toBe(1);
      expect(leapYear.months).toBe(0);
      expect(leapYear.days).toBe(0);
    }

    const crossYear = calculateDateDifference('2024-12-31', '2025-01-01', false);
    expect(crossYear.valid).toBe(true);
    if (crossYear.valid) {
      expect(crossYear.totalDays).toBe(1);
      expect(crossYear.days).toBe(1);
    }
  });

  it('handles month-end differences without negative days', () => {
    const res = calculateDateDifference('2024-01-31', '2024-03-01', false);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.totalDays).toBe(30); // Jan 31 -> Feb 29 (29d) + Mar 1 (1d)
      expect(res.years).toBe(0);
      expect(res.months).toBe(1);
      expect(res.days).toBe(1);
    }
  });

  it('detects reversed dates and computes absolute difference', () => {
    const res = calculateDateDifference('2026-06-10', '2026-06-01', false);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.isReversed).toBe(true);
      expect(res.totalDays).toBe(9);
    }
  });

  it('returns error for invalid dates', () => {
    const res = calculateDateDifference('2025-02-29', '2026-01-01', false);
    expect(res.valid).toBe(false);
  });
});

describe('Add or Subtract Days', () => {
  it('clamps month-end additions properly (Jan 31 + 1 month)', () => {
    const nonLeap = addOrSubtractDate('2025-01-31', 'add', 1, 'months');
    expect(nonLeap.valid).toBe(true);
    if (nonLeap.valid) {
      expect(nonLeap.resultISO).toBe('2025-02-28');
      expect(nonLeap.clamped).toBe(true);
    }

    const leap = addOrSubtractDate('2024-01-31', 'add', 1, 'months');
    expect(leap.valid).toBe(true);
    if (leap.valid) {
      expect(leap.resultISO).toBe('2024-02-29');
      expect(leap.clamped).toBe(true);
    }
  });

  it('handles Feb 29 + 1 year clamping', () => {
    const res = addOrSubtractDate('2024-02-29', 'add', 1, 'years');
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.resultISO).toBe('2025-02-28');
      expect(res.clamped).toBe(true);
    }
  });

  it('subtracts days across year boundaries', () => {
    const res = addOrSubtractDate('2026-01-03', 'subtract', 5, 'days');
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.resultISO).toBe('2025-12-29');
      expect(res.daysDelta).toBe(-5);
    }
  });
});

describe('Age Calculator', () => {
  it('calculates exact age and next birthday', () => {
    const res = calculateAge('2000-06-15', '2026-12-13');
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.years).toBe(26);
      expect(res.months).toBe(5);
      expect(res.days).toBe(28);
      expect(res.birthWeekday).toBe('Thursday');
      expect(res.nextBirthdayISO).toBe('2027-06-15');
    }
  });

  it('handles February 29 birthdays in non-leap and leap years', () => {
    const res = calculateAge('2000-02-29', '2026-02-28');
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.isBornOnLeapDay).toBe(true);
      expect(res.years).toBe(26);
      expect(res.months).toBe(0);
      expect(res.days).toBe(0);
      expect(res.isBirthdayToday).toBe(true);
      expect(res.nextLeapBirthdayISO).toBe('2028-02-29');
    }
  });

  it('rejects future birth dates', () => {
    const res = calculateAge('2030-01-01', '2026-12-13');
    expect(res.valid).toBe(false);
  });
});

describe('Business Days Calculator', () => {
  it('excludes weekends and custom holidays without double-counting weekend holidays', () => {
    // 2026-12-14 (Mon) to 2026-12-20 (Sun) => 7 calendar days, 5 Mon-Fri
    const res = calculateBusinessDays(
      '2026-12-14',
      '2026-12-20',
      true,
      [false, true, true, true, true, true, false],
      [
        { id: '1', date: '2026-12-16', name: 'Midweek Holiday' }, // Wed -> excluded
        { id: '2', date: '2026-12-19', name: 'Saturday Holiday' }, // Sat -> ignored (already weekend)
      ]
    );
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.totalCalendarDays).toBe(7);
      expect(res.workingDays).toBe(4);
      expect(res.weekendDaysExcluded).toBe(2);
      expect(res.holidayDaysExcluded).toBe(1);
      expect(res.holidaysIgnoredOnNonWorkingDays).toBe(1);
    }
  });

  it('supports custom working weekdays (e.g., Sun-Thu)', () => {
    // Sun-Thu working week
    const sunThu = [true, true, true, true, true, false, false];
    const res = calculateBusinessDays('2026-12-13', '2026-12-19', true, sunThu, []);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.totalCalendarDays).toBe(7);
      expect(res.workingDays).toBe(5);
      expect(res.weekendDaysExcluded).toBe(2);
    }
  });
});

describe('Date Information & Countdown', () => {
  it('computes accurate ISO week number, day of year, and quarter', () => {
    // 2024-12-30 is Monday of ISO Week 1 of 2025
    const info = getDateInfo('2024-12-30');
    expect(info.valid).toBe(true);
    if (info.valid) {
      expect(info.weekday).toBe('Monday');
      expect(info.isoWeekNumber).toBe(1);
      expect(info.isoWeekYear).toBe(2025);
      expect(info.dayOfYear).toBe(365);
      expect(info.remainingDaysInYear).toBe(1);
      expect(info.isLeapYear).toBe(true);
      expect(info.quarter).toBe(4);
    }
  });

  it('calculates countdown breakdown accurately', () => {
    const now = new Date(2026, 11, 13, 12, 0, 0, 0); // Dec 13, 2026 12:00:00
    const cd = calculateCountdown('2026-12-15', '14:30', now);
    expect(cd.valid).toBe(true);
    expect(cd.isPast).toBe(false);
    expect(cd.days).toBe(2);
    expect(cd.hours).toBe(2);
    expect(cd.minutes).toBe(30);
    expect(cd.seconds).toBe(0);
  });
});

describe('Business-Day Offsets, Holidays & NL Parser', () => {
  it('adds and subtracts business days skipping weekends and holidays', () => {
    // 2026-12-11 (Fri) + 2 business days with Mon 2026-12-14 as holiday => Wed 2026-12-16
    const res = addBusinessDays(
      '2026-12-11',
      'add',
      2,
      [false, true, true, true, true, true, false],
      [{ id: 'h1', date: '2026-12-14', name: 'Holiday' }]
    );
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.resultISO).toBe('2026-12-16');
      expect(res.skippedWeekends).toBe(2);
      expect(res.skippedHolidays).toBe(1);
    }
  });

  it('generates offline regional holidays accurately', () => {
    const us2026 = getRegionalHolidays('us', 2026);
    expect(us2026.some((h) => h.date === '2026-07-03' && h.name === 'Independence Day')).toBe(true); // Jul 4 2026 is Sat -> observed Fri Jul 3
    expect(us2026.some((h) => h.date === '2026-11-26' && h.name === 'Thanksgiving Day')).toBe(true);

    const in2026 = getRegionalHolidays('in', 2026);
    expect(in2026.some((h) => h.date === '2026-01-26' && h.name === 'Republic Day')).toBe(true);
  });

  it('parses natural language queries deterministically', () => {
    const q1 = parseNaturalDateQuery('45 days from today', '2026-12-13');
    expect(q1.matched).toBe(true);
    if (q1.matched) {
      expect(q1.targetTab).toBe('add-subtract');
      expect(q1.payload.amount).toBe(45);
    }

    const q2 = parseNaturalDateQuery('10 business days from 2026-12-14', '2026-12-13');
    expect(q2.matched).toBe(true);
    if (q2.matched) {
      expect(q2.targetTab).toBe('add-subtract');
      expect(q2.payload.unit).toBe('business-days');
    }

    const q3 = parseNaturalDateQuery('days until 2027-01-01', '2026-12-13');
    expect(q3.matched).toBe(true);
    if (q3.matched) {
      expect(q3.targetTab).toBe('difference');
      expect(q3.headline).toContain('19 days');
    }

    const q4 = parseNaturalDateQuery('age for 1995-06-15', '2026-12-13');
    expect(q4.matched).toBe(true);
    if (q4.matched) {
      expect(q4.targetTab).toBe('age');
    }
  });

  it('computes fiscal year and quarter across regional systems', () => {
    const inUk = getFiscalInfo('2026-12-13', 'apr-mar');
    expect(inUk).not.toBeNull();
    expect(inUk?.fiscalYearLabel).toBe('FY 2026–27');
    expect(inUk?.fiscalQuarter).toBe(3);

    const us = getFiscalInfo('2026-10-15', 'oct-sep');
    expect(us?.fiscalYearLabel).toBe('FY 2026–27');
    expect(us?.fiscalQuarter).toBe(1);
  });

  it('finds leave bridge opportunities around holidays', () => {
    // 2026-12-25 is Friday; 2026-11-26 is Thursday (Thanksgiving) -> taking Fri Nov 27 gives 4-day break (Thu-Sun)
    const bridges = findBridgeOpportunities([
      { id: 't1', date: '2026-11-26', name: 'Thanksgiving Day' },
    ]);
    expect(bridges.length).toBeGreaterThan(0);
    expect(bridges[0].leaveDaysNeeded).toBe(1);
    expect(bridges[0].totalBreakDays).toBe(4);
    expect(bridges[0].leaveDates).toContain('2026-11-27');
  });

  it('generates valid ICS calendar content', () => {
    const ics = generateICSContent('Product Launch', '2026-12-20', '10:30');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20261220T103000');
    expect(ics).toContain('SUMMARY:Product Launch');
    expect(ics).toContain('END:VCALENDAR');
  });

  it('calculates multi-milestone timeline segments and totals', () => {
    const tl = calculateTimeline([
      { id: '1', label: 'Start', date: '2026-12-14' }, // Mon
      { id: '2', label: 'Mid', date: '2026-12-18' },   // Fri (4d, 4 workdays)
      { id: '3', label: 'End', date: '2026-12-21' },   // Mon (3d, 1 workday)
    ]);
    expect(tl.valid).toBe(true);
    expect(tl.segments.length).toBe(2);
    expect(tl.totalCalendarDays).toBe(7);
    expect(tl.totalWorkingDays).toBe(5);
    expect(tl.segments[0].calendarDays).toBe(4);
    expect(tl.segments[1].workingDays).toBe(1);
  });
});
