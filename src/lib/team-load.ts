import type { Project, ProjectTask } from "@/data/projects";
import { members, type Member } from "@/data/team";
import { dueState } from "./project-progress";

/* How much work everybody has. Every number on Team Pulse is counted here. */

/** This many open tasks, or more, is too much for one person. */
export const OVERLOADED_FROM = 5;
/** With this many open tasks, or fewer, somebody has room for more. */
export const AVAILABLE_UP_TO = 1;

export type LoadState = "Overloaded" | "Balanced" | "Available";

export interface MemberLoad {
  member: Member;
  /** The earliest due date first. */
  open: ProjectTask[];
  overdue: number;
  state: LoadState;
}

export function loadState(openTasks: number): LoadState {
  if (openTasks >= OVERLOADED_FROM) return "Overloaded";
  return openTasks <= AVAILABLE_UP_TO ? "Available" : "Balanced";
}

export function openTasks({ tasks }: Project) {
  return tasks.filter(({ status }) => status !== "Done");
}

/** Open tasks with nobody assigned. */
export function orphanedTasks(project: Project) {
  return openTasks(project).filter(({ assigneeId }) => assigneeId === null);
}

export function openCountOf(project: Project, memberId: string) {
  return openTasks(project).filter(({ assigneeId }) => assigneeId === memberId)
    .length;
}

/** Everybody in the team. Who has the most open tasks comes first. */
export function teamLoad(project: Project, today: string): MemberLoad[] {
  const tasks = openTasks(project);
  return members
    .map((member) => {
      const open = tasks
        .filter(({ assigneeId }) => assigneeId === member.id)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
      return {
        member,
        open,
        overdue: open.filter((task) => dueState(task, today) === "overdue")
          .length,
        state: loadState(open.length),
      };
    })
    .sort((a, b) => b.open.length - a.open.length || b.overdue - a.overdue);
}

export const inState = (load: MemberLoad[], state: LoadState) =>
  load.filter((item) => item.state === state);
