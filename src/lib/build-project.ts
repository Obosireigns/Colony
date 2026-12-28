import type { Depth, PlanContent, Scope } from "@/data/plans";
import type {
  Project,
  ProjectNotes,
  ProjectPhase,
  ProjectTask,
} from "@/data/projects";
import { findByRole } from "@/data/team";
import { workingDays } from "./work-dates";

export interface PlanInput {
  plan: PlanContent;
  startDate: string;
  endDate: string;
  depth: Depth;
  scope: Scope;
  notes?: ProjectNotes;
}

/** The phases and tasks of a plan that are part of this scope and depth. */
function phasesFor(plan: PlanContent, scope: Scope, depth: Depth) {
  const fits = ({ only }: { only?: Scope }) =>
    scope === "all" || !only || only === scope;
  return plan.phases
    .filter(fits)
    .map((phase) => ({
      ...phase,
      tasks: phase.tasks.filter(
        (task) => fits(task) && (depth === "thorough" || task.inQuick),
      ),
    }))
    .filter(({ tasks }) => tasks.length > 0);
}

/** How many deliverables a plan has. It is the same for both depths. */
export function countDeliverables(plan: PlanContent, scope: Scope) {
  const tasks = phasesFor(plan, scope, "thorough").flatMap(
    (phase) => phase.tasks,
  );
  return new Set(tasks.map(({ deliverable }) => deliverable)).size;
}

/** Turns the plan into a project with real dates. Nobody is assigned yet. */
export function buildProject({
  plan,
  startDate,
  endDate,
  depth,
  scope,
  notes = {},
}: PlanInput): Project {
  const { project, milestones, deliverables } = plan;
  const included = phasesFor(plan, scope, depth);

  /* Each phase gets its share of the working days, one after the other. In a
     very short window phases share days, but never leave the window. */
  const days = workingDays(startDate, endDate);
  const planLength = included.reduce((sum, { length }) => sum + length, 0);
  const lastDay = days.count - 1;

  const phases: Omit<ProjectPhase, "startDate" | "endDate">[] = [];
  const tasks: ProjectTask[] = [];
  let before = 0;

  for (const phase of included) {
    const first = Math.min(
      lastDay,
      Math.round((before / planLength) * days.count),
    );
    before += phase.length;
    const last = Math.max(
      first,
      Math.round((before / planLength) * days.count) - 1,
    );
    const phaseDays = last - first + 1;

    const phaseTasks = phase.tasks.map((task): ProjectTask => {
      const [from, to] = task.days;
      const start = Math.floor(((from - 1) * phaseDays) / phase.length);
      const due = Math.max(
        start,
        Math.ceil((to * phaseDays) / phase.length) - 1,
      );
      return {
        id: task.id,
        phaseId: phase.id,
        title: task.title,
        description: task.description,
        deliverableId: task.deliverable,
        role: task.role,
        priority: task.priority,
        status: "To do",
        startDate: days.at(first + start),
        dueDate: days.at(first + due),
        assigneeId: null,
        subtasks: task.subtasks.map((title) => ({ title, isDone: false })),
      };
    });

    tasks.push(...phaseTasks);
    phases.push({
      id: phase.id,
      name: phase.name,
      /* Without design work, planning leads to the first build milestone. */
      milestoneId:
        scope === "development" && phase.milestone === "design"
          ? "development"
          : phase.milestone,
    });
  }

  return withPhaseDates({
    ...project,
    origin: "napkin",
    startDate,
    endDate,
    notes,
    milestones: Object.entries(milestones)
      .filter(([id]) => phases.some((phase) => phase.milestoneId === id))
      .map(([id, milestone]) => ({ id, ...milestone, date: endDate })),
    deliverables: Object.entries(deliverables)
      .filter(([id]) => tasks.some((task) => task.deliverableId === id))
      .map(([id, title]) => ({ id, title })),
    phases: phases.map((phase) => ({ ...phase, startDate, endDate })),
    tasks,
  });
}

/**
 * Works out when phases and milestones start and end from the tasks in them. A
 * phase without tasks keeps the dates it had.
 */
export function withPhaseDates(project: Project): Project {
  /* This kind of date sorts correctly as text. */
  const phases = project.phases.map((phase) => {
    const tasks = project.tasks.filter(({ phaseId }) => phaseId === phase.id);
    return {
      ...phase,
      startDate:
        tasks.map(({ startDate }) => startDate).sort()[0] ?? phase.startDate,
      endDate: tasks.map(({ dueDate }) => dueDate).sort().at(-1) ?? phase.endDate,
    };
  });
  return {
    ...project,
    phases,
    milestones: project.milestones.map((milestone) => ({
      ...milestone,
      date:
        phases
          .filter(({ milestoneId }) => milestoneId === milestone.id)
          .map(({ endDate }) => endDate)
          .sort()
          .at(-1) ?? milestone.date,
    })),
  };
}

/** Gives every task to the person with its role. Without one it stays open. */
export function assignByRole(project: Project): Project {
  return {
    ...project,
    tasks: project.tasks.map((task) => ({
      ...task,
      assigneeId: findByRole(task.role)?.id ?? null,
    })),
  };
}
