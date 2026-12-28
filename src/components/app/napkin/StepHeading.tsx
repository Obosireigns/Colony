import type { ComponentProps, RefObject } from "react";
import { cn } from "@/lib/cn";

/** What every step is given. */
export interface StepProps {
  /** Goes on the step's StepHeading, which gets focus when the step opens. */
  headingRef: RefObject<HTMLHeadingElement | null>;
  onCancel: () => void;
}

/** It can't be tabbed to and does nothing, so it shows no focus ring. */
export function StepHeading({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2 tabIndex={-1} className={cn("outline-none", className)} {...props} />
  );
}
