import type { Project, ProjectTask } from "@/data/projects";
import { findMember, members, type Role } from "@/data/team";
import { changeTask } from "./task-changes";
import { openTasks, orphanedTasks } from "./team-load";

/* The checks behind Diagnose Unroutable and Audit Mismatched. */

export const hasRole = (role: Role) =>
  members.some((member) => member.role === role);

/** Nobody has the task, and nobody in the team has the role it needs. */
export function unroutableTasks(project: Project) {
  return orphanedTasks(project).filter(({ role }) => role && !hasRole(role));
}

/* A match counts as kept when the user chose that person: with Keep, by
   accepting a suggestion, or by hand. It is saved with the project and holds
   for one person only, so somebody else on the task is looked at again. */

export function isKept(project: Project, { id, assigneeId }: ProjectTask) {
  return assigneeId !== null && project.keptMatches?.[id] === assigneeId;
}

/** Undefined takes the task out again. */
function withKept(project: Project, taskId: string, memberId?: string): Project {
  const others = Object.entries(project.keptMatches ?? {}).filter(
    ([id]) => id !== taskId,
  );
  const all = memberId ? [...others, [taskId, memberId]] : others;
  return {
    ...project,
    keptMatches: all.length > 0 ? Object.fromEntries(all) : undefined,
  };
}

/** Gives a task to the person the user chose, whatever their role is. */
export function chooseMember(
  project: Project,
  task: ProjectTask,
  memberId: string | null,
): Project {
  const member = findMember(memberId);
  const isMismatch =
    member !== undefined && task.role !== null && member.role !== task.role;
  return withKept(
    changeTask(project, task.id, { assigneeId: memberId }),
    task.id,
    isMismatch ? member.id : undefined,
  );
}

/** Who had a task, and who was kept on it, at one moment. */
export interface Before {
  taskId: string;
  fromId: string | null;
  keptId?: string;
}

export function remember(project: Project, task: ProjectTask): Before {
  return {
    taskId: task.id,
    fromId: task.assigneeId,
    keptId: project.keptMatches?.[task.id],
  };
}

/** Undoes any choice about a task. */
export function restore(project: Project, { taskId, fromId, keptId }: Before) {
  return withKept(
    changeTask(project, taskId, { assigneeId: fromId }),
    taskId,
    keptId,
  );
}

/** The audit asks about these tasks again. */
export function forgetKept(project: Project, taskIds: string[]) {
  return taskIds.reduce((changed, id) => withKept(changed, id), project);
}

/** Open tasks with somebody who has a different role than the task needs. */
export function mismatchedTasks(project: Project) {
  const all = openTasks(project).filter(({ role, assigneeId }) => {
    const member = findMember(assigneeId);
    return role !== null && member !== undefined && member.role !== role;
  });
  return {
    open: all.filter((task) => !isKept(project, task)),
    kept: all.filter((task) => isKept(project, task)),
  };
}
