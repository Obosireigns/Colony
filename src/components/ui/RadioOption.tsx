import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

interface RadioOptionProps extends Omit<
  ComponentProps<"input">,
  "type" | "onChange"
> {
  onSelect: () => void;
  /** "card" is for options that sit on the page itself, not inside a card. */
  look?: "field" | "card";
}

/**
 * One choice drawn as a box. Behind it is a real radio button, so the arrow
 * keys move between the choices. Put the group in a <fieldset> with a <legend>
 * and give every option the same name.
 */
export function RadioOption({
  onSelect,
  look = "field",
  className,
  children,
  ...props
}: RadioOptionProps) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer border transition-colors duration-200 ease-out has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-400",
        props.checked
          ? "border-primary-400 bg-primary-400/10"
          : look === "card"
            ? "border-surface-3 bg-surface-1 hover:bg-surface-2"
            : "border-surface-3 bg-surface-2 hover:bg-surface-3",
        className,
      )}
    >
      <input type="radio" className="sr-only" onChange={onSelect} {...props} />
      {children}
    </label>
  );
}
