import { AppIcon } from "@/components/app/icons";
import { cn } from "@/lib/cn";

const views = [
  { id: "list", label: "List", icon: "list" },
  { id: "kanban", label: "Kanban", icon: "kanban" },
] as const;

export type TaskView = (typeof views)[number]["id"];

/** Switches the tasks between a list and a board. Phones show the icons only. */
export function ViewToggle({
  view,
  onChange,
}: {
  view: TaskView;
  onChange: (view: TaskView) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Show tasks as"
      className="flex shrink-0 gap-1 rounded-lg sm:gap-1.5 border-[1.5px] border-surface-3 bg-surface-1 p-[4.5px]"
    >
      {views.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === view}
          onClick={() => onChange(id)}
          className={cn(
            /* The ::after reaches over the padding, for fingers. */
            "type-base relative flex h-[37px] min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-sm transition-colors duration-200 ease-out after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:-outline-offset-2 sm:px-3",
            id === view
              ? "bg-primary-400/10 text-primary-400"
              : "text-text-secondary hover:text-text-primary",
          )}
        >
          <AppIcon name={icon} />
          <span className="max-sm:sr-only">{label}</span>
        </button>
      ))}
    </div>
  );
}
