import type {
  Project,
  ProjectTask,
  Subtask,
  TaskStatus,
} from "@/data/projects";
import { currentUserId } from "@/data/team";
import { placeItem, type Place as BoardPlace } from "./board-places";
import { formatDate, formatRange, workingDays } from "./work-dates";

/* Everything that can happen to a task. Each function returns a changed copy,
   ready for updateProject. */

/** Where a task sits on the board. */
export type Place = BoardPlace<TaskStatus>;

/**
 * Done finishes the whole task: every subtask is ticked and nothing blocks it
 * any more. When it leaves Done, both come back as they were. Older work in the
 * sample has no "finished", so it keeps its ticks.
 */
function withStatus(task: ProjectTask, status: TaskStatus): ProjectTask {
  if (status === task.status) return task;
  if (status !== "Done") {
    if (!task.finished) return { ...task, status };
    /* Named one by one, because a saved project leaves out an empty blocker. */
    const { subtasks, blocker } = task.finished.before;
    return { ...task, status, subtasks, blocker, finished: undefined };
  }
  const { status: oldStatus, subtasks, blocker } = task;
  return {
    ...task,
    status,
    blocker: undefined,
    subtasks: subtasks.map((subtask) => ({ ...subtask, isDone: true })),
    finished: {
      at: new Date().toISOString(),
      memberId: currentUserId,
      before: { status: oldStatus, subtasks, blocker },
    },
  };
}

/**
 * A subtask that is changed while the task is in Done also changes in what comes
 * back later. Otherwise leaving Done would undo it. The same goes for one that is
 * added or taken out. Subtasks are told apart by their title.
 */
function withSubtasks(task: ProjectTask, subtasks: Subtask[]): ProjectTask {
  const { finished } = task;
  if (!finished) return { ...task, subtasks };
  const find = (list: Subtask[], title: string) =>
    list.find((subtask) => subtask.title === title);
  const before = subtasks.map((subtask) => {
    const old = find(finished.before.subtasks, subtask.title);
    const last = find(task.subtasks, subtask.title);
    return old && last?.isDone === subtask.isDone ? old : subtask;
  });
  return {
    ...task,
    subtasks,
    finished: { ...finished, before: { ...finished.before, subtasks: before } },
  };
}

export type TaskChanges = Partial<Omit<ProjectTask, "id">>;

export function changeTask(
  project: Project,
  id: string,
  { status, subtasks, ...changes }: TaskChanges,
): Project {
  return {
    ...project,
    tasks: project.tasks.map((task) => {
      if (task.id !== id) return task;
      let changed: ProjectTask = { ...task, ...changes };
      if (subtasks) changed = withSubtasks(changed, subtasks);
      return status ? withStatus(changed, status) : changed;
    }),
  };
}

/** Unticks a finished task: it goes back to the column it came from. */
export function unfinishTask(project: Project, id: string): Project {
  const task = project.tasks.find((item) => item.id === id);
  return changeTask(project, id, { status: task?.finished?.before.status });
}

/**
 * When the board shows only some of the tasks, the place is counted among
 * those. Then the task lands just before the next one that is shown.
 */
export function moveTask(
  project: Project,
  id: string,
  { status, index }: Place,
  isShown: (task: ProjectTask) => boolean = () => true,
): Project {
  const { tasks } = changeTask(project, id, { status });
  const column = tasks.filter(
    (task) => task.id !== id && task.status === status,
  );
  const shown = column.filter(isShown);
  const next = shown[index];
  const last = shown.at(-1);
  let at = 0;
  if (next) at = column.indexOf(next);
  else if (last) at = column.indexOf(last) + 1;
  return { ...project, tasks: placeItem(tasks, id, { status, index: at }) };
}

/** What the user fills in for a new task. */
export type NewTask = Pick<
  ProjectTask,
  | "title"
  | "phaseId"
  | "assigneeId"
  | "priority"
  | "startDate"
  | "dueDate"
  | "description"
>;

/** Puts a new task at the top of To do. */
export function addTask(project: Project, id: string, task: NewTask): Project {
  return {
    ...project,
    tasks: [
      {
        ...task,
        id,
        deliverableId: null,
        role: null,
        status: "To do",
        subtasks: [],
        isAdded: true,
      },
      ...project.tasks,
    ],
  };
}

export function removeTask(project: Project, id: string): Project {
  return { ...project, tasks: project.tasks.filter((task) => task.id !== id) };
}

type Window = Pick<Project, "startDate" | "endDate">;

/** The next three working days, as far as the project still runs. */
export function usualDates({ startDate, endDate }: Window, today: string) {
  if (today > endDate) return { startDate: endDate, dueDate: endDate };
  const days = workingDays(today < startDate ? startDate : today, endDate);
  return { startDate: days.at(0), dueDate: days.at(Math.min(2, days.count - 1)) };
}

/* What is wrong with a date, in words for the user. Undefined when it is fine.
   This kind of date compares correctly as text. */

export function windowProblem(date: string, { startDate, endDate }: Window) {
  if (!date) return "Choose a date.";
  if (date >= startDate && date <= endDate) return undefined;
  return `Choose a date within the project, ${formatRange(startDate, endDate, { withYear: true })}.`;
}

export function dueProblem(date: string, startDate: string, window: Window) {
  if (date && date < startDate && !windowProblem(date, window)) {
    return `The task starts on ${formatDate(startDate)}, so it can’t be due before that.`;
  }
  return windowProblem(date, window);
}

/** The same for a task that exists, as the end of a short sentence. */
export function whyNot(
  name: "startDate" | "dueDate",
  date: string,
  task: Pick<ProjectTask, "startDate" | "dueDate">,
  { startDate, endDate }: Window,
) {
  if (!date) return "the new date was not complete";
  if (date < startDate || date > endDate) {
    return `the project runs ${formatRange(startDate, endDate)}`;
  }
  if (name === "startDate" && date > task.dueDate) {
    return `the task is due ${formatRange(task.dueDate, task.dueDate)}`;
  }
  if (name === "dueDate" && date < task.startDate) {
    return `the task starts ${formatRange(task.startDate, task.startDate)}`;
  }
  return undefined;
}
