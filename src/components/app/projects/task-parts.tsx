import { CardButton } from "@/components/app/board/CardButton";
import { AppIcon } from "@/components/app/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import type { ProjectTask, TaskStatus } from "@/data/projects";
import { findMember } from "@/data/team";
import { cn } from "@/lib/cn";
import { dueState, progressOf, type DueState } from "@/lib/project-progress";
import { formatDate, formatRange } from "@/lib/work-dates";

/* The small pieces of a task that the board, the list and the phases share. */

/** For the words of a finished task: struck through, but still readable. */
export const doneText =
  "text-text-secondary line-through decoration-text-tertiary";

/** The title of a task as the button that opens it, see CardButton. */
export function TaskButton({
  task,
  onOpen,
  describedBy,
  isRow = false,
}: {
  task: ProjectTask;
  onOpen: (id: string) => void;
  describedBy?: string;
  /** In a list, where the text starts at the edge of the row. */
  isRow?: boolean;
}) {
  return (
    <CardButton
      data-task={task.id}
      aria-describedby={describedBy}
      onClick={() => onOpen(task.id)}
      isRow={isRow}
    >
      {task.title}
    </CardButton>
  );
}

/**
 * The button of a task that can be seen now. Hidden tabs and closed phases have
 * one too, and moving a card makes a new one.
 */
export function findTaskButton(root: HTMLElement | null, id: string) {
  const buttons = root?.querySelectorAll<HTMLElement>(
    `[data-task="${CSS.escape(id)}"]`,
  );
  return Array.from(buttons ?? []).find(
    (button) => button.checkVisibility() && !button.closest("[inert]"),
  );
}

export function BlockedMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "type-xs flex items-center gap-1 text-danger-300",
        className,
      )}
    >
      <AppIcon name="lock" className="size-4" />
      Blocked
    </span>
  );
}

const statusTones = {
  "To do": "neutral",
  "In progress": "progress",
  "In review": "warning",
  Done: "success",
} as const satisfies Record<TaskStatus, string>;

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge tone={statusTones[status]}>{status}</Badge>;
}

const dueLooks: Record<DueState, { tone: string; note?: string }> = {
  overdue: { tone: "bg-danger-500/8 text-danger-300", note: "Overdue, " },
  soon: { tone: "bg-warning-500/8 text-warning-400", note: "Due soon, " },
  later: { tone: "bg-success-500/8 text-success-400" },
  done: { tone: "bg-surface-2 text-text-secondary" },
};

/** The due date. Its colour says how urgent it is, and so does its hidden text. */
export function DuePill({
  task,
  today,
  isShort = false,
}: {
  task: ProjectTask;
  today: string;
  /** Without the year, for narrow cards. */
  isShort?: boolean;
}) {
  const state = dueState(task, today);
  const { tone, note } = dueLooks[state];
  return (
    <span
      className={cn(
        "type-xs inline-flex min-h-7 shrink-0 items-center rounded-full whitespace-nowrap",
        isShort ? "gap-1 px-2" : "gap-1.5 px-2.5",
        tone,
      )}
    >
      {state === "overdue" && <AppIcon name="alert" className={isShort ? "size-3.5" : "size-4"} />}
      <span>
        {note && <span className="sr-only">{note}</span>}
        <time dateTime={task.dueDate}>
          {isShort
            ? formatRange(task.dueDate, task.dueDate)
            : formatDate(task.dueDate)}
        </time>
      </span>
    </span>
  );
}

/** Who has the task. Cards are narrow, so they show the first name only. */
export function Assignee({
  memberId,
  isShort = false,
}: {
  memberId: string | null;
  isShort?: boolean;
}) {
  const member = findMember(memberId);
  if (!member) {
    return (
      <span className="type-sm inline-flex min-w-0 items-center gap-1.5 align-middle text-warning-400">
        <AppIcon name="alert" className="size-6 shrink-0 p-0.5" />
        Unassigned
      </span>
    );
  }
  return (
    <span className="type-sm inline-flex min-w-0 max-w-full items-center gap-1.5 align-middle">
      <Avatar name={member.name} size="sm" decorative />
      <span className="truncate">
        {isShort ? member.name.split(" ")[0] : member.name}
      </span>
    </span>
  );
}

const RADIUS = 16;
const LENGTH = 2 * Math.PI * RADIUS;

/** How much of the subtasks is done, as a percentage in a ring. */
export function SubtaskRing({ subtasks }: Pick<ProjectTask, "subtasks">) {
  const { done, total, percent } = progressOf(subtasks);
  return (
    <span className="relative flex size-9 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        strokeWidth={2}
        aria-hidden
        className="absolute inset-0 -rotate-90"
      >
        <circle cx="18" cy="18" r={RADIUS} className="stroke-text-primary" />
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          strokeDasharray={`${(percent / 100) * LENGTH} ${LENGTH}`}
          className="stroke-primary-400 transition-[stroke-dasharray] duration-300 ease-out motion-reduce:transition-none"
        />
      </svg>
      <span aria-hidden className="type-xs-semibold">
        {/* "100%" is too wide for the ring. */}
        {percent === 100 ? (
          <AppIcon name="check" className="size-5" />
        ) : (
          `${percent}%`
        )}
      </span>
      <span className="sr-only">
        {done} of {total} subtasks done
      </span>
    </span>
  );
}
