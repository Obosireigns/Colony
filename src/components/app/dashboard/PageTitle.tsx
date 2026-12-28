"use client";

import { workspace } from "@/data/dashboard";
import { cn } from "@/lib/cn";
import { myDay, pendingText } from "@/lib/my-day";
import { useCurrentProject } from "@/lib/project-store";
import { useGreeting } from "@/lib/use-greeting";
import { useToday } from "@/lib/use-today";

/* Both lines keep their place from the start, and appear when the browser knows
   the time of day and the project. */
const appear =
  "motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out";

export function Greeting() {
  const greeting = useGreeting();
  return (
    <span className={cn(appear, !greeting && "opacity-0")}>
      {greeting ?? "Welcome"}, {workspace.owner}
    </span>
  );
}

/** The line under the greeting. */
export function PendingLine() {
  const project = useCurrentProject();
  const today = useToday();
  const line =
    project && today ? pendingText(myDay(project, today)) : undefined;

  return (
    <span className={cn(appear, !line && "opacity-0")}>
      {line ? (
        <>
          {line.start}
          {line.late && (
            <span className="font-medium text-danger-400">{line.late}</span>
          )}
          {line.end}
        </>
      ) : (
        "Loading your tasks"
      )}
    </span>
  );
}
