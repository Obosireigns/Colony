import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ErrorAnnouncer } from "./ErrorAnnouncer";

/** What every form field accepts, whichever control is inside it. */
export interface FieldText {
  label: string;
  /** "lg" is for a question that takes up a whole card. */
  labelSize?: "sm" | "lg";
  /** Sits on the right of the label, e.g. a status icon. */
  labelEnd?: ReactNode;
  hint?: string;
  /** When set, the field turns red and shows this message instead of the hint. */
  error?: string;
}

/** The label above a control and the message below it. */
export function Field({
  id,
  label,
  labelSize = "sm",
  labelEnd,
  hint,
  error,
  className,
  children,
}: FieldText & { id: string; className?: string; children: ReactNode }) {
  const message = error ?? hint;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-start justify-between gap-4">
        <label
          htmlFor={id}
          className={labelSize === "lg" ? "type-lg pb-1" : "type-sm"}
        >
          {label}
        </label>
        {labelEnd}
      </div>
      {children}
      {message && (
        <p
          id={`${id}-message`}
          className={cn(
            "type-sm",
            error ? "text-danger-300" : "text-text-secondary",
          )}
        >
          {message}
        </p>
      )}
      <ErrorAnnouncer controlId={id} error={error} />
    </div>
  );
}

/** Ties the control to its message, so a screen reader reads both. */
export function fieldAria(id: string, { hint, error }: Partial<FieldText>) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": (error ?? hint) ? `${id}-message` : undefined,
  } as const;
}

/** The box itself. The control adds its own height and padding. */
export function fieldClasses(error?: string, className?: string) {
  return cn(
    "type-base w-full rounded-md border bg-surface-2 text-text-primary transition-colors duration-200 ease-out placeholder:text-text-secondary",
    "focus-visible:outline-1 focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:text-text-disabled disabled:placeholder:text-text-disabled",
    error
      ? "border-danger-400 focus-visible:outline-danger-400"
      : "border-surface-3 focus-visible:border-primary-400",
    className,
  );
}
