import type { ReactNode } from "react";
import { CountUp } from "@/components/app/dashboard/CountUp";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/cn";
import { projectStats } from "@/lib/project-progress";
import { formatBudget } from "@/lib/project-text";

/** The project in numbers, all counted from its tasks. */
export function ProjectStats({
  project,
  today,
}: {
  project: Project;
  today: string;
}) {
  const { done, total, percent, overdue, unassigned } = projectStats(
    project,
    today,
  );
  const { budget } = project.notes;

  return (
    <Card size="lg" className="@container max-sm:p-4 short:px-5 short:py-2.5">
      <dl className="grid grid-cols-3 gap-y-4 short:grid-cols-5 short:@max-3xl:gap-x-4 @3xl:flex">
        <Stat label="Progress" className="col-span-3 short:col-span-1">
          <span className="flex items-center gap-4">
            <CountUp value={percent} unit="%" />
            <ProgressBar value={percent} max={100} className="flex-1 @3xl:w-24 @5xl:w-32" />
          </span>
        </Stat>
        <Stat label="Tasks done">
          <CountUp value={done} />
          <span className="type-base text-text-secondary short:type-sm"> of {total}</span>
        </Stat>
        <Stat label="Overdue" tone={overdue > 0 && "text-danger-300"}>
          {overdue}
        </Stat>
        <Stat label="Unassigned" tone={unassigned > 0 && "text-warning-400"}>
          {unassigned}
        </Stat>
        {budget && (
          <Stat label="Budget" className="col-span-3 short:col-span-1">
            {formatBudget(budget)}
          </Stat>
        )}
      </dl>
    </Card>
  );
}

function Stat({
  label,
  tone,
  className,
  children,
}: {
  label: string;
  tone?: string | false;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col-reverse justify-end border-surface-3 @3xl:not-last:shrink-0 @3xl:not-last:pr-6 @3xl:not-first:border-l @3xl:not-first:pl-6 @5xl:not-last:pr-12 @5xl:not-first:pl-12",
        className,
      )}
    >
      <dt className="type-sm text-text-secondary sm:type-base short:type-xs">{label}</dt>
      <dd className={cn("type-2xl break-words sm:type-3xl short:type-xl", tone)}>
        {children}
      </dd>
    </div>
  );
}
