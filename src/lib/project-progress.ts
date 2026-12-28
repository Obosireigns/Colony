import type { Project, ProjectTask } from "@/data/projects";
import { daysBetween } from "./work-dates";

/* Every number on the project page is counted here, from the tasks. */

/** "soon" starts this many days before the due date. */
const SOON = 3;

export type DueState = "done" | "overdue" | "soon" | "later";

export function dueState(task: ProjectTask, today: string): DueState {
  if (task.status === "Done") return "done";
  const daysLeft = daysBetween(today, task.dueDate);
  if (daysLeft < 0) return "overdue";
  return daysLeft <= SOON ? "soon" : "later";
}

/** How many are done, and the share as a whole percentage. */
export function progressOf(items: { isDone: boolean }[]) {
  const done = items.filter(({ isDone }) => isDone).length;
  return {
    done,
    total: items.length,
    percent: items.length === 0 ? 0 : Math.round((done / items.length) * 100),
  };
}

export function taskProgress(tasks: ProjectTask[]) {
  return progressOf(tasks.map(({ status }) => ({ isDone: status === "Done" })));
}

export function projectStats({ tasks }: Project, today: string) {
  return {
    ...taskProgress(tasks),
    overdue: tasks.filter((task) => dueState(task, today) === "overdue").length,
    unassigned: tasks.filter(({ assigneeId }) => assigneeId === null).length,
  };
}

/**
 * The phases with work to do now. Before the project starts, that is its first
 * phase. When everything is done there are none.
 */
export function currentPhases({ phases, tasks }: Project, today: string) {
  const unfinished = phases.filter(({ id }) =>
    tasks.some((task) => task.phaseId === id && task.status !== "Done"),
  );
  const started = unfinished.filter(({ startDate }) => startDate <= today);
  return started.length > 0 ? started : unfinished.slice(0, 1);
}

export type ProjectStatus = "Not started" | "In progress" | "Completed";

export function projectStatus({ tasks }: Project): ProjectStatus {
  if (tasks.every(({ status }) => status === "To do")) return "Not started";
  return tasks.every(({ status }) => status === "Done")
    ? "Completed"
    : "In progress";
}
