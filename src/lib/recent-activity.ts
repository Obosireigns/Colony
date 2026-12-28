import type { Project } from "@/data/projects";
import { byUrgency } from "./my-day";
import { formatAgo } from "./project-text";
import { dayOf, formatNear } from "./work-dates";

/** How many lines the feed shows. */
const MOST = 5;
/** Blockers never take more than this from other news. */
const MOST_BLOCKERS = 2;

export interface Activity {
  id: string;
  kind: "done" | "comment" | "blocked";
  /** Null when the task belongs to nobody. */
  memberId: string | null;
  taskId: string;
  taskTitle: string;
  /** The line under it: when it happened, or why the task is blocked. */
  detail: string;
  /** How the task is now. */
  comments: number;
  isBlocked: boolean;
  isDone: boolean;
}

/**
 * What happened in the project, the latest first. What was done on this site has
 * a time, and so do the last few things in the sample. For older work only the
 * due date is known, so that is what the line says. A blocker counts as news for as long as it is
 * there, the ones of the most urgent tasks first. Each task is in it once, with
 * its latest news.
 */
export function recentActivity(
  { tasks }: Project,
  today: string,
  now: number,
): Activity[] {
  const events = tasks.toSorted(byUrgency).flatMap((task) => {
    const about = {
      taskId: task.id,
      taskTitle: task.title,
      comments: task.comments?.length ?? 0,
      isBlocked: task.blocker !== undefined,
      isDone: task.status === "Done",
    };
    const found: (Activity & { day: string; moment?: string })[] = (
      task.comments ?? []
    ).map(({ memberId, postedAt }, index) => ({
      ...about,
      id: `${task.id}-comment-${index}`,
      kind: "comment",
      memberId,
      detail: formatAgo(postedAt, today, now),
      day: dayOf(postedAt),
      moment: postedAt,
    }));

    if (task.status === "Done") {
      const moment = task.finished?.at;
      found.push({
        ...about,
        id: `${task.id}-done`,
        kind: "done",
        /* Whoever ticked it, also when somebody else has the task now. */
        memberId: task.finished?.memberId ?? task.assigneeId,
        detail: moment
          ? formatAgo(moment, today, now)
          : `Due ${formatNear(task.dueDate, today)}`,
        day: moment ? dayOf(moment) : task.dueDate,
        moment,
      });
    }
    if (task.blocker) {
      found.push({
        ...about,
        id: `${task.id}-blocked`,
        kind: "blocked",
        memberId: task.blocker.memberId,
        detail: task.blocker.reason,
        day: today,
      });
    }
    return found;
  });

  /* Both kinds of date sort correctly as text. */
  const order = ({ day, moment = "" }: (typeof events)[number]) => day + moment;
  const seen = new Set<string>();
  const latest = events
    .sort((a, b) => (order(a) === order(b) ? 0 : order(a) < order(b) ? 1 : -1))
    .filter(({ taskId }) => !seen.has(taskId) && seen.add(taskId));

  const newsCount = latest.filter(({ kind }) => kind !== "blocked").length;
  let room = Math.max(MOST_BLOCKERS, MOST - newsCount);
  return latest
    .filter(({ kind }) => kind !== "blocked" || room-- > 0)
    .slice(0, MOST);
}
