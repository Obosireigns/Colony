import { AppIcon, type AppIconName } from "@/components/app/icons";
import { taskStatuses, type TaskStatus } from "@/data/projects";
import { cn } from "@/lib/cn";

const icons = {
  "To do": "circleCheck",
  "In progress": "timeline",
  "In review": "eye",
  Done: "doubleCheck",
} as const satisfies Record<TaskStatus, AppIconName>;

/** Moves the task to another column, without dragging. */
export function StatusButtons({
  status,
  onChange,
}: {
  status: TaskStatus;
  onChange: (status: TaskStatus) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Status"
      className="mt-1.5 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap"
    >
      {taskStatuses.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === status}
          onClick={() => id !== status && onChange(id)}
          className={cn(
            "type-base flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-3 capitalize transition-colors duration-200 ease-out sm:min-h-[38px]",
            id === status
              ? "bg-primary-400 text-text-on-brand"
              : "bg-surface-2 text-text-secondary hover:bg-surface-3 hover:text-text-primary",
          )}
        >
          <AppIcon name={icons[id]} className="size-6 shrink-0" />
          {id}
        </button>
      ))}
    </div>
  );
}
