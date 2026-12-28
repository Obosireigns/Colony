import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { AppIcon } from "@/components/app/icons";
import { doneText, TaskButton } from "@/components/app/projects/task-parts";
import {
  BlockedSymbol,
  CommentSymbol,
  DueSymbol,
  PrioritySymbol,
} from "@/components/app/task-symbols";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import type { ProjectTask } from "@/data/projects";
import { cn } from "@/lib/cn";
import type { MyDay } from "@/lib/my-day";
import { formatNear } from "@/lib/work-dates";

/** The user's own tasks, the most urgent first. Each one can be ticked here. */
export function FocusList({
  day: { total, open, focus, isLong },
  projectHref,
  today,
  onOpen,
  onTick,
}: {
  day: MyDay;
  projectHref: string;
  today: string;
  onOpen: (id: string) => void;
  onTick: (id: string, isDone: boolean) => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const hidden = open.filter((task) => !focus.includes(task)).length;

  function tick(id: string, isDone: boolean) {
    const index = focus.findIndex((task) => task.id === id);
    /* Draws the change at once, to see if the row is still there. A more urgent
       task can take its place. Then the row that is there now gets focus. */
    flushSync(() => onTick(id, isDone));
    const list = listRef.current;
    if (!list || list.querySelector(`[data-task="${CSS.escape(id)}"]`)) return;
    const boxes = list.querySelectorAll<HTMLElement>("input");
    boxes[Math.min(index, boxes.length - 1)]?.focus();
  }

  return (
    <FocusCard
      aside={
        <Link
          href={projectHref}
          className="type-link-sm -my-3 inline-flex min-h-11 items-center gap-2 rounded-sm text-primary-400 transition-colors duration-200 ease-out hover:text-primary-300"
        >
          Open Tasks
          <AppIcon name="chevron" className="size-4" />
        </Link>
      }
    >
      {focus.length > 0 ? (
        <ul ref={listRef} className="flex flex-col gap-3">
          {focus.map((task) => (
            <FocusRow
              key={task.id}
              task={task}
              today={today}
              onOpen={onOpen}
              onTick={tick}
            />
          ))}
        </ul>
      ) : (
        <p className="type-base text-text-secondary">
          {total > 0
            ? "You’re all caught up."
            : "Tasks that are assigned to you show up here."}
        </p>
      )}
      {/* It stays while tasks are ticked, so the list keeps its height. */}
      {isLong && (
        <p className="type-sm text-text-secondary">
          {hidden > 0
            ? `And ${hidden} more open ${hidden === 1 ? "task" : "tasks"}.`
            : "No more open tasks."}
        </p>
      )}
    </FocusCard>
  );
}

export function FocusCard({
  aside,
  children,
}: {
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-3 @3xl:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="type-lg">Today’s Focus</h2>
        {aside}
      </div>
      {children}
    </Card>
  );
}

function FocusRow({
  task,
  today,
  onOpen,
  onTick,
}: {
  task: ProjectTask;
  today: string;
  onOpen: (id: string) => void;
  onTick: (id: string, isDone: boolean) => void;
}) {
  const isDone = task.status === "Done";
  const isLate = !isDone && task.dueDate < today;
  const near = formatNear(task.dueDate, today);
  const comments = task.comments?.length ?? 0;

  return (
    <li className="group/row relative flex items-start gap-3 rounded-lg bg-surface-2 px-3.5 py-3 transition-colors duration-200 ease-out hover:bg-surface-3 @xl:items-center">
      {/* The box is small, so the space around it can be clicked too. It lies on
          top of the title's button, which covers the whole row. */}
      <Checkbox
        checked={isDone}
        onChange={(checked) => onTick(task.id, checked)}
        aria-label={`Done: ${task.title}`}
        className="z-1 rounded-sm before:absolute before:-inset-3"
      />
      {/* In narrow rows the symbols stand under the title. */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 @xl:flex-row @xl:items-center @xl:gap-3">
        <h3
          className={cn(
            "type-base min-w-0 flex-1 transition-colors duration-200 ease-out",
            isDone && doneText,
          )}
        >
          <TaskButton task={task} onOpen={onOpen} />
        </h3>
        {/* They lie on top of the title's button, so that they can open. A click
            on them still opens the task. */}
        <div
          onClick={() => onOpen(task.id)}
          className="relative z-1 flex cursor-pointer items-center gap-1.5 self-start @xl:self-center"
        >
          <PrioritySymbol priority={task.priority} />
          {comments > 0 && <CommentSymbol count={comments} />}
          {task.blocker && <BlockedSymbol />}
          <DueSymbol
            isOverdue={isLate}
            isToday={!isDone && task.dueDate === today}
            label={isLate ? `Overdue, ${near}` : `Due ${near}`}
          />
        </div>
      </div>
    </li>
  );
}
