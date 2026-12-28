import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeTone = "brand" | "danger" | "warning" | "success" | "progress" | "neutral";

const tones: Record<BadgeTone, string> = {
  brand: "bg-primary-400/10 text-primary-400",
  danger: "bg-danger-500/8 text-danger-300",
  warning: "bg-warning-500/8 text-light-warning-bg",
  success: "bg-success-500/8 text-success-400",
  progress: "bg-secondary-500/8 text-secondary-500",
  /** Nothing has happened yet. */
  neutral: "bg-surface-2 text-text-secondary",
};

export function Badge({
  tone,
  className,
  children,
}: {
  tone: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "type-label-action inline-flex items-center gap-1.5 rounded-full px-2.5 py-[5px] whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
