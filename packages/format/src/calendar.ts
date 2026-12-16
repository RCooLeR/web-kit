// Calendar dates as YYYY-MM-DD strings: a business date (a due date, a reading's day) that means
// the same day everywhere. They are moved around in UTC arithmetic and formatted in UTC, never
// through a local time zone, so no date shifts by a day on a machine east or west of the server.

function parts(date: string): [year: number, month: number, day: number] {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return [year, month, day];
}

function utcDate(year: number, month: number, day: number): Date {
  const value = new Date(0);
  value.setUTCFullYear(year, month - 1, day);
  return value;
}

function utc(date: string): Date {
  return utcDate(...parts(date));
}

/** The YYYY-MM-DD date `days` after (or before) `date`. Throws outside years 0000–9999. */
export function addDays(date: string, days: number): string {
  const [year, month, day] = parts(date);
  const value = utcDate(year, month, day + days);
  const movedYear = value.getUTCFullYear();
  if (movedYear < 0 || movedYear > 9999) throw new RangeError("Calendar date is out of range");
  return value.toISOString().slice(0, 10);
}

/** Every date from `from` to `to`, both included; empty when `to` is before `from`. */
export function dateRange(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    dates.push(date);
    if (date === to) break;
  }
  return dates;
}

/** Weekday of a YYYY-MM-DD date with Monday as 0. */
export function weekdayIndex(date: string): number {
  return (utc(date).getUTCDay() + 6) % 7;
}

/** "22.11" or "11/22" by locale, for chart axes where the year is obvious. */
export function formatShortDate(date: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "numeric",
    timeZone: "UTC",
  }).format(utc(date));
}

/**
 * A calendar date in the locale's usual form: "01.06.2026" in `uk`, "6/1/2026" in `en`. Accepts a
 * date with a time part after it (an ISO timestamp from an API) and uses only the date. Text that
 * is not a real calendar date, such as "2026-02-31", is returned unchanged rather than silently
 * rolled over to another day.
 */
export function formatCalendarDate(date: string, locale: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T|\s)/.exec(date);
  if (!match) return date;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const value = utcDate(year, month, day);
  const isReal =
    value.getUTCFullYear() === year &&
    value.getUTCMonth() === month - 1 &&
    value.getUTCDate() === day;
  return isReal ? new Intl.DateTimeFormat(locale, { timeZone: "UTC" }).format(value) : date;
}
