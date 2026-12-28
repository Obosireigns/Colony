import { Avatar } from "@/components/ui/Avatar";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { Project } from "@/data/projects";
import { findMember } from "@/data/team";
import { cn } from "@/lib/cn";
import { loadState, openCountOf } from "@/lib/team-load";

/** The open tasks of a few people: before the suggestions, and now. */
export function LoadChanges({
  people,
  project,
}: {
  people: { id: string; count: number }[];
  project: Project;
}) {
  return (
    <ul
      aria-label="Open tasks per person"
      className="grid grid-cols-2 gap-x-4 gap-y-3 @lg:flex @lg:flex-wrap"
    >
      {people.map(({ id, count }) => {
        const member = findMember(id);
        if (!member) return null;
        const now = openCountOf(project, id);
        const isChanged = now !== count;
        return (
          <li key={id} className="flex items-center gap-2">
            <Avatar name={member.name} size="sm" decorative />
            <span className="type-sm text-text-secondary">
              {member.name.split(" ")[0]}
            </span>
            {/* As wide as "6 → 4", so nothing moves when it changes. */}
            <span className="type-sm-semibold flex min-w-16 items-center gap-1 tabular-nums">
              <span className={cn(isChanged && "text-text-secondary")}>
                {count}
              </span>
              {isChanged && (
                <span className="flex items-center gap-1 motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:ease-out motion-safe:starting:-translate-x-1 motion-safe:starting:opacity-0">
                  <span className="sr-only">, now</span>
                  <ArrowRightIcon className="size-3.5 text-text-secondary" />
                  <span
                    className={cn(
                      loadState(now) === "Overloaded" && "text-danger-300",
                    )}
                  >
                    {now}
                  </span>
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
