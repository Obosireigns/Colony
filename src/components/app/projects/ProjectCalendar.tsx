import { memo, useId, useRef, useState } from "react";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import type { Project } from "@/data/projects";
import { dueState } from "@/lib/project-progress";
import {
  addDays,
  addMonths,
  formatMonth,
  monthOf,
  monthWeeks,
  weeksFrom,
} from "@/lib/work-dates";
import { CalendarAgenda } from "./CalendarAgenda";
import { CalendarGrid } from "./CalendarGrid";
import type { CalendarDay } from "./calendar-day";

/** How many weeks it shows at first. */
const WEEKS = 5;

/**
 * Every task and milestone. It opens on the weeks around today, and the arrows
 * go through the months.
 * Memo: switching tabs doesn't draw it again.
 */
export const ProjectCalendar = memo(function ProjectCalendar({
  project,
  today,
  onOpen,
}: {
  project: Project;
  today: string;
  onOpen: (id: string) => void;
}) {
  const { startDate, endDate, tasks, milestones } = project;
  const isRunning = startDate <= today && today <= endDate;
  const home = isRunning ? today : startDate;
  /* Null until a month is chosen: then it shows the weeks around today. */
  const [month, setMonth] = useState<string | null>(null);
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);

  /* Last week comes first, because something can be late since then. */
  const lastWeek = addDays(home, -7);
  const weeks = month
    ? monthWeeks(month)
    : weeksFrom(isRunning && lastWeek > startDate ? lastWeek : home, WEEKS);
  const dates = weeks.flat().filter((date) => date !== null);
  const first = dates[0];
  const last = dates[dates.length - 1];
  const isShown = (from: string, to = from) => from <= last && to >= first;
  const isEmpty =
    !tasks.some((task) => isShown(task.startDate, task.dueDate)) &&
    !milestones.some(({ date }) => isShown(date));

  /* The list for narrow screens begins with today, after anything late. */
  const listStart = month || !isRunning ? first : today;
  const late = month
    ? []
    : tasks.filter((task) => dueState(task, today) === "overdue");
  const days = new Map<string, CalendarDay>();
  const dayOf = (date: string) => {
    const day = days.get(date) ?? { date, tasks: [], milestones: [] };
    days.set(date, day);
    return day;
  };
  const isListed = (date: string) => date >= listStart && date <= last;
  /* Today is in the list even when nothing is due, to show where you are. */
  if (isListed(today)) dayOf(today);
  for (const milestone of milestones) {
    if (isListed(milestone.date)) {
      dayOf(milestone.date).milestones.push(milestone);
    }
  }
  for (const task of tasks) {
    if (isListed(task.dueDate) && !late.includes(task)) {
      dayOf(task.dueDate).tasks.push(task);
    }
  }

  const months = [...new Set([monthOf(listStart), monthOf(last)])];

  return (
    <section aria-labelledby={titleId} className="@container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3
          ref={titleRef}
          id={titleId}
          tabIndex={-1}
          aria-live="polite"
          className="type-lg"
        >
          {/* Two months go without their year, to fit beside the arrows. */}
          {months.length === 1
            ? formatMonth(months[0])
            : months.map((name) => formatMonth(name).split(" ")[0]).join(" – ")}
        </h3>
        <div className="flex gap-2">
          {month && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setMonth(null);
                /* This button is gone now. */
                titleRef.current?.focus({ preventScroll: true });
              }}
              className="max-md:min-h-11"
            >
              {isRunning ? "Today" : "Project start"}
            </Button>
          )}
          <MonthButton
            label="Previous month"
            isBack
            onClick={() =>
              setMonth(month ? addMonths(month, -1) : monthOf(home))
            }
          />
          <MonthButton
            label="Next month"
            onClick={() => setMonth(addMonths(month ?? monthOf(home), 1))}
          />
        </div>
      </div>
      {isEmpty && (
        <p className="type-base mt-4 text-text-secondary">
          Nothing is planned this month.
        </p>
      )}
      {/* Seven columns need room. Narrower screens list the days instead. */}
      <CalendarGrid
        weeks={weeks}
        tasks={tasks}
        milestones={milestones}
        today={today}
        onOpen={onOpen}
        className="hidden @2xl:block"
      />
      <CalendarAgenda
        late={late}
        days={[...days.values()].sort((a, b) => (a.date < b.date ? -1 : 1))}
        today={today}
        onOpen={onOpen}
        className="@2xl:hidden"
      />
    </section>
  );
});

function MonthButton({
  label,
  isBack = false,
  onClick,
}: {
  label: string;
  isBack?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-11 cursor-pointer items-center justify-center rounded-lg border border-border-default bg-surface-1 transition-colors duration-200 ease-out hover:bg-surface-2 active:bg-surface-3 md:size-[41px]"
    >
      <AppIcon
        name="chevron"
        className={isBack ? "size-5 rotate-180" : "size-5"}
      />
    </button>
  );
}
