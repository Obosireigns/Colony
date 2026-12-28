import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A menu item or button that has no page yet. It is a little dimmed, is announced
 * as unavailable, and can't be clicked or tabbed to.
 */
export function Unavailable({
  role = "link",
  className,
  children,
}: {
  /** "button" for something that would act on this page. */
  role?: "link" | "button";
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      role={role}
      aria-disabled="true"
      className={cn("cursor-default text-text-secondary/75", className)}
    >
      {children}
    </span>
  );
}
