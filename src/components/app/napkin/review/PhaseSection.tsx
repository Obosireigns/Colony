import type { ReactNode } from "react";
import { AppIcon } from "@/components/app/icons";
import { ChevronDownIcon } from "@/components/ui/icons";
import type { ProjectPhase } from "@/data/projects";
import { cn } from "@/lib/cn";
import { countTasks } from "@/lib/project-text";
import { formatRange } from "@/lib/work-dates";
import { reveal } from "./reveal";

/** A phase as one row, which opens to show its tasks. */
export function PhaseSection({
  phase,
  number,
  taskCount,
  unassigned,
  line,
  isShown,
  isOpen,
  onToggle,
  children,
}: {
  phase: ProjectPhase;
  number: number;
  /** The tasks written so far. */
  taskCount: number;
  unassigned: number;
  line: number;
  isShown: boolean;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const titleId = `${phase.id}-title`;
  const listId = `${phase.id}-tasks`;
  const dates = formatRange(phase.startDate, phase.endDate);
  const title = `Phase ${number}: ${phase.name}`;

  return (
    <section
      aria-labelledby={titleId}
      data-phase={phase.id}
      className="border-t border-surface-3 py-1.5 md:scroll-mt-20"
    >
      <div
        data-line={line}
        className={cn("type-base text-text-secondary", reveal(isShown))}
      >
        <h3>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={listId}
            onClick={onToggle}
            className="flex min-h-14 w-full cursor-pointer items-center gap-2 rounded-sm text-left transition-colors duration-200 ease-out hover:text-text-primary max-md:items-start"
          >
            <AppIcon name="flag" className="size-6 shrink-0" />
            <span className="flex min-w-0 flex-1 flex-col gap-x-6 md:flex-row md:items-center md:justify-between">
              <span id={titleId} className="uppercase">
                {title}
              </span>
              <span className="type-sm shrink-0 tabular-nums md:type-base">
                {unassigned > 0 && (
                  <span className="text-warning-400 max-md:hidden">
                    {unassigned} unassigned ·{" "}
                  </span>
                )}
                {countTasks(taskCount)} · {dates}
                {unassigned > 0 && (
                  <span className="text-warning-400 md:hidden">
                    {" "}
                    · {unassigned} unassigned
                  </span>
                )}
              </span>
            </span>
            <ChevronDownIcon
              className={cn(
                "size-6 shrink-0 transition-transform duration-250 ease-out motion-reduce:transition-none",
                isOpen && "rotate-180",
              )}
            />
          </button>
        </h3>
      </div>
      <ul
        id={listId}
        hidden={!isOpen}
        className={cn(
          "mt-1 mb-4 flex-col gap-3 motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0",
          isOpen && "flex",
        )}
      >
        {children}
      </ul>
    </section>
  );
}
