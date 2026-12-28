import type { Depth, PlanContent } from "@/data/plans";

/* What the browser and the hidden server part say to each other. */

export const MAX_BRIEF = 8000;
export const MAX_ANSWER = 1000;

/** The question in Clarify about how the work gets done. */
export interface OwnQuestion {
  text: string;
  choices: string[];
}

/** What Colony AI understood from a brief. */
export interface BriefReading {
  name: string;
  summary: string;
  /** The brief says, or makes clear, who the project is for. */
  hasAudience: boolean;
  deliverables: string[];
  /** Written for this project. Null when the usual one about design and
      development fits. */
  question: OwnQuestion | null;
}

export interface PlanRequest extends Omit<BriefReading, "hasAudience" | "question"> {
  brief: string;
  /** How many days there are to work in. */
  days: number;
  depth: Depth;
  /** Only what the user answered. */
  workstream?: string;
  /** The question workstream answers, when Colony AI wrote it. */
  question?: string;
  constraints?: string;
  budget?: string;
}

/** The plan without the project's name and address, which the browser knows. */
export type WrittenPlan = Omit<PlanContent, "project">;

export type FailReason =
  /** The text isn't about something to make or do. */
  | "notAProject"
  /** This visitor asked too often. */
  | "tooMany"
  /** The free limit is used up for now. */
  | "limit"
  | "busy"
  | "offline"
  | "unavailable";

export type Answer<T> =
  | { ok: true; data: T }
  | { ok: false; reason: FailReason };
