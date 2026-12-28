import { AppIcon } from "@/components/app/icons";
import { cn } from "@/lib/cn";

/** Shows only the tasks of the person who is signed in. */
export function MineToggle({
  isOn,
  onChange,
}: {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={() => onChange(!isOn)}
      className={cn(
        "type-base flex h-[49px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border-[1.5px] border-surface-3 px-3 whitespace-nowrap transition-colors duration-200 ease-out",
        isOn
          ? "bg-primary-400/10 text-primary-400"
          : "bg-surface-1 text-text-secondary hover:text-text-primary",
      )}
    >
      <AppIcon name="member" className="max-sm:hidden" />
      My tasks
    </button>
  );
}
