import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

/**
 * One number, what it counts beside it, and its label above. It belongs inside a
 * <dl>. The dashboard and its picture on the website share it.
 */
export function StatCard({
  label,
  value,
  note,
  isUrgent = false,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  isUrgent?: boolean;
}) {
  return (
    <Card className="flex flex-col gap-2 max-md:px-3">
      <dt className="type-sm text-text-secondary">{label}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-2">
        <span
          className={cn(
            "type-3xl transition-colors duration-300 ease-out",
            isUrgent && "text-danger-300",
          )}
        >
          {value}
        </span>
        {note && <span className="type-sm text-text-secondary">{note}</span>}
      </dd>
    </Card>
  );
}
