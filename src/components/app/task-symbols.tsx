import type { AppIconName } from "@/components/app/icons";
import { SymbolTag } from "@/components/ui/SymbolTag";
import type { Priority } from "@/data/dashboard";

/* What is going on with a task, as symbols that open into words. A task can have
   several of them side by side. */

const priorityIcons = {
  High: "priorityHigh",
  Medium: "priorityMedium",
  Low: "priorityLow",
} as const satisfies Record<Priority, AppIconName>;

export function PrioritySymbol({ priority }: { priority: Priority }) {
  return (
    <SymbolTag icon={priorityIcons[priority]} label={`${priority} priority`} />
  );
}

export function BlockedSymbol() {
  return <SymbolTag icon="lock" label="Blocked" tone="danger" />;
}

export function CommentSymbol({ count }: { count: number }) {
  return (
    <SymbolTag
      icon="comment"
      label={count === 1 ? "1 comment" : `${count} comments`}
    />
  );
}

export function DoneSymbol() {
  return <SymbolTag icon="check" label="Done" />;
}

export function DueSymbol({
  label,
  isOverdue = false,
  isToday = false,
}: {
  label: string;
  isOverdue?: boolean;
  isToday?: boolean;
}) {
  return (
    <SymbolTag
      icon={isOverdue ? "alert" : "timeline"}
      label={label}
      tone={isOverdue ? "danger" : isToday ? "bright" : "quiet"}
    />
  );
}
