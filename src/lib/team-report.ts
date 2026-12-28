import type { Project } from "@/data/projects";
import type { Member } from "@/data/team";
import { dueState } from "./project-progress";
import { mismatchedTasks, unroutableTasks } from "./team-checks";
import {
  inState,
  openTasks,
  orphanedTasks,
  type LoadState,
  type MemberLoad,
} from "./team-load";
import { routableOrphans, suggestReassignments } from "./team-suggestions";
import { countOpen, listNames, withArticle } from "./team-text";

/* The words of the AI report. They come from the same counts and checks as the
   Workload tab, so the two always agree. */

export type CheckKind = "unroutable" | "mismatched" | "suggestions";

export interface TeamReport {
  /** With no open work this is all there is to say, and the rest is empty. */
  summary: string;
  /** The first words stand out. */
  findings: { start: string; rest: string }[];
  /** What the user can do now. Each one opens a check on the Workload tab. */
  steps: { check: CheckKind; label: string }[];
  /** What no suggestion can solve now. */
  leftOver: string[];
  /** Adds up to all open tasks. */
  departments: { name: string; open: number }[];
  open: number;
}

const people = (count: number) => (count === 1 ? "1 person" : `${count} people`);

function namesIn(load: MemberLoad[], state: LoadState) {
  return listNames(inState(load, state).map(({ member }) => member.name));
}

function workFinding(load: MemberLoad[]) {
  const overloaded = inState(load, "Overloaded");
  if (overloaded.length > 0) {
    const names = overloaded.map(
      ({ member, open }) => `${member.name} (${countOpen(open.length)})`,
    );
    return {
      start: `${people(overloaded.length)} ${overloaded.length === 1 ? "is" : "are"} overloaded:`,
      rest: `${listNames(names)}.`,
    };
  }
  const most = load[0].open.length;
  const busiest = load.filter(({ open }) => open.length === most);
  return {
    start: "Nobody is overloaded.",
    rest:
      most === 0
        ? "None of the open tasks are with anybody yet."
        : busiest.length <= 3
          ? `${listNames(busiest.map(({ member }) => member.name))} ${busiest.length === 1 ? "has" : "have"} the most, with ${countOpen(most)}${busiest.length === 1 ? "" : " each"}.`
          : `Nobody has more than ${countOpen(most)}.`,
  };
}

function roomFinding(load: MemberLoad[]) {
  const count = inState(load, "Available").length;
  if (count === 0) {
    return {
      start: "Nobody has much room.",
      rest: "Everybody has at least 2 open tasks.",
    };
  }
  if (count === load.length) {
    return {
      start: "Everybody has room.",
      rest: "Nobody has more than 1 open task.",
    };
  }
  return {
    start: `${people(count)} ${count === 1 ? "has" : "have"} room:`,
    rest: `${namesIn(load, "Available")}, ${count === 1 ? "" : "each "}with at most 1 open task.`,
  };
}

function overdueFinding(load: MemberLoad[], project: Project, today: string) {
  const late = openTasks(project).filter(
    (task) => dueState(task, today) === "overdue",
  );
  if (late.length === 0) {
    return { start: "Nothing is overdue.", rest: "" };
  }
  const nobodys = late.filter(({ assigneeId }) => assigneeId === null).length;
  const whose = load
    .filter(({ overdue }) => overdue > 0)
    .map(({ member, overdue }) => `${overdue} with ${member.name}`);
  if (nobodys > 0) whose.push(`${nobodys} with nobody`);
  return {
    start: `${late.length === 1 ? "1 task is" : `${late.length} tasks are`} overdue:`,
    rest: `${listNames(whose)}.`,
  };
}

function orphanFinding(project: Project) {
  const orphaned = orphanedTasks(project).length;
  if (orphaned === 0) {
    return { start: "No orphaned tasks.", rest: "Every open task has somebody." };
  }
  const unroutable = unroutableTasks(project);
  const roles = [...new Set(unroutable.flatMap(({ role }) => role ?? []))];
  const start = `${orphaned === 1 ? "1 task is" : `${orphaned} tasks are`} orphaned.`;
  if (unroutable.length === 0) {
    const { withRoom, withoutRoom } = routableOrphans(project);
    const them = orphaned === 1 ? "it" : "them";
    if (withRoom === 0) {
      return { start, rest: `Nobody fitting has room for ${them} right now.` };
    }
    return {
      start,
      rest:
        withoutRoom === 0
          ? `Somebody fitting has room for ${them}.`
          : `Somebody fitting has room for ${withRoom} of them, but not for the ${withoutRoom === 1 ? "other one" : "others"}.`,
    };
  }
  const which =
    unroutable.length === orphaned
      ? orphaned === 1
        ? "It is"
        : orphaned === 2
          ? "Both are"
          : "All of them are"
      : `${unroutable.length} of them ${unroutable.length === 1 ? "is" : "are"}`;
  return {
    start,
    rest: `${which} unroutable, because the team has no ${roles.join(" or ")}.`,
  };
}

function matchFinding(project: Project) {
  const { open, kept } = mismatchedTasks(project);
  const keptNote =
    kept.length === 0
      ? ""
      : `You already approved ${kept.length === 1 ? "1 other" : `${kept.length} others`}.`;
  if (open.length === 0) {
    return kept.length === 0
      ? {
          start: "No mismatched tasks.",
          rest: "Nobody has work that needs a different role.",
        }
      : {
          start: "No mismatched tasks left to check.",
          rest: `You approved ${kept.length} as ${kept.length === 1 ? "it is" : "they are"}.`,
        };
  }
  const first = open[0];
  return {
    start: `${open.length === 1 ? "1 task is" : `${open.length} tasks are`} mismatched.`,
    rest: [
      `${open.length === 1 ? "It is" : "They are"} with somebody who has a different role.`,
      open.length === 1 &&
        first.role &&
        `It needs ${withArticle(first.role)}.`,
      keptNote,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

export function teamReport(
  project: Project,
  load: MemberLoad[],
  today: string,
): TeamReport {
  const open = openTasks(project).length;
  if (open === 0) {
    return {
      summary: `Every task in ${project.name} is done, so nobody has open work.`,
      findings: [],
      steps: [],
      leftOver: [],
      departments: [],
      open,
    };
  }

  const orphaned = orphanedTasks(project).length;
  const unroutable = unroutableTasks(project).length;
  const mismatched = mismatchedTasks(project).open.length;
  const { list, leftOver } = suggestReassignments(project);
  const suggestions = list.length;
  const assigned = open - orphaned;
  const total = `The team has ${countOpen(open)}`;
  let summary = `${total}, and every one is with somebody.`;
  if (assigned === 0) summary = `${total}, and nobody is assigned yet.`;
  else if (orphaned > 0) {
    summary = `${total}: ${assigned} ${assigned === 1 ? "is" : "are"} with somebody, and ${orphaned} ${orphaned === 1 ? "has" : "have"} nobody yet.`;
  } else if (open === 1) summary = `${total}, and it is with somebody.`;

  const departments = new Map<Member["department"], number>();
  for (const { member, open: tasks } of load) {
    departments.set(
      member.department,
      (departments.get(member.department) ?? 0) + tasks.length,
    );
  }

  return {
    summary,
    findings: [
      workFinding(load),
      roomFinding(load),
      overdueFinding(load, project, today),
      orphanFinding(project),
      matchFinding(project),
    ],
    steps: [
      suggestions > 0 && {
        check: "suggestions" as const,
        label:
          suggestions === 1
            ? "See 1 suggestion"
            : `See ${suggestions} suggestions`,
      },
      unroutable > 0 && {
        check: "unroutable" as const,
        label:
          unroutable === 1
            ? "Assign 1 unroutable task"
            : `Assign ${unroutable} unroutable tasks`,
      },
      mismatched > 0 && {
        check: "mismatched" as const,
        label:
          mismatched === 1
            ? "Check 1 mismatched task"
            : `Check ${mismatched} mismatched tasks`,
      },
    ].filter((step) => step !== false),
    leftOver: leftOver.map(({ text }) => text),
    departments: [
      ...Array.from(departments, ([name, count]) => ({ name, open: count })).sort(
        (a, b) => b.open - a.open,
      ),
      ...(orphaned > 0 ? [{ name: "Nobody yet", open: orphaned }] : []),
    ],
    open,
  };
}
