import { cn } from "@/lib/cn";

const tones = {
  brand: "bg-primary-400",
  success: "bg-success-400",
  progress: "bg-secondary-500",
  danger: "bg-danger-400",
};

interface ProgressBarProps {
  value: number;
  max: number;
  tone?: keyof typeof tones;
  className?: string;
}

/** A thin bar. Always write the number next to it: the bar is decorative. */
export function ProgressBar({
  value,
  max,
  tone = "brand",
  className,
}: ProgressBarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "block h-1.5 overflow-hidden rounded-full bg-surface-3",
        className,
      )}
    >
      <span
        className={cn(
          "block h-full rounded-full transition-[width,background-color] duration-500 ease-out motion-reduce:transition-none", tones[tone])}
        style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
      />
    </span>
  );
}
