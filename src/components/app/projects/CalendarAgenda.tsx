import { AppIcon } from "@/components/app/icons";
import type { ProjectTask } from "@/data/projects";
import { cn } from "@/lib/cn";
import { dueState } from "@/lib/project-progress";
import { formatDay, formatRange } from "@/lib/work-dates";
import type { CalendarDay } from "./calendar-day";
import { Assignee, doneText, StatusBadge, TaskButton } from "./task-parts";

/** The calendar as a list: what is late, today, and every day with something due. */
export function CalendarAgenda({
  late,
  days,
  today,
  onOpen,
  className,
}: {
  late: ProjectTask[];
  days: CalendarDay[];
  today: string;
  onOpen: (id: string) => void;
  className?: string;
}) {
  return (
    <ol className={cn("mt-4 flex flex-col gap-5", className)}>
      {late.length > 0 && (
        <li>
          <h4 className="type-sm-semibold text-danger-300">Overdue</h4>
          <ul className={listLook}>
            {late.map((task) => (
              <AgendaTask
                key={task.id}
                task={task}
                today={today}
                onOpen={onOpen}
              />
            ))}
          </ul>
        </li>
      )}
      {days.map(({ date, tasks, milestones }) => (
        <li key={date}>
          <h4
            aria-current={date === today ? "date" : undefined}
            className="type-sm-semibold"
          >
            {date === today && <span className="text-primary-400">Today, </span>}
            <time dateTime={date}>{formatDay(date)}</time>
          </h4>
          {tasks.length + milestones.length === 0 ? (
            <p className="type-sm mt-1 text-text-secondary">Nothing due</p>
          ) : (
            <ul className={listLook}>
              {milestones.map(({ id, name }) => (
                <li key={id} className="type-sm flex gap-2 py-3 text-primary-300">
                  <AppIcon name="signpost" className="size-5 shrink-0" />
                  Milestone: {name}
                </li>
              ))}
              {tasks.map((task) => (
                <AgendaTask
                  key={task.id}
                  task={task}
                  today={today}
                  onOpen={onOpen}
                />
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}

const listLook =
  "mt-2 divide-y divide-surface-3 rounded-lg border-[1.5px] border-surface-3 bg-surface-1 px-4 py-1";

function AgendaTask({
  task,
  today,
  onOpen,
}: {
  task: ProjectTask;
  today: string;
  onOpen: (id: string) => void;
}) {
  const state = dueState(task, today);
  return (
    <li className="relative py-3">
      <p className={cn("type-sm", state === "done" && doneText)}>
        <TaskButton task={task} onOpen={onOpen} isRow />
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <StatusBadge status={task.status} />
        <Assignee memberId={task.assigneeId} isShort />
        <span
          className={cn(
            "type-sm",
            state === "overdue" ? "text-danger-300" : "text-text-secondary",
          )}
        >
          {state === "overdue" && <span className="sr-only">Overdue, </span>}
          {formatRange(task.startDate, task.dueDate)}
        </span>
      </div>
    </li>
  );
}
