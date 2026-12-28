import { memo, useId, useState } from "react";
import { AppIcon } from "@/components/app/icons";
import { Card } from "@/components/ui/Card";
import { ChevronDownIcon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type {
  Milestone,
  Project,
  ProjectPhase,
  ProjectTask,
} from "@/data/projects";
import { cn } from "@/lib/cn";
import { currentPhases, taskProgress } from "@/lib/project-progress";
import { formatRange } from "@/lib/work-dates";
import {
  Assignee,
  BlockedMark,
  doneText,
  DuePill,
  StatusBadge,
  TaskButton,
} from "./task-parts";

/* Moving a card on the board must not mix up the plan, so here the dates decide
   the order. */
const byDate = (a: ProjectTask, b: ProjectTask) =>
  a.startDate.localeCompare(b.startDate) || a.dueDate.localeCompare(b.dueDate);

/**
 * The phases in order. Open at first: where there is work to do now.
 * Memo: switching tabs doesn't draw it again.
 */
export const PhaseList = memo(function PhaseList({
  project,
  today,
  onOpen,
}: {
  project: Project;
  today: string;
  onOpen: (id: string) => void;
}) {
  /* Only the phases opened or closed by hand. */
  const [chosen, setChosen] = useState<Record<string, boolean>>({});

  const phases = project.phases.map((phase) => {
    const tasks = project.tasks
      .filter(({ phaseId }) => phaseId === phase.id)
      .sort(byDate);
    return { phase, tasks, progress: taskProgress(tasks) };
  });
  const current = currentPhases(project, today);

  return (
    <ol className="flex flex-col gap-4">
      {phases.map(({ phase, tasks, progress }, index) => {
        const isOpen = chosen[phase.id] ?? current.includes(phase);
        return (
          <li key={phase.id}>
            <PhaseCard
              phase={phase}
              number={index + 1}
              tasks={tasks}
              progress={progress}
              milestone={project.milestones.find(
                ({ id }) => id === phase.milestoneId,
              )}
              today={today}
              isOpen={isOpen}
              onToggle={() => setChosen({ ...chosen, [phase.id]: !isOpen })}
              onOpenTask={(id) => {
                /* Finishing its last task must not close the phase meanwhile. */
                setChosen({ ...chosen, [phase.id]: true });
                onOpen(id);
              }}
            />
          </li>
        );
      })}
    </ol>
  );
});

function PhaseCard({
  phase,
  number,
  tasks,
  progress,
  milestone,
  today,
  isOpen,
  onToggle,
  onOpenTask,
}: {
  phase: ProjectPhase;
  number: number;
  tasks: ProjectTask[];
  progress: ReturnType<typeof taskProgress>;
  milestone?: Milestone;
  today: string;
  isOpen: boolean;
  onToggle: () => void;
  onOpenTask: (id: string) => void;
}) {
  const listId = useId();

  return (
    <Card size="lg" className="@container max-md:p-4">
      {/* The whole heading opens the phase: the button's ::after covers it. */}
      <div className="group relative flex items-start gap-3 @2xl:items-center">
        <AppIcon name="flag" className="size-6 shrink-0 text-text-secondary" />
        <div className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="min-w-0">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={listId}
                onClick={onToggle}
                className="type-link-base cursor-pointer text-left outline-none after:absolute after:-inset-2 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-primary-400"
              >
                Phase {number}: {phase.name}
              </button>
            </h3>
            <p className="type-sm mt-1 flex flex-wrap gap-x-6 text-text-secondary">
              <span>{formatRange(phase.startDate, phase.endDate)}</span>
              {milestone && (
                /* Balanced lines, so the date never stands alone. */
                <span className="text-balance">
                  Leads to {milestone.name},{" "}
                  <span className="whitespace-nowrap">
                    {formatRange(milestone.date, milestone.date)}
                  </span>
                </span>
              )}
            </p>
          </div>
          <p className="type-sm flex shrink-0 items-center gap-3 text-text-secondary tabular-nums">
            <ProgressBar
              value={progress.done}
              max={Math.max(1, progress.total)}
              className="w-24"
            />
            {progress.done} of {progress.total} done
          </p>
        </div>
        <ChevronDownIcon
          className={cn(
            "size-6 shrink-0 text-text-secondary transition-[rotate,color] duration-250 ease-out group-hover:text-text-primary motion-reduce:transition-none",
            isOpen && "rotate-180",
          )}
        />
      </div>
      {/* A grid row can animate from 0 to the list's own height. */}
      <div
        id={listId}
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        {/* A little wider than the list, for the focus ring of its rows. */}
        <div className="-mx-2 overflow-hidden px-2">
          <ul className="mt-5 divide-y divide-surface-3 border-t border-surface-3">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="relative flex flex-col gap-x-6 gap-y-2.5 py-4 last:pb-2 @2xl:flex-row @2xl:items-center"
              >
                <h4
                  className={cn(
                    "type-sm min-w-0 flex-1 @2xl:type-base",
                    task.status === "Done" && doneText,
                  )}
                >
                  <TaskButton task={task} onOpen={onOpenTask} isRow />
                  {task.blocker && <BlockedMark className="mt-1" />}
                </h4>
                {/* Columns of a fixed width, so the rows line up. */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 @2xl:grid @2xl:grid-cols-[6.5rem_6.5rem_7.5rem] @2xl:justify-items-start">
                  <StatusBadge status={task.status} />
                  <Assignee memberId={task.assigneeId} isShort />
                  <DuePill task={task} today={today} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
