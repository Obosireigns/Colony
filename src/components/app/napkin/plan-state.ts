import {
  currencies,
  ownQuestion,
  planDepths,
  teamLocations,
  workstreamQuestion,
} from "@/data/napkin-script";
import {
  matchPlan,
  plans,
  type Depth,
  type PlanContent,
  type Scope,
} from "@/data/plans";
import {
  napkinProjectId,
  type Project,
  type ProjectNotes,
} from "@/data/projects";
import type { PlanInput } from "@/lib/build-project";
import type {
  BriefReading,
  PlanRequest,
  WrittenPlan,
} from "@/lib/napkin-ai/types";
import { formatBudget } from "@/lib/project-text";
import { toDateValue, workingDays } from "@/lib/work-dates";

/* Everything the Napkin flow remembers, in one place. */

export const steps = [
  { id: "brief", label: "Brief" },
  { id: "budget", label: "Budget" },
  { id: "clarify", label: "Clarify" },
  { id: "timeline", label: "Timeline" },
  { id: "review", label: "Review" },
] as const;

export type StepId = (typeof steps)[number]["id"];

export interface Answers {
  /** "" until the question is answered. It is optional. */
  hasBudget: "yes" | "no" | "";
  /** As typed. Use parseAmount to get the number. */
  amount: string;
  currency: string;
  teamLocation: string;
  constraints: string;
  /** The id of one of the options in howQuestion. */
  workstream: string;
  /** Only counts while workstream is "other". */
  workstreamOther: string;
  /** "yyyy-mm-dd", or "" while empty. */
  startDate: string;
  endDate: string;
  depth: (typeof planDepths)[number]["id"] & Depth;
}

export interface PlanState {
  step: StepId;
  /** The last change of step went back, so the new one slides in from the left. */
  isBack: boolean;
  brief: string;
  /** The client whose brief came from the sales pipeline. */
  client: string | null;
  /** The brief Colony AI has read. While it differs, Clarify is thinking. */
  readBrief: string;
  /** What it understood. Null while the plan is one of the ready ones. */
  reading: BriefReading | null;
  /** What Colony AI wrote, and the request it wrote it for. */
  written: { key: string; plan: WrittenPlan } | null;
  /** Set by "Edit brief": the text to go back to. Null when not editing. */
  briefBeforeEdit: string | null;
  /** The step "Edit brief" was used in, to go back to without changes. */
  editedFrom: StepId;
  answers: Answers;
  /** The finished plan, with the user's changes, and what it was made from. */
  plan: { key: string; project: Project } | null;
}

export const initialState: PlanState = {
  step: "brief",
  isBack: false,
  brief: "",
  client: null,
  readBrief: "",
  reading: null,
  written: null,
  briefBeforeEdit: null,
  editedFrom: "clarify",
  answers: {
    hasBudget: "",
    amount: "",
    currency: currencies[0],
    teamLocation: teamLocations[0],
    constraints: "",
    workstream: "",
    workstreamOther: "",
    startDate: "",
    endDate: "",
    depth: "thorough",
  },
  plan: null,
};

export type PlanAction =
  | { type: "writeBrief"; brief: string }
  | { type: "startFor"; client: string; brief: string }
  | { type: "sendBrief" }
  | { type: "editBrief" }
  | { type: "cancelEdit" }
  /** Without a reading the plan is the ready one that is closest. */
  | { type: "finishReading"; reading?: BriefReading }
  | { type: "finishWriting"; key: string; plan: WrittenPlan }
  | { type: "useReadyPlan" }
  | { type: "answer"; answers: Partial<Answers> }
  | { type: "finishPlan"; key: string; project: Project }
  | { type: "assign"; taskId: string; memberId: string | null }
  | { type: "goTo"; step: StepId }
  | { type: "startOver" };

const placeOf = (step: StepId) => steps.findIndex(({ id }) => id === step);

export function planReducer(state: PlanState, action: PlanAction): PlanState {
  const next = change(state, action);
  return next.step === state.step
    ? next
    : { ...next, isBack: placeOf(next.step) < placeOf(state.step) };
}

function change(state: PlanState, action: PlanAction): PlanState {
  switch (action.type) {
    case "writeBrief":
      return { ...state, brief: action.brief };
    case "startFor":
      return { ...initialState, client: action.client, brief: action.brief };
    case "sendBrief":
      if (!state.brief.trim()) return state;
      return {
        ...state,
        /* A brief that was edited is read again in Clarify. One that stayed the
           same goes back to where "Edit brief" was used. */
        step:
          state.briefBeforeEdit === null
            ? "budget"
            : state.brief.trim() === state.briefBeforeEdit.trim() ||
                state.editedFrom === "budget"
              ? state.editedFrom
              : "clarify",
        briefBeforeEdit: null,
      };
    case "editBrief":
      return {
        ...state,
        step: "brief",
        briefBeforeEdit: state.brief,
        editedFrom: state.step,
      };
    case "cancelEdit":
      return {
        ...state,
        step: state.editedFrom,
        brief: state.briefBeforeEdit ?? state.brief,
        briefBeforeEdit: null,
      };
    case "finishReading":
      return {
        ...withQuestion(state, action.reading ?? null),
        readBrief: state.brief.trim(),
      };
    case "finishWriting":
      return { ...state, written: { key: action.key, plan: action.plan } };
    case "useReadyPlan":
      return withQuestion(state, null);
    case "answer":
      return { ...state, answers: { ...state.answers, ...action.answers } };
    case "finishPlan":
      return { ...state, plan: { key: action.key, project: action.project } };
    case "assign": {
      if (!state.plan) return state;
      const { key, project } = state.plan;
      const tasks = project.tasks.map((task) =>
        task.id === action.taskId
          ? { ...task, assigneeId: action.memberId }
          : task,
      );
      return { ...state, plan: { key, project: { ...project, tasks } } };
    }
    case "goTo":
      return { ...state, step: action.step };
    case "startOver":
      return initialState;
  }
}

/** An answer to another question says nothing about this one, so it goes. */
function withQuestion(state: PlanState, reading: BriefReading | null): PlanState {
  const isSame =
    JSON.stringify(state.reading?.question ?? null) ===
    JSON.stringify(reading?.question ?? null);
  const answers = isSame
    ? state.answers
    : { ...state.answers, workstream: "", workstreamOther: "" };
  return { ...state, answers, reading };
}

/** How the work gets done: Colony AI's own question, or the usual one. */
export function howQuestion(reading: BriefReading | null) {
  if (!reading?.question) return workstreamQuestion;
  const { text, choices } = reading.question;
  return {
    ...ownQuestion,
    question: text,
    options: [
      ...choices.map((label, index) => ({ id: `choice-${index + 1}`, label })),
      ownQuestion.other,
    ],
  };
}

export function hasReadBrief({ brief, readBrief }: PlanState) {
  return brief.trim() === readBrief;
}

/** One of the briefs that the chips write. */
export function isSampleBrief(brief: string) {
  return plans.some((plan) => plan.brief === brief.trim());
}

/** False when one click brings everything back: a sample brief on its own. */
export function hasSomethingToLose({ brief, answers }: PlanState) {
  const fields = Object.keys(answers) as (keyof Answers)[];
  return (
    !isSampleBrief(brief) ||
    fields.some((field) => answers[field] !== initialState.answers[field])
  );
}

export function isAnswered(answers: Answers) {
  return {
    constraints: answers.constraints.trim() !== "",
    workstream:
      answers.workstream === "other"
        ? answers.workstreamOther.trim() !== ""
        : answers.workstream !== "",
  };
}

/** Reads "25000", "25,000" or "25,000.50". Anything else gives null. */
export function parseAmount(text: string) {
  const amount = text.trim();
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(amount)) return null;
  return Number(amount.replaceAll(",", ""));
}

export function amountError({ hasBudget, amount }: Answers) {
  if (hasBudget !== "yes") return undefined;
  if (!amount.trim()) return "Enter an amount, or choose No above.";
  const value = parseAmount(amount);
  if (value === null) {
    return /[^\d.,\s]/.test(amount)
      ? "Use numbers only, for example 25000."
      : "Enter an amount like 25000 or 25,000.50.";
  }
  if (value === 0) return "The amount needs to be more than 0.";
  return undefined;
}

export function dateErrors({ startDate, endDate }: Answers) {
  return {
    start: startDate ? undefined : "Choose a start date.",
    end: !endDate
      ? "Choose an end date."
      : startDate && endDate < startDate
        ? "The end date is before the start date. Choose a later one."
        : undefined,
  };
}

/** The client, for as long as the brief is still about them. */
export function clientOf({ client, brief }: PlanState) {
  return client && brief.includes(client) ? client : null;
}

/** A plan for a client carries their name. */
export function projectName(state: PlanState) {
  const { plan, isMatch } = matchPlan(state.brief);
  const client = clientOf(state);
  if (state.reading) {
    const { name } = state.reading;
    return client && !name.toLowerCase().includes(client.toLowerCase())
      ? `${client}: ${name}`
      : name;
  }
  if (!client) return plan.project.name;
  return `${client} ${isMatch ? plan.kind : "project"}`;
}

/** The part of the work the user asked for. */
export function planScope({ workstream }: Answers): Scope {
  return workstream === "design" || workstream === "development"
    ? workstream
    : "all";
}

/** What Colony AI gets to read before it writes a plan. */
export function planRequest(
  reading: BriefReading,
  { brief, answers }: Pick<PlanState, "brief" | "answers">,
): PlanRequest {
  const { budget, workstream, constraints } = planNotes({
    answers,
    reading,
  });
  const { name, summary, deliverables, question } = reading;
  return {
    name,
    summary,
    deliverables,
    brief: brief.trim(),
    days: workingDays(answers.startDate, answers.endDate).count,
    depth: answers.depth,
    workstream,
    question: workstream && question?.text,
    constraints,
    budget: budget && formatBudget(budget),
  };
}

/**
 * What the project is built from. Null while Colony AI still has to write it.
 * What it writes already fits the answers, so nothing is left out of it here.
 */
export function planInput(state: PlanState): PlanInput | null {
  const { brief, answers, reading, written } = state;
  const { startDate, endDate, depth } = answers;
  if (!reading) {
    const { plan } = matchPlan(brief);
    return { plan, startDate, endDate, depth, scope: planScope(answers) };
  }
  if (written?.key !== JSON.stringify(planRequest(reading, state))) return null;
  const project = { id: napkinProjectId, name: reading.name };
  const plan: PlanContent = { ...written.plan, project };
  return { plan, startDate, endDate, depth: "thorough", scope: "all" };
}

/** A plan made from another brief or other answers is out of date. */
export function planKey(state: PlanState) {
  const { brief, answers, reading } = state;
  const { startDate, endDate, depth } = answers;
  return JSON.stringify([
    startDate,
    endDate,
    reading
      ? planRequest(reading, state)
      : [brief.trim(), depth, planScope(answers)],
  ]);
}

/** The answers that stay next to the plan as they were given. */
export function planNotes({
  answers,
  reading,
}: Pick<PlanState, "answers" | "reading">): ProjectNotes {
  const { hasBudget, currency, teamLocation, workstream } = answers;
  const amount = parseAmount(answers.amount);
  const { options } = howQuestion(reading);
  const chosen = options.find(({ id }) => id === workstream);
  const other = answers.workstreamOther.trim();
  return {
    budget:
      hasBudget === "yes" && amount
        ? { amount, currency, teamLocation }
        : undefined,
    workstream: workstream === "other" && other ? other : chosen?.label,
    constraints: answers.constraints.trim() || undefined,
  };
}

/** Six working weeks: from the next Monday to the Friday of the sixth week. */
export function suggestWindow(today: Date) {
  const daysToMonday = (8 - today.getDay()) % 7 || 7;
  const inDays = (days: number) =>
    toDateValue(
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + days),
    );
  return {
    startDate: inDays(daysToMonday),
    endDate: inDays(daysToMonday + 5 * 7 + 4),
  };
}
