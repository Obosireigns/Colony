import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** One line of news above a page, until it is closed. */
export function Note({
  title,
  children,
  onClose,
  className,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-lg border-[1.5px] border-surface-3 bg-surface-1 py-3 pr-3 pl-5 ease-out motion-safe:transition-opacity motion-safe:duration-500 motion-safe:starting:opacity-0",
        className,
      )}
    >
      <p className="type-sm text-text-secondary">
        <strong className="font-semibold text-text-primary">{title}</strong>{" "}
        {children}
      </p>
      <Button
        variant="outline"
        size="sm"
        className="shrink-0"
        onClick={() => {
          onClose();
          document.getElementById("main")?.focus();
        }}
      >
        Got it
      </Button>
    </div>
  );
}
