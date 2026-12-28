import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { unassignedLabel } from "./review-text";

/** The totals, and what is left to do before creating the project. */
export function PlanStats({
  totals,
  unassigned,
  isReady,
  isFiltered,
  onToggleFilter,
}: {
  /** Labels in the plural, e.g. "Phases". */
  totals: { label: string; value: number }[];
  unassigned: number;
  isReady: boolean;
  isFiltered: boolean;
  onToggleFilter: () => void;
}) {
  /* While the plan is written the count is only news, so it has no colour. */
  const taskCount = totals.find(({ label }) => label === "Tasks")?.value ?? 0;
  let tone = "bg-surface-2 text-text-secondary";
  if (isReady) {
    tone =
      unassigned === 0
        ? "bg-success-500/8 text-success-400"
        : "bg-warning-500/8 text-warning-400";
  }

  let advice = "Colony AI assigns the tasks by role once the plan is written.";
  if (isReady) {
    advice =
      unassigned === 0
        ? "Everyone knows what to do. You can create the project."
        : "We recommend assigning the remaining tasks before creating the project.";
  }

  return (
    <Card size="lg">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <dl className="grid grid-cols-2 gap-y-5 sm:flex">
          {totals.map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col-reverse border-surface-3 sm:pr-6 sm:not-first:border-l sm:not-first:pl-6 2xl:w-47 2xl:first:w-34.5 2xl:not-first:pl-12"
            >
              <dt className="type-base text-text-secondary">
                {value === 1 ? label.slice(0, -1) : label}
                {/* Keeps the column as wide as with the "s". */}
                {value === 1 && (
                  <span aria-hidden className="invisible">
                    s
                  </span>
                )}
              </dt>
              <dd className="type-3xl tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p
          className={cn(
            "type-base inline-flex min-h-12 items-center gap-3 self-start rounded-full px-6 tabular-nums transition-colors duration-200 ease-out lg:self-auto",
            tone,
          )}
        >
          {isReady && <AppIcon name={unassigned === 0 ? "check" : "alert"} />}
          {taskCount === 0 ? "No tasks yet" : unassignedLabel(unassigned)}
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-4 border-t border-surface-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="type-base text-text-secondary">{advice}</p>
        <Button
          variant="outline"
          disabled={!isReady || unassigned === 0}
          onClick={onToggleFilter}
          className="shrink-0"
        >
          {isFiltered ? "Show all tasks" : "Show unassigned tasks only"}
        </Button>
      </div>
    </Card>
  );
}
