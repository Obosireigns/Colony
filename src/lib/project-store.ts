"use client";

import { useSyncExternalStore } from "react";
import { priorities } from "@/data/dashboard";
import {
  sampleAssignees,
  sampleBlockers,
  sampleComments,
  sampleDue,
  sampleFinishes,
  taskStatuses,
  type Project,
  type ProjectTask,
} from "@/data/projects";
import { findPlan } from "@/data/plans";
import { findMember, roles } from "@/data/team";
import { assignByRole, buildProject, withPhaseDates } from "./build-project";
import { hasWorkspace, workspaceScope } from "./account-store";
import { createTabStore } from "./tab-store";
import { addDays, toDateValue, workingDays } from "./work-dates";

/* The project made in Napkin, or a changed sample. */
const store = createTabStore<Project>("colony-project-v1", {
  scope: workspaceScope,
  isKept: hasWorkspace,
  read: (stored) => (isProject(stored) ? stored : null),
});
let sample: { project: Project; madeOn: string } | undefined;

/** Saves a new project, or a changed copy of one. */
export function saveProject(project: Project) {
  store.set(withPhaseDates(project));
}

/** Changes the project as it is now, so no earlier change is lost. */
export function updateProject(id: string, change: (project: Project) => Project) {
  const project = store.get() ?? getSample();
  if (project.id === id) saveProject(change(project));
}

/**
 * The project the workspace works on now: the one made in Napkin, or the sample
 * one when there is none; its origin says which. Undefined means "not known
 * yet": on the server and for the first moment in the browser, because only the
 * browser knows what was made and what today is.
 */
export function useCurrentProject(): Project | undefined {
  return useSyncExternalStore(
    store.subscribe,
    () => store.get() ?? getSample(),
    () => undefined,
  );
}

/**
 * The website plan, always seen on its 16th working day of 30. By then there is
 * work in every column of the board. At a weekend that day is the Monday after,
 * so what is in review is due then, and not late because nobody works today. Only
 * the tasks in sampleDue are moved, so there is always something to do today.
 */
function getSample() {
  const today = toDateValue(new Date());
  if (sample?.madeOn === today) return sample.project;
  const workday = workingDays(today, addDays(today, 2)).at(0);
  const startDate = addDays(workday, -21);
  const project = assignByRole(
    buildProject({
      plan: findPlan("website"),
      startDate,
      endDate: workingDays(startDate, addDays(startDate, 41)).at(29),
      depth: "thorough",
      scope: "all",
    }),
  );
  sample = {
    madeOn: today,
    project: withPhaseDates({
      ...project,
      origin: "sample",
      tasks: project.tasks.map((task) =>
        withNews(withSampleDue(today, inProgressOn(today, workday, task))),
      ),
    }),
  };
  return sample.project;
}

function inProgressOn(
  today: string,
  workday: string,
  task: ProjectTask,
): ProjectTask {
  let status: ProjectTask["status"] = "To do";
  if (task.startDate <= today) status = "In progress";
  if (task.dueDate === workday) status = "In review";
  if (task.dueDate < today) status = "Done";

  return {
    ...task,
    status,
    blocker: status === "Done" ? undefined : sampleBlockers[task.id],
    assigneeId: sampleAssignees[task.id] ?? task.assigneeId,
    subtasks: task.subtasks.map((subtask, index) => ({
      ...subtask,
      isDone:
        status === "Done" ||
        status === "In review" ||
        (status === "In progress" && index === 0),
    })),
  };
}

function withSampleDue(today: string, task: ProjectTask): ProjectTask {
  const due = sampleDue[task.id];
  if (!due) return task;
  const lastWeek = workingDays(addDays(today, -7), addDays(today, -1));
  const dueDate = due === "today" ? today : lastWeek.at(lastWeek.count - 1);
  return {
    ...task,
    dueDate,
    startDate: task.startDate < dueDate ? task.startDate : dueDate,
    status: task.status === "To do" ? "In progress" : task.status,
  };
}

/** Adds when the latest work was finished, and what was said about it. */
function withNews(task: ProjectTask): ProjectTask {
  const before = (minutes: number) =>
    new Date(Date.now() - minutes * 60 * 1000).toISOString();
  const finish = sampleFinishes[task.id];
  const comment = sampleComments[task.id];
  return {
    ...task,
    finished:
      finish !== undefined && task.status === "Done"
        ? {
            at: before(finish),
            memberId: task.assigneeId ?? undefined,
            before: { status: "In review", subtasks: task.subtasks },
          }
        : undefined,
    comments: comment && [
      {
        memberId: comment.memberId,
        text: comment.text,
        postedAt: before(comment.minutesAgo),
      },
    ],
  };
}

/* Saved data can be old, cut off or changed by hand, so check all of it before
   a page relies on it. */

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const hasText = (value: Fields, ...keys: string[]) =>
  keys.every((key) => typeof value[key] === "string");
const isDate = (value: unknown) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value));
const isMoment = (value: unknown) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));
const isMember = (value: unknown) =>
  typeof value === "string" && findMember(value) !== undefined;
const isListOf = (value: unknown, test: (item: Fields) => boolean) =>
  Array.isArray(value) && value.every((item) => isObject(item) && test(item));

function isProject(value: unknown): value is Project {
  if (!isObject(value) || !isNotes(value.notes)) return false;
  const { phases, deliverables } = value;
  const hasId = (list: unknown, id: unknown) =>
    (list as Fields[]).some((item) => item.id === id);

  const hasOwnIds = (list: Fields[]) =>
    new Set(list.map((item) => item.id)).size === list.length;

  return (
    hasText(value, "id", "name") &&
    isOneOf(value.origin, ["napkin", "sample"]) &&
    isDate(value.startDate) &&
    isDate(value.endDate) &&
    isListOf(
      value.milestones,
      (item) => hasText(item, "id", "name", "description") && isDate(item.date),
    ) &&
    isListOf(deliverables, (item) => hasText(item, "id", "title")) &&
    isListOf(
      phases,
      (item) =>
        hasText(item, "id", "name", "milestoneId") &&
        isDate(item.startDate) &&
        isDate(item.endDate),
    ) &&
    isListOf(
      value.tasks,
      (item) =>
        hasText(item, "id", "title", "description") &&
        (item.role === null || isOneOf(item.role, roles)) &&
        hasId(phases, item.phaseId) &&
        (item.deliverableId === null ||
          hasId(deliverables, item.deliverableId)) &&
        isOneOf(item.priority, priorities) &&
        isOneOf(item.status, taskStatuses) &&
        isDate(item.startDate) &&
        isDate(item.dueDate) &&
        (item.assigneeId === null || isMember(item.assigneeId)) &&
        isBlockerOrMissing(item.blocker) &&
        (item.comments === undefined ||
          isListOf(
            item.comments,
            (comment) =>
              isMember(comment.memberId) &&
              hasText(comment, "text") &&
              isMoment(comment.postedAt),
          )) &&
        (item.isAdded === undefined || typeof item.isAdded === "boolean") &&
        areSubtasks(item.subtasks) &&
        isFinishOrMissing(item.finished, item.subtasks),
    ) &&
    hasOwnIds(value.tasks as Fields[]) &&
    (value.keptMatches === undefined ||
      (isObject(value.keptMatches) &&
        Object.values(value.keptMatches).every(isMember)))
  );
}

function areSubtasks(value: unknown) {
  return isListOf(
    value,
    (item) => hasText(item, "title") && typeof item.isDone === "boolean",
  );
}

function isFinishOrMissing(value: unknown, subtasksNow: unknown) {
  if (value === undefined) return true;
  if (!isObject(value) || !isObject(value.before)) return false;
  const { status, subtasks, blocker } = value.before;
  return (
    isMoment(value.at) &&
    (value.memberId === undefined || isMember(value.memberId)) &&
    isOneOf(status, taskStatuses) &&
    status !== "Done" &&
    areSubtasks(subtasks) &&
    (subtasks as Fields[]).length === (subtasksNow as Fields[]).length &&
    isBlockerOrMissing(blocker)
  );
}

function isBlockerOrMissing(value: unknown) {
  return (
    value === undefined ||
    (isObject(value) && isMember(value.memberId) && hasText(value, "reason"))
  );
}

function isOneOf(value: unknown, options: readonly string[]) {
  return typeof value === "string" && options.includes(value);
}

function isNotes(value: unknown) {
  if (!isObject(value)) return false;
  const { budget, workstream, constraints } = value;
  const isTextOrMissing = (text: unknown) =>
    text === undefined || typeof text === "string";
  return (
    isTextOrMissing(workstream) &&
    isTextOrMissing(constraints) &&
    (budget === undefined ||
      (isObject(budget) &&
        typeof budget.amount === "number" &&
        hasText(budget, "currency", "teamLocation")))
  );
}
