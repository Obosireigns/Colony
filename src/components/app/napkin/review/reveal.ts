import { cn } from "@/lib/cn";

/** A line of the plan: it keeps its place on the page before it fades in. */
export function reveal(isShown: boolean) {
  return cn(
    "motion-safe:transition-[opacity,translate,visibility] motion-safe:duration-250 motion-safe:ease-out",
    !isShown && "invisible translate-y-2 opacity-0",
  );
}
