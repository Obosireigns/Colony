import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const sizes = {
  /** Task and number cards inside the app. */
  sm: "border-[1.5px] p-4",
  /** Bigger panels that hold a whole form or list. */
  lg: "border p-6",
};

interface CardProps extends ComponentProps<"div"> {
  size?: keyof typeof sizes;
}

export function Card({ size = "sm", className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border-surface-3 bg-surface-1",
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
