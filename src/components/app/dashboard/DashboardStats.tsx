import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Project } from "@/data/projects";
import type { MyDay } from "@/lib/my-day";
import { projectStats } from "@/lib/project-progress";
import { countTasks } from "@/lib/project-text";
import { CountUp } from "./CountUp";
import { StatCard } from "./parts";

/** The whole project in one number, and the user's own tasks in three. */
export function DashboardStats({
  day: { total, done, inProgress, overdue },
  project,
  today,
}: {
  day: MyDay;
  project: Project;
  today: string;
}) {
  const progress = projectStats(project, today);
  return (
    <StatGrid
      progress={progress}
      values={[
        { value: <CountUp value={done} />, note: `of ${total}` },
        { value: <CountUp value={inProgress} />, note: nameTasks(inProgress) },
        {
          value: <CountUp value={overdue} />,
          note: nameTasks(overdue),
          isUrgent: overdue > 0,
        },
      ]}
    />
  );
}

/** The word after a number that has been written already. */
const nameTasks = (count: number) => (count === 1 ? "task" : "tasks");

const labels = ["Your tasks done", "Yours in progress", "Yours overdue"];

/**
 * The project comes first and has the most room, then the user's own tasks.
 * Without values only the labels are there, each in its final place.
 */
export function StatGrid({
  progress,
  values,
}: {
  progress?: { done: number; total: number; percent: number };
  values?: { value: ReactNode; note: string; isUrgent?: boolean }[];
}) {
  return (
    <dl className="grid grid-cols-3 gap-3 @3xl:grid-cols-[2fr_1fr_1fr_1fr] @3xl:gap-6">
      <Card className="col-span-3 flex flex-col gap-2 @3xl:col-span-1">
        <dt className="type-sm text-text-secondary">Team progress</dt>
        <dd className="flex flex-wrap items-baseline gap-x-2">
          <span className="type-3xl">
            {progress ? <CountUp value={progress.percent} unit="%" /> : "\u00a0"}
          </span>
          {progress && (
            <span className="type-sm text-text-secondary">
              {progress.done} of {countTasks(progress.total)}
            </span>
          )}
          <ProgressBar
            value={progress?.done ?? 0}
            max={progress?.total || 1}
            className="ml-auto w-2/5 self-center"
          />
        </dd>
      </Card>
      {labels.map((label, index) => (
        <StatCard
          key={label}
          label={label}
          value={values?.[index].value ?? "\u00a0"}
          note={values?.[index].note}
          isUrgent={values?.[index].isUrgent}
        />
      ))}
    </dl>
  );
}
