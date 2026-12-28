/* Dates as plain "yyyy-mm-dd" text, with no time and no time zone, so a task
   never slips to the day before. Inside, a day is a number: days since 1970. */

const DAY = 24 * 60 * 60 * 1000;

const toNumber = (date: string) =>
  new Date(`${date}T00:00:00Z`).getTime() / DAY;
const fromNumber = (day: number) =>
  new Date(day * DAY).toISOString().slice(0, 10);

/** 0 is Monday, 6 is Sunday. Day 0 was a Thursday. */
const weekday = (day: number) => (((day + 3) % 7) + 7) % 7;

/** "yyyy-mm-dd" for a moment in the visitor's own time zone. */
export function toDateValue(date: Date) {
  const pad = (value: number, length = 2) =>
    String(value).padStart(length, "0");
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The visitor's day of a moment such as "2026-12-26T10:42:00.000Z". */
export const dayOf = (moment: string) => toDateValue(new Date(moment));

export function addDays(date: string, days: number) {
  return fromNumber(toNumber(date) + days);
}

/** Negative when the second date is the earlier one. */
export function daysBetween(from: string, to: string) {
  return toNumber(to) - toNumber(from);
}

/** A month is "yyyy-mm". */
export const monthOf = (date: string) => date.slice(0, 7);

export function addMonths(month: string, months: number) {
  const [year, number] = month.split("-").map(Number);
  return monthOf(new Date(Date.UTC(year, number - 1 + months)).toISOString());
}

/** The weeks of a month, Monday first. Days of other months are null. */
export function monthWeeks(month: string) {
  const first = toNumber(`${month}-01`);
  const end = toNumber(`${addMonths(month, 1)}-01`);
  const weeks: (string | null)[][] = [];
  for (let monday = first - weekday(first); monday < end; monday += 7) {
    weeks.push(
      Array.from({ length: 7 }, (_, index) => {
        const day = monday + index;
        return day >= first && day < end ? fromNumber(day) : null;
      }),
    );
  }
  return weeks;
}

/** Whole weeks, Monday first, from the week that a date is in. */
export function weeksFrom(date: string, count: number) {
  const day = toNumber(date);
  const monday = day - weekday(day);
  return Array.from({ length: count }, (_, week) =>
    Array.from({ length: 7 }, (_, index) =>
      fromNumber(monday + week * 7 + index),
    ),
  );
}

/**
 * The Mondays to Fridays between two dates, both included. A window with only
 * a weekend in it counts every day, so there is always at least one.
 */
export function workingDays(startDate: string, endDate: string) {
  const start = toNumber(startDate);
  const end = toNumber(endDate);
  const first = weekday(start) > 4 ? start + 7 - weekday(start) : start;
  const last = weekday(end) > 4 ? end - (weekday(end) - 4) : end;

  if (first > last) {
    return {
      isWeekend: true,
      count: end - start + 1,
      at: (index: number) => fromNumber(start + index),
    };
  }

  const monday = first - weekday(first);
  const weeks = Math.floor((last - monday) / 7);
  return {
    /** The window has no other days. */
    isWeekend: false,
    count: weeks * 5 + weekday(last) - weekday(first) + 1,
    /** The date of a working day, counted from 0. */
    at(index: number) {
      const fromMonday = weekday(first) + index;
      return fromNumber(
        monday + Math.floor(fromMonday / 5) * 7 + (fromMonday % 5),
      );
    },
  };
}

const shortFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const longFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const dayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "Jan 4, 2027" */
export function formatDate(date: string) {
  return formatRange(date, date, { withYear: true });
}

/** "Monday, Jan 4" */
export function formatDay(date: string) {
  return dayFormat.format(new Date(`${date}T00:00:00Z`));
}

const weekdayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  timeZone: "UTC",
});

/** "yesterday", "today", "tomorrow", "Friday" in the next six days, or "Jan 4". */
export function formatNear(date: string, today: string) {
  const days = daysBetween(today, date);
  if (days === -1) return "yesterday";
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days > 1 && days < 7) {
    return weekdayFormat.format(new Date(`${date}T00:00:00Z`));
  }
  return formatRange(date, date);
}

/** "January 2027" */
export function formatMonth(month: string) {
  return monthFormat.format(new Date(`${month}-01T00:00:00Z`));
}

/** "Jan 4 – Jan 8", or "Jan 4" for a single day. */
export function formatRange(
  startDate: string,
  endDate: string,
  { withYear = false } = {},
) {
  const format = withYear ? longFormat : shortFormat;
  const [start, end] = [startDate, endDate].map((date) =>
    format.format(new Date(`${date}T00:00:00Z`)),
  );
  return start === end ? start : `${start} – ${end}`;
}
