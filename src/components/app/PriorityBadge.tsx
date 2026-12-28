import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import type { Priority } from "@/data/dashboard";

const tones = {
  High: "danger",
  Medium: "warning",
  Low: "success",
} as const satisfies Record<Priority, string>;

/** How urgent a task is, in the same colours everywhere. */
export function PriorityBadge({
  priority,
  children,
}: {
  priority: Priority;
  /** Sits after the word, e.g. an arrow when it opens a menu. */
  children?: ReactNode;
}) {
  return (
    <Badge tone={tones[priority]}>
      {priority}
      {children}
    </Badge>
  );
}
