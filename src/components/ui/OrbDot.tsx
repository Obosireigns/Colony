import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { OrbTone } from "@/lib/logo-orbs";

/** One of the logo's glass orbs on its own, lit from the top left. */
export function OrbDot({
  tone,
  className,
  ...props
}: { tone: OrbTone } & Omit<ComponentProps<"span">, "children">) {
  return (
    <span
      aria-hidden
      className={cn("block shrink-0 rounded-full", className)}
      style={{
        background: `radial-gradient(circle at 36% 32%, var(--color-${tone}-200), var(--color-${tone}-400) 40%, var(--color-${tone}-600) 80%)`,
      }}
      {...props}
    />
  );
}
