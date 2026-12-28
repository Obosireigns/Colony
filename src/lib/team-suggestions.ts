import { closeRoles } from "@/data/close-roles";
import { priorities } from "@/data/dashboard";
import type { Project, ProjectTask } from "@/data/projects";
import { findMember, members, type Member, type Role } from "@/data/team";
import {
  hasRole,
  isKept,
  mismatchedTasks,
  unroutableTasks,
} from "./team-checks";
import {
  openCountOf,
  openTasks,
  orphanedTasks,
  OVERLOADED_FROM,
} from "./team-load";
import { countOpen, quote, withArticle } from "./team-text";

/* The rules behind Suggest Reassignment:
   1. A mismatched task goes to somebody with its role, also when it has been
      started. Without such a person it stays where it is.
   2. An orphaned task goes to somebody with its role. When they have no room,
      or nobody has the role, it goes to somebody with a close role.
   3. Who is overloaded gives away just enough tasks to be balanced again, and
      only tasks that haven't been started.
   4. Nobody gets so much that they become overloaded. */

export interface Suggestion {
  taskId: string;
  /** Null for an orphaned task. */
  fromId: string | null;
  toId: string;
}

export interface Suggestions {
  list: Suggestion[];
  leftOver: LeftOver[];
}

/** What the rules could not solve, in words. */
export interface LeftOver {
  /** Who stays overloaded. Null when it is about an orphaned task. */
  memberId: string | null;
  text: string;
  /** Once the suggestions for this person are accepted. */
  textAfter: string;
}

type Loads = Map<string, number>;

/** Everybody who can take one more task, the least busy first. */
function findRoom(loads: Loads) {
  const loadOf = ({ id }: Member) => loads.get(id) ?? 0;
  return members
    .filter((member) => loadOf(member) + 1 < OVERLOADED_FROM)
    .sort((a, b) => loadOf(a) - loadOf(b));
}

/** Who should get a task with this role, if anybody has room. */
function findReceiver(role: Role | null, loads: Loads, notId?: string | null) {
  const withRoom = findRoom(loads).filter(({ id }) => id !== notId);
  if (role === null) return withRoom.at(0);
  return [role, ...closeRoles[role]]
    .map((wanted) => withRoom.find((member) => member.role === wanted))
    .find((member) => member !== undefined);
}

/** The easiest task to hand over, and who gets it. */
function findHandOver(tasks: ProjectTask[], fromId: string, loads: Loads) {
  return tasks
    .flatMap((task) => {
      const receiver = findReceiver(task.role, loads, fromId);
      if (!receiver) return [];
      const isFit = task.role === null || receiver.role === task.role;
      return [{ task, receiver, isFit }];
    })
    .sort(
      (a, b) =>
        Number(b.isFit) - Number(a.isFit) ||
        /* The least urgent first: the lowest priority, then the latest start. */
        priorities.indexOf(b.task.priority) -
          priorities.indexOf(a.task.priority) ||
        b.task.startDate.localeCompare(a.task.startDate),
    )
    .at(0);
}

export function suggestReassignments(project: Project): Suggestions {
  /* Counts along as if every suggestion were accepted. */
  const loads: Loads = new Map(
    members.map(({ id }) => [id, openCountOf(project, id)]),
  );
  const add = (id: string, count: number) =>
    loads.set(id, (loads.get(id) ?? 0) + count);
  const list: Suggestion[] = [];
  const leftOver: LeftOver[] = [];

  for (const { id, role, assigneeId } of mismatchedTasks(project).open) {
    const receiver = findRoom(loads).find((member) => member.role === role);
    if (!receiver || !assigneeId) continue;
    add(assigneeId, -1);
    add(receiver.id, 1);
    list.push({ taskId: id, fromId: assigneeId, toId: receiver.id });
  }

  for (const task of orphanedTasks(project)) {
    const receiver = findReceiver(task.role, loads);
    if (receiver) {
      add(receiver.id, 1);
      list.push({ taskId: task.id, fromId: null, toId: receiver.id });
    } else {
      const text = `${quote(task.title)} stays unassigned: ${
        task.role ? "nobody with a fitting role has room" : "nobody has room for it"
      }.`;
      leftOver.push({ memberId: null, text, textAfter: text });
    }
  }

  const overloaded = members
    .filter(({ id }) => (loads.get(id) ?? 0) >= OVERLOADED_FROM)
    .sort((a, b) => (loads.get(b.id) ?? 0) - (loads.get(a.id) ?? 0));
  for (const { id, name } of overloaded) {
    let toGive = openTasks(project).filter(
      (task) =>
        task.assigneeId === id &&
        task.status === "To do" &&
        !list.some(({ taskId }) => taskId === task.id),
    );
    while ((loads.get(id) ?? 0) >= OVERLOADED_FROM) {
      const next = findHandOver(toGive, id, loads);
      if (!next) break;
      add(id, -1);
      add(next.receiver.id, 1);
      toGive = toGive.filter((task) => task !== next.task);
      list.push({ taskId: next.task.id, fromId: id, toId: next.receiver.id });
    }
    const left = loads.get(id) ?? 0;
    if (left >= OVERLOADED_FROM) {
      const gives = list.some(({ fromId }) => fromId === id);
      let why = "nobody else with a fitting role has room";
      if (toGive.length === 0) {
        why = `${gives ? "the others" : "all of them"} have already been started`;
      }
      leftOver.push({
        memberId: id,
        text: `${name} ${gives ? "would still have" : "keeps"} ${countOpen(left)}: ${why}.`,
        textAfter: `${name} ${gives ? "still has" : "keeps"} ${countOpen(left)}: ${why}.`,
      });
    }
  }

  return { list, leftOver };
}

/**
 * The orphaned tasks that are not unroutable: somebody has the role, or none is
 * needed. That doesn't mean that anybody has room.
 */
export function routableOrphans(project: Project) {
  const unroutable = unroutableTasks(project);
  const tasks = orphanedTasks(project).filter(
    (task) => !unroutable.includes(task),
  );
  const { list } = suggestReassignments(project);
  const withRoom = tasks.filter(({ id }) =>
    list.some(({ taskId }) => taskId === id),
  ).length;
  return { total: tasks.length, withRoom, withoutRoom: tasks.length - withRoom };
}

/** What is not ideal about a suggestion. Undefined when the role is right. */
export function warningFor({ role }: ProjectTask, { toId }: Suggestion) {
  if (role === null || findMember(toId)?.role === role) return undefined;
  return hasRole(role)
    ? `Not a full match: it needs ${withArticle(role)}.`
    : `Not a full match: nobody in the team is ${withArticle(role)}.`;
}

/** Why a suggestion makes sense, with the numbers of this moment. */
export function reasonFor(
  project: Project,
  task: ProjectTask,
  { fromId, toId }: Suggestion,
) {
  const { role } = task;
  const receiver = findMember(toId);
  if (!receiver) return "";
  const has = (id: string) => countOpen(openCountOf(project, id));
  const giver = findMember(fromId);
  const parts: string[] = [];

  if (
    giver &&
    receiver.role === role &&
    giver.role !== role &&
    !isKept(project, task)
  ) {
    parts.push(`${giver.name} is ${withArticle(giver.role)}.`);
  } else if (giver) {
    parts.push(
      `${giver.name} has ${has(giver.id)} and hasn’t started this one.`,
    );
  }
  if (role === null) {
    parts.push(
      `It doesn’t need a certain role, and ${receiver.name} has ${has(toId)}.`,
    );
  } else if (receiver.role === role) {
    parts.push(
      `${receiver.name} is ${withArticle(role)}, the role it needs, and has ${has(toId)}.`,
    );
  } else {
    if (!giver && hasRole(role)) {
      /* They can still have room now, but not with the other suggestions. */
      const hasRoomNow = members.some(
        (member) =>
          member.role === role &&
          openCountOf(project, member.id) + 1 < OVERLOADED_FROM,
      );
      parts.push(
        `${hasRoomNow ? "With the other suggestions, nobody" : "Nobody"} who is ${withArticle(role)} has room.`,
      );
    }
    parts.push(
      `${receiver.name} is ${withArticle(receiver.role)}, a close role, and has ${has(toId)}.`,
    );
  }
  return parts.join(" ");
}
