import { AppIcon } from "@/components/app/icons";
import {
  CommentSymbol,
  DoneSymbol,
  DueSymbol,
  PrioritySymbol,
} from "@/components/app/task-symbols";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  activity,
  focusTasks,
  stats,
  type FocusTask,
} from "@/data/dashboard";
import { cn } from "@/lib/cn";
import { StatCard } from "./parts";

/**
 * The website's picture of what stands under the top bar of My Dashboard. It is
 * a still, with its own fixed sample content. The working page is MyDashboard.
 */
export function PictureContent() {
  return (
    <div className="flex flex-col gap-4 @4xl:gap-5">
      <Banner />
      <div>
        <dl className="grid grid-cols-2 gap-3 @4xl:grid-cols-4 @4xl:gap-5">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </dl>
      </div>
      <Card className="flex flex-col gap-3 @4xl:p-5">
        <div className="flex items-center justify-between pb-1">
          <h2 className="type-lg">Today’s Focus</h2>
          <span className="type-link-sm inline-flex items-center gap-2 text-primary-400">
            Open Tasks
            <AppIcon name="chevron" className="size-4" />
          </span>
        </div>
        <ul className="flex flex-col gap-3">
          {focusTasks.map((task) => (
            <TaskRow key={task.title} {...task} />
          ))}
        </ul>
      </Card>
      <ActivityFeed />
    </div>
  );
}

function Banner() {
  return (
    <div className="flex flex-col items-start gap-5 rounded-lg bg-primary-400 p-5 text-text-on-brand @4xl:flex-row @4xl:items-center @4xl:justify-between @4xl:px-8 @4xl:py-6">
      <div className="flex flex-col gap-1.5">
        <p className="type-sm-semibold">Today</p>
        <p className="type-2xl @4xl:type-3xl">Two things need you today.</p>
        <p className="type-sm @4xl:type-base">
          Start with the overdue one, then plan the rest of your day.
        </p>
      </div>
      <Button variant="dark">Plan my day</Button>
    </div>
  );
}

function TaskRow({ title, priority, due, isOverdue, isDone }: FocusTask) {
  return (
    <li className="flex items-center gap-3 rounded-lg bg-surface-2 px-3.5 py-3">
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-sm",
          isDone
            ? "bg-primary-400 text-text-on-brand"
            : "border-[1.5px] border-text-secondary",
        )}
      >
        {isDone && <AppIcon name="check" className="size-3.5" />}
      </span>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className={cn(
            "type-sm min-w-0 flex-1 @3xl:type-base",
            isDone && "text-text-secondary line-through",
          )}
        >
          {title}
        </span>
        <span className="flex gap-1.5">
          <PrioritySymbol priority={priority} />
          <DueSymbol label={due} isOverdue={isOverdue} />
        </span>
      </div>
    </li>
  );
}

function ActivityFeed() {
  return (
    <Card className="hidden flex-col gap-3 @4xl:flex @4xl:p-5">
      <h2 className="type-lg pb-1">Activity Feed</h2>
      <ul className="flex flex-col gap-3">
        {activity.map(({ person, action, task, time, status }) => (
          <li
            key={task}
            className="flex items-center gap-3 rounded-lg bg-surface-2 px-3.5 py-3"
          >
            <Avatar name={person} decorative />
            <div className="flex-1">
              <p className="type-base">
                <span className="font-semibold">{person}</span> {action} “{task}”
              </p>
              <p className="type-sm text-text-secondary">{time}</p>
            </div>
            {status === "Done" ? <DoneSymbol /> : <CommentSymbol count={1} />}
          </li>
        ))}
      </ul>
    </Card>
  );
}
