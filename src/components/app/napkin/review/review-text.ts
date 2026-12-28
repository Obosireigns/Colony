import { planDepths } from "@/data/napkin-script";
import { matchPlan } from "@/data/plans";
import type { Project } from "@/data/projects";
import { countTasks, formatBudget } from "@/lib/project-text";
import { formatRange, workingDays } from "@/lib/work-dates";
import {
  howQuestion,
  planNotes,
  planScope,
  type PlanState,
} from "../plan-state";

export function unassignedLabel(count: number) {
  if (count === 0) return "Every task is assigned";
  return `${countTasks(count)} ${count === 1 ? "is" : "are"} unassigned`;
}

const shorten = (text: string, length = 60) =>
  text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;

/** What Colony AI says while it thinks: only things the user really chose. */
export function planThinkingLines(state: PlanState) {
  const { answers } = state;
  const { startDate, endDate, depth, workstream } = answers;
  const scope = planScope(answers);
  const { leavesOut } = matchPlan(state.brief).plan;
  const { budget, constraints } = planNotes(state);
  const { count, isWeekend } = workingDays(startDate, endDate);
  const days = isWeekend ? "day" : "working day";
  const range = formatRange(startDate, endDate);

  let scopeLine = "Planning both design and development";
  if (workstream === "studio")
    scopeLine = "Planning the full studio: design and development";
  if (scope === "design")
    scopeLine = `Design only, so leaving out ${leavesOut.design}`;
  if (scope === "development")
    scopeLine = `Development only, so leaving out ${leavesOut.development}`;
  /* A brief Colony AI has read can be about anything, also a wedding. */
  if (state.reading && workstream !== "studio") {
    const kind = planNotes(state).workstream;
    const start = state.reading.question ? "Planning it this way" : "Planning only this";
    scopeLine = kind
      ? `${start}: ${shorten(kind)}`
      : `Planning ${state.reading.deliverables.length} deliverables`;
  }

  return [
    count === 1
      ? `Fitting everything into one ${days}, ${range}`
      : `Fitting the work into ${count} ${days}s, ${range}`,
    scopeLine,
    ...(budget ? [`Keeping your ${formatBudget(budget)} budget next to the plan`] : []),
    ...(constraints ? [`Noting your constraints: “${shorten(constraints)}”`] : []),
    depth === "quick"
      ? "Keeping it quick, with only the main tasks"
      : "Breaking every phase into detailed tasks",
  ];
}

/** The answers shown next to the plan. Skipped ones are left out. */
export function planFacts(
  { answers, reading }: PlanState,
  { startDate, endDate }: Project,
) {
  const { budget, workstream, constraints } = planNotes({ answers, reading });
  const depth = planDepths.find(({ id }) => id === answers.depth);
  return [
    { label: "Window", value: formatRange(startDate, endDate, { withYear: true }) },
    { label: "Plan", value: depth?.label },
    { label: "Budget", value: budget && formatBudget(budget) },
    { label: "Team location", value: budget?.teamLocation },
    { label: howQuestion(reading).topic, value: workstream },
    { label: "Constraints", value: constraints },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));
}
