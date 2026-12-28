import { AppIcon } from "@/components/app/icons";
import type { Milestone, ProjectTask } from "@/data/projects";
import { cn } from "@/lib/cn";
import { dueState } from "@/lib/project-progress";
import { formatRange } from "@/lib/work-dates";
import { weekBars, type Bar } from "./calendar-day";
import { doneText } from "./task-parts";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * The weeks under each other. A task is a bar from its first day to its last,
 * and goes on in the next week when it is longer.
 */
export function CalendarGrid({
  weeks,
  tasks,
  milestones,
  today,
  onOpen,
  className,
}: {
  weeks: (string | null)[][];
  tasks: ProjectTask[];
  milestones: Milestone[];
  today: string;
  onOpen: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-4 overflow-hidden rounded-lg border-[1.5px] border-surface-3 bg-surface-1",
        className,
      )}
    >
      <div
        aria-hidden
        className="type-sm grid grid-cols-7 py-3 text-text-secondary"
      >
        {weekdays.map((name) => (
          <span key={name} className="px-2 @5xl:px-3">
            {name}
          </span>
        ))}
      </div>
      <ol>
        {weeks.map((week) => {
          const days = week.filter((date) => date !== null);
          return (
            <Week
              key={days[0]}
              week={week}
              label={formatRange(days[0], days[days.length - 1])}
              bars={weekBars(week, tasks, milestones)}
              today={today}
              onOpen={onOpen}
            />
          );
        })}
      </ol>
    </div>
  );
}

function Week({
  week,
  label,
  bars,
  today,
  onOpen,
}: {
  week: (string | null)[];
  label: string;
  bars: Bar[];
  today: string;
  onOpen: (id: string) => void;
}) {
  return (
    <li
      aria-label={week.includes(today) ? `This week, ${label}` : label}
      className="relative border-t border-surface-3"
    >
      {/* The days are drawn behind, so a bar can cross their lines. */}
      <div aria-hidden className="absolute inset-0 grid grid-cols-7">
        {week.map((date, column) => (
          <span
            key={column}
            className={cn(
              "border-surface-3 not-first:border-l",
              /* Days of the months before and after. */
              !date && "bg-background",
            )}
          />
        ))}
      </div>
      <div
        aria-hidden
        className="relative grid grid-cols-7 px-px pt-1.5 @5xl:pt-2"
      >
        {week.map((date, column) => (
          <span key={column} className="px-1.5 @5xl:px-2">
            {date && <DayNumber date={date} isToday={date === today} />}
          </span>
        ))}
      </div>
      <ul className="relative grid min-h-16 grid-cols-7 content-start gap-y-1 pt-1.5 pb-2 @5xl:min-h-18">
        {bars.map((bar) => (
          <li
            key={bar.id}
            style={{
              gridColumn: `${bar.column + 1} / span ${bar.span}`,
              gridRow: bar.lane + 1,
            }}
            className={cn(
              "min-w-0",
              bar.isStart && "pl-1 @5xl:pl-1.5",
              bar.isEnd && "pr-1 @5xl:pr-1.5",
            )}
          >
            {bar.task ? (
              <TaskBar bar={bar} task={bar.task} today={today} onOpen={onOpen} />
            ) : (
              <span
                className={cn(
                  barLook,
                  "rounded-sm bg-primary-400/10 text-primary-300",
                )}
              >
                <AppIcon name="signpost" className={barIcon} />
                <span className="sr-only">Milestone: </span>
                {bar.name}
              </span>
            )}
          </li>
        ))}
      </ul>
    </li>
  );
}

function DayNumber({ date, isToday }: { date: string; isToday: boolean }) {
  const day = Number(date.slice(8));
  return (
    <span
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-full tabular-nums",
        isToday
          ? "type-xs-semibold bg-primary-400 text-text-on-brand"
          : "type-xs text-text-secondary",
      )}
    >
      {/* The first of a month says which month begins. */}
      {day === 1 && !isToday ? formatRange(date, date) : day}
    </span>
  );
}

/* The icon is part of the text, so a long word still gets the full width. */
const barLook = "type-xs block px-1.5 py-1 break-words";
const barIcon = "mr-1 inline size-4 align-text-bottom";

function TaskBar({
  bar,
  task,
  today,
  onOpen,
}: {
  bar: Bar;
  task: ProjectTask;
  today: string;
  onOpen: (id: string) => void;
}) {
  const state = dueState(task, today);
  return (
    <button
      type="button"
      data-task={task.id}
      aria-haspopup="dialog"
      title={task.title}
      onClick={() => onOpen(task.id)}
      className={cn(
        barLook,
        "w-full cursor-pointer text-left transition-colors duration-200 ease-out focus-visible:-outline-offset-2",
        bar.isStart && "rounded-l-sm",
        bar.isEnd && "rounded-r-sm",
        state === "overdue"
          ? "bg-danger-500/15 text-danger-300 hover:bg-danger-500/25"
          : state === "done"
            ? "bg-surface-2 hover:bg-surface-3"
            : "bg-surface-3 hover:bg-border-default",
        state === "done" && doneText,
      )}
    >
      <span className="line-clamp-2">
        {state === "overdue" && (
          <>
            <AppIcon name="alert" className={barIcon} />
            <span className="sr-only">Overdue: </span>
          </>
        )}
        {state === "done" && <span className="sr-only">Done: </span>}
        {task.title}
        <span className="sr-only">
          , {formatRange(task.startDate, task.dueDate)}
        </span>
      </span>
    </button>
  );
}
