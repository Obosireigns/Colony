import { cn } from "@/lib/cn";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Read out by screen readers, so say what the toggle controls. */
  label: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, disabled }: ToggleProps) {
  return (
    /* The button is bigger than the drawn toggle, so it is easy to tap. */
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex h-8 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span
        className={cn(
          "flex h-[12.5px] w-[25px] items-center rounded-full p-[1.5px] transition-colors duration-200 ease-out",
          checked ? "bg-primary-400" : "bg-text-tertiary",
        )}
      >
        <span
          className={cn(
            "size-[9.5px] rounded-full bg-light-surface-1 transition-transform duration-200 ease-out motion-reduce:transition-none",
            checked && "translate-x-[12.5px]",
          )}
        />
      </span>
    </button>
  );
}
