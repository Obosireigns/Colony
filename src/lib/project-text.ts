import type { ProjectNotes } from "@/data/projects";
import { dayOf, formatRange } from "./work-dates";

/* Small pieces of text that Napkin and the project page both show. */

export function formatBudget({ amount, currency }: NonNullable<ProjectNotes["budget"]>) {
  return `${currency} ${amount.toLocaleString("en-US")}`;
}

const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

/** "Today, 10:42 AM" or "Dec 26, 10:42 AM", in the visitor's own time zone. */
export function formatMoment(moment: string, today: string) {
  const day = dayOf(moment);
  return `${day === today ? "Today" : formatRange(day, day)}, ${timeFormat.format(new Date(moment))}`;
}

/** "Just now", "35 mins ago" or "2 hours ago". Before today it is a date. */
export function formatAgo(moment: string, today: string, now: number) {
  const minutes = Math.floor((now - Date.parse(moment)) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes === 1 ? "1 min ago" : `${minutes} mins ago`;
  if (dayOf(moment) !== today) return formatMoment(moment, today);
  const hours = Math.floor(minutes / 60);
  return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
}

/** "1 task", "4 tasks" */
export function countTasks(count: number) {
  return count === 1 ? "1 task" : `${count} tasks`;
}
