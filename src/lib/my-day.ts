import { priorities } from "@/data/dashboard";
import type { Project, ProjectTask } from "@/data/projects";
import { currentUserId } from "@/data/team";
import { dayOf, formatNear } from "./work-dates";

/* Everything My Dashboard says about the user's own tasks. The numbers and the
   sentences come from the same counts, so they always agree. */

/** How many tasks Today's Focus shows. */
const MOST = 5;

export interface MyDay {
  total: number;
  done: number;
  /** In progress or in review. */
  inProgress: number;
  /** The most urgent first, like every list here. */
  open: ProjectTask[];
  overdue: number;
  dueToday: number;
  /** The first open tasks and what was finished today, together at most five. */
  focus: ProjectTask[];
  /** The list has more than it can show. Ticking a task never changes this. */
  isLong: boolean;
}

/** The earliest due date first, and on the same day the highest priority. */
export function byUrgency(a: ProjectTask, b: ProjectTask) {
  if (a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1;
  return priorities.indexOf(a.priority) - priorities.indexOf(b.priority);
}

export function myDay({ tasks }: Project, today: string): MyDay {
  const mine = tasks
    .filter(({ assigneeId }) => assigneeId === currentUserId)
    .sort(byUrgency);
  const open = mine.filter(({ status }) => status !== "Done");
  const candidates = mine.filter(
    (task) => task.status !== "Done" || isFinishedToday(task, today),
  );
  return {
    total: mine.length,
    done: mine.length - open.length,
    inProgress: open.filter(({ status }) => status !== "To do").length,
    open,
    overdue: open.filter(({ dueDate }) => dueDate < today).length,
    dueToday: open.filter(({ dueDate }) => dueDate === today).length,
    focus: chooseFocus(candidates),
    isLong: candidates.length > MOST,
  };
}

const isFinishedToday = ({ finished }: ProjectTask, today: string) =>
  finished !== undefined && dayOf(finished.at) === today;

/**
 * A ticked task keeps its place and the list keeps its length, so nothing
 * jumps. Only when every task in it is ticked, the one that was ticked first
 * makes room for the next open task.
 */
function chooseFocus(candidates: ProjectTask[]) {
  const first = candidates.slice(0, MOST);
  if (candidates.length <= MOST || first.some(({ finished }) => !finished)) {
    return first;
  }
  const next = candidates.find(({ finished }) => !finished);
  const latest = candidates
    .filter(({ finished }) => finished)
    .sort((a, b) => (a.finished!.at < b.finished!.at ? 1 : -1))
    .slice(0, next ? MOST - 1 : MOST);
  return candidates.filter((task) => task === next || latest.includes(task));
}

/** "it is", "both are", "all are", "1 is" or "2 are" */
function theyAre(count: number, total: number) {
  if (total === 1) return "it is";
  if (count === total) return total === 2 ? "both are" : "all are";
  return count === 1 ? "1 is" : `${count} are`;
}

/** The line under the greeting. The part about late tasks stands out. */
export function pendingText({ total, open, overdue, dueToday }: MyDay): {
  start: string;
  late?: string;
  end?: string;
} {
  const count = open.length;
  if (total === 0) return { start: "You have no tasks yet." };
  if (count === 0) return { start: "You have no open tasks." };

  const start = `You have ${count} open ${count === 1 ? "task" : "tasks"}`;
  if (overdue > 0 && dueToday > 0) {
    return {
      start: `${start}: `,
      late: `${overdue} overdue`,
      end: `, ${dueToday} due today.`,
    };
  }
  if (overdue > 0) {
    return { start: `${start} and `, late: `${theyAre(overdue, count)} overdue.` };
  }
  if (dueToday > 0) {
    return { start: `${start} and ${theyAre(dueToday, count)} due today.` };
  }
  return {
    start: `${start}. ${count === 1 ? "It isn’t" : "None are"} due today.`,
  };
}

const words = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

/**
 * What the banner says, and the task it names: the most urgent one that can be
 * worked on. A blocked task is only named when all of them are blocked.
 */
export function bannerText(
  { total, open, overdue, dueToday }: MyDay,
  { name, startDate }: Project,
  today: string,
): { title: string; text: string; task?: ProjectTask } {
  const task = open.find(({ blocker }) => !blocker) ?? open.at(0);
  if (!task) {
    return {
      title: "Nothing on your plate right now.",
      text:
        total === 0
          ? `None of the tasks in ${name} are yours yet.`
          : `${total === 1 ? "Your task" : "All your tasks"} in ${name} ${total === 1 ? "is" : "are"} done.`,
    };
  }

  const urgent = overdue + dueToday;
  const title =
    urgent === 0
      ? "Nothing is due today."
      : urgent === 1
        ? "One thing needs you today."
        : `${words[urgent] ?? urgent} things need you today.`;

  const quoted = `“${task.title}”`;
  const isLate = task.dueDate < today;
  const when = isLate
    ? "is overdue"
    : `is due ${formatNear(task.dueDate, today)}`;

  if (task.blocker) {
    return {
      title,
      task,
      text:
        open.length === 1
          ? `${quoted} ${when}, but it is blocked.`
          : `All your open tasks are blocked. The first, ${quoted}, ${when}.`,
    };
  }
  if (urgent > 0) {
    if (task.dueDate <= today) {
      return {
        title,
        task,
        text:
          urgent === 1
            ? `${quoted} ${when}.`
            : `Start with ${quoted}, which ${when}.`,
      };
    }
    /* What is urgent can't be worked on, so this is the first that can. */
    const they =
      urgent === 1 ? "It is" : urgent === 2 ? "Both are" : "All of them are";
    return {
      title,
      task,
      text: `${they} blocked, so start with ${quoted}, due ${formatNear(task.dueDate, today)}.`,
    };
  }

  const next = `${quoted}, due ${formatNear(task.dueDate, today)}.`;
  return {
    title,
    task,
    text:
      startDate > today
        ? `${name} starts ${formatNear(startDate, today)}. First up is ${next}`
        : `Next up is ${next}`,
  };
}
