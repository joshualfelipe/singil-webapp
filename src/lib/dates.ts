export const APP_TIMEZONE = import.meta.env.VITE_APP_TIMEZONE ?? "Asia/Manila";

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;

/** Today's calendar date in the app time zone, as YYYY-MM-DD (never the browser's date). */
export function todayInAppZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Formats a plain date (YYYY-MM-DD) such as an expense date, e.g. "Dec 16, 2026". */
export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** Formats a UTC timestamp in the app time zone, e.g. "Dec 16, 2026, 4:30 PM". */
export function formatTimestamp(isoTimestamp: string): string {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: APP_TIMEZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoTimestamp));
}

/** Relative time such as "2 minutes ago" for a UTC timestamp. */
export function timeAgo(isoTimestamp: string, now: Date = new Date()): string {
  const minutes = Math.round((new Date(isoTimestamp).getTime() - now.getTime()) / MS_PER_MINUTE);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (Math.abs(minutes) < 1) return "just now";
  if (Math.abs(minutes) < MINUTES_PER_HOUR) return formatter.format(minutes, "minute");
  if (Math.abs(minutes) < MINUTES_PER_DAY) {
    return formatter.format(Math.round(minutes / MINUTES_PER_HOUR), "hour");
  }
  return formatter.format(Math.round(minutes / MINUTES_PER_DAY), "day");
}
