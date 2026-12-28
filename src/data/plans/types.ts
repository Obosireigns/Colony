import type { AppIconName } from "@/components/app/icons";
import type { Priority } from "../dashboard";
import type { Role } from "../team";

/* A plan holds no dates and no totals: src/lib/build-project.ts fits it into the
   user's own window, and the screens count what is there. The names of
   milestones and deliverables have to be true for every version of the plan, and
   the quick version makes the same deliverables with fewer tasks. */

/** What the user asked for. "all" is design and development. */
export type Scope = "all" | "design" | "development";
export type Depth = "thorough" | "quick";
export type PlanId = "website" | "brand" | "campaign";
type MilestoneId = "design" | "development" | "launch";

export interface PlanTask {
  id: string;
  title: string;
  description: string;
  /** One of the plan's deliverables. */
  deliverable: string;
  role: Role;
  priority: Priority;
  /** The first and last day it takes, counted inside its phase from 1. */
  days: [first: number, last: number];
  /** Also part of the quick plan. */
  inQuick?: boolean;
  /** Only in plans with this scope, and in "all". */
  only?: Exclude<Scope, "all">;
  subtasks: string[];
}

export interface PlanPhase {
  id: string;
  name: string;
  milestone: MilestoneId;
  /** How many working days it takes in a six-week project. */
  length: number;
  only?: Exclude<Scope, "all">;
  tasks: PlanTask[];
}

/** What a project is built from: a ready plan, or one Colony AI wrote. */
export interface PlanContent {
  /** The id is the last part of the project's address. */
  project: { id: string; name: string };
  milestones: Record<string, { name: string; description: string }>;
  deliverables: Record<string, string>;
  phases: (Omit<PlanPhase, "milestone"> & { milestone: string })[];
}

export interface Plan extends PlanContent {
  id: PlanId;
  /** On the chip under the text box. */
  label: string;
  icon: AppIconName;
  /** Named in a sentence, as in "our sample website plan". */
  kind: string;
  /** What the chip writes into the text box. */
  brief: string;
  /** What Colony AI understood from the brief, in one sentence. */
  summary: string;
  /** What a typed idea can mention to get this plan. */
  keywords: string[];
  /** What a smaller scope leaves out. */
  leavesOut: Record<Exclude<Scope, "all">, string>;
  milestones: Record<MilestoneId, { name: string; description: string }>;
  phases: PlanPhase[];
}
