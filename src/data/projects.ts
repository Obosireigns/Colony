import type { Priority } from "./dashboard";
import { findPlan, plans } from "./plans";
import type { Role } from "./team";

/* What a project is. The Napkin review, the project board and Team Pulse all
   read this shape. src/lib/build-project.ts makes one from the plan. */

/** The columns of the board, from left to right. */
export const taskStatuses = ["To do", "In progress", "In review", "Done"] as const;
export type TaskStatus = (typeof taskStatuses)[number];

export interface Subtask {
  title: string;
  isDone: boolean;
}

/** What keeps a task from moving on. */
export interface Blocker {
  /** Who marked it as blocked. */
  memberId: string;
  reason: string;
}

export interface TaskComment {
  memberId: string;
  text: string;
  /** A moment, as "2026-12-26T10:42:00.000Z". */
  postedAt: string;
}

/** Kept with a task that was finished here, so it can be taken back. */
export interface Finish {
  /** A moment, as in TaskComment. */
  at: string;
  /** Who finished it. Projects saved by an older version don't have it. */
  memberId?: string;
  /** What comes back when the task leaves Done: how it was just before, with
      every subtask that was changed since. */
  before: Pick<ProjectTask, "status" | "subtasks" | "blocker">;
}

export interface ProjectTask {
  id: string;
  phaseId: string;
  title: string;
  description: string;
  /** Null for a task the user added. */
  deliverableId: string | null;
  /** Who the work needs. The person is assigneeId. Null when it doesn't matter. */
  role: Role | null;
  priority: Priority;
  status: TaskStatus;
  /** "yyyy-mm-dd" */
  startDate: string;
  dueDate: string;
  /** A member's id, or null while nobody has the task. */
  assigneeId: string | null;
  subtasks: Subtask[];
  blocker?: Blocker;
  /** The oldest first. */
  comments?: TaskComment[];
  /** Missing for most work that was already done in the sample. */
  finished?: Finish;
  /** Added by the user on the project page. Only these can be deleted. */
  isAdded?: boolean;
}

export interface ProjectPhase {
  id: string;
  name: string;
  milestoneId: string;
  /** From its first task's start to its last task's due date. saveProject
      works these out again, so never change them by hand. */
  startDate: string;
  endDate: string;
}

export interface Milestone {
  id: string;
  name: string;
  description: string;
  /** The end of its last phase. */
  date: string;
}

export interface Deliverable {
  id: string;
  title: string;
}

/** What the user told Napkin. Everything skipped is missing. */
export interface ProjectNotes {
  budget?: { amount: number; currency: string; teamLocation: string };
  workstream?: string;
  constraints?: string;
}

export interface Project {
  id: string;
  name: string;
  /** Made by the user in Napkin, or the example that is always there. */
  origin: "napkin" | "sample";
  /** The window chosen by the user. Every date is inside it. */
  startDate: string;
  endDate: string;
  notes: ProjectNotes;
  milestones: Milestone[];
  deliverables: Deliverable[];
  phases: ProjectPhase[];
  /** In the order of the plan, until cards are moved. The board shows them in
      this order. */
  tasks: ProjectTask[];
  /** Who the user chose for a task that needs another role, by task id. It
      holds for that person only. Missing in older saved projects. */
  keptMatches?: Record<string, string>;
}

/* The blocked tasks in the sample project, by task id. */
export const sampleBlockers: Record<string, Blocker> = {
  spots: { memberId: "nadia", reason: "Waiting for the final list of features" },
  signup: { memberId: "owen", reason: "Waiting for access to the email service" },
};

/* Who has a task in the sample project when that isn't the person with its role,
   by task id. The illustrations have begun, so somebody took them on. Nadia,
   who uses the demo, has a few open tasks for the dashboard. */
export const sampleAssignees: Record<string, string> = {
  scene: "kit",
  prototype: "nadia",
  spots: "nadia",
  "motion-guide": "nadia",
};

/* The sample is always seen today, so that these two of Nadia's tasks need
   something today: one is a working day late and one is due now. */
export const sampleDue: Record<string, "late" | "today"> = {
  prototype: "late",
  "motion-guide": "today",
};

/* What the team did last in the sample project, in minutes before now. */
export const sampleFinishes: Record<string, number> = {
  scene: 35,
  storyboard: 26 * 60,
};
export const sampleComments: Record<
  string,
  { memberId: string; text: string; minutesAgo: number }
> = {
  prototype: {
    memberId: "felix",
    text: "This feels great. Can the first turn be a little slower before I build it?",
    minutesAgo: 130,
  },
  spots: {
    memberId: "elise",
    text: "The list of features is nearly ready. You will have it tomorrow.",
    minutesAgo: 50,
  },
};

/** The address of every project Colony AI writes. The workspace has one project
    at a time, and its real name is kept in the browser. */
export const napkinProjectId = "napkin-project";

/* The project pages: one for each ready plan, and one for what Colony AI writes.
   The id is the last part of the page address, for example
   /app/projects/colony-website. */
export const projects: Pick<Project, "id" | "name">[] = [
  ...plans.map(({ project }) => project),
  { id: napkinProjectId, name: "Your project" },
];

export const sampleProjectHref = `/app/projects/${findPlan("website").project.id}`;
