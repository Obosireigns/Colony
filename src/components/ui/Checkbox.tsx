import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";

type CheckboxProps = Omit<ComponentProps<"input">, "type" | "onChange"> & {
  onChange: (checked: boolean) => void;
};

/** A real checkbox with its text. The whole row can be clicked. */
export function Checkbox({
  onChange,
  className,
  children,
  ...props
}: CheckboxProps) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer items-start gap-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-400",
        className,
      )}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        onChange={(event) => onChange(event.target.checked)}
        {...props}
      />
      {/* The tick draws itself: its line starts with all of it left out.
          Moved down a little, to stand in the middle of the first line. */}
      <span
        aria-hidden
        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-text-secondary text-transparent transition-colors duration-200 ease-out peer-checked:border-primary-400 peer-checked:bg-primary-400 peer-checked:text-text-on-brand [&_path]:[stroke-dasharray:1] [&_path]:[stroke-dashoffset:1] [&_path]:ease-out motion-safe:[&_path]:transition-[stroke-dashoffset] motion-safe:[&_path]:duration-300 peer-checked:[&_path]:[stroke-dashoffset:0]"
      >
        <CheckIcon className="size-3.5" />
      </span>
      {children}
    </label>
  );
}
