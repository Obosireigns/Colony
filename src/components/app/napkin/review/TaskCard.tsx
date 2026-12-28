import { memo, useId, useState } from "react";
import { AppIcon } from "@/components/app/icons";
import { AssignMenu } from "@/components/app/AssignMenu";
import { AvatarChip } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { ChevronDownIcon } from "@/components/ui/icons";
import type { ProjectTask } from "@/data/projects";
import { findMember, members } from "@/data/team";
import { cn } from "@/lib/cn";
import { formatRange } from "@/lib/work-dates";
import { reveal } from "./reveal";

const chip =
  "type-xs-semibold inline-flex min-h-9.5 items-center gap-1.5 rounded-full px-4";

export const assignButtonId = (taskId: string) => `assign-${taskId}`;

interface TaskCardProps {
  task: ProjectTask;
  deliverable: string;
  /** Can differ from the task's own while people are still being assigned. */
  assigneeId: string | null;
  line: number;
  isShown: boolean;
  onAssign: (task: ProjectTask, memberId: string | null) => void;
}

/** Memo: while the plan is written, only the card that changes is redrawn. */
export const TaskCard = memo(function TaskCard({
  task,
  deliverable,
  assigneeId,
  line,
  isShown,
  onAssign,
}: TaskCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const member = findMember(assigneeId);
  /* Inside a card, each row follows just after the one above it. */
  const row = (delay: string) =>
    cn(
      "motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out",
      isShown ? delay : "opacity-0",
    );

  return (
    <li data-line={line} className={reveal(isShown)}>
      <Card size="lg" className="relative max-md:p-4">
        {/* From tablets up, the subtasks button sits on the right of this. */}
        <div className="md:min-h-12 md:pr-48">
            <h4 className="type-link-base">{task.title}</h4>
            <p
              className={cn(
                "type-sm mt-1.5 flex gap-2 text-success-400",
                row("motion-safe:delay-75"),
              )}
            >
              <AppIcon name="brief" className="size-5 shrink-0" />
              Deliverable: {deliverable}
            </p>
        </div>

        <div
          className={cn(
            "mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2",
            row("motion-safe:delay-150"),
          )}
        >
          <span className={cn(chip, "bg-surface-3")}>{task.role}</span>
          <span className={cn(chip, "bg-surface-3")}>
            {formatRange(task.startDate, task.dueDate)}
          </span>
          {/* The key makes the person fade in when the task changes hands. */}
          <span
            key={assigneeId}
            className="motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0 max-md:w-full"
          >
            {member ? (
              <AvatarChip name={member.name} />
            ) : (
              <span className={cn(chip, "bg-warning-500/8 text-warning-400")}>
                <AppIcon name="alert" className="size-4" />
                Unassigned
              </span>
            )}
          </span>
          {/* On phones these two get a row of their own. */}
          <div className="flex gap-3 max-md:w-full md:contents">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              aria-label={`${task.subtasks.length} subtasks of ${task.title}`}
              onClick={() => setIsOpen(!isOpen)}
              className="flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-surface-3 px-4 text-sm leading-normal text-text-secondary transition-colors duration-200 ease-out hover:bg-surface-2 md:absolute md:top-6 md:right-6 md:min-h-12 md:gap-3 md:rounded-lg md:px-6 md:text-base"
            >
              {task.subtasks.length} subtasks
              <ChevronDownIcon
                className={cn(
                  "size-5 transition-transform duration-250 ease-out motion-reduce:transition-none",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            <AssignMenu
              buttonId={assignButtonId(task.id)}
              task={task}
              assigneeId={assigneeId}
              onAssign={(memberId) => onAssign(task, memberId)}
              buttonClassName="type-sm flex min-h-11 items-center gap-2 rounded-md border border-dashed border-border-strong px-4 text-text-secondary transition-colors duration-200 ease-out hover:bg-surface-2 md:min-h-9.5"
            >
              {!member && <AppIcon name="plus" className="size-5" />}
              {member ? "Reassign" : "Assign member"}
            </AssignMenu>
          </div>
          {!member && task.role && !members.some(({ role }) => role === task.role) && (
            <span className="type-sm text-text-secondary">
              No {task.role.toLowerCase()} in the team
            </span>
          )}
        </div>

        {/* A grid row can animate from 0 to the list's own height. */}
        <div
          id={panelId}
          inert={!isOpen}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="mt-5 border-t border-surface-3 pt-5">
              <p className="type-base text-text-secondary">
                {task.description}
              </p>
              <ul className="mt-3 flex flex-col gap-2">
                {task.subtasks.map(({ title }) => (
                  <li key={title} className="type-base flex gap-3">
                    <span
                      aria-hidden
                      className="mt-1 size-4 shrink-0 rounded-full border border-border-strong"
                    />
                    {title}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Card>
    </li>
  );
});
