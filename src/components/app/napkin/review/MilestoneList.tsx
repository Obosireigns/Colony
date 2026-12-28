import { AppIcon } from "@/components/app/icons";
import { Card } from "@/components/ui/Card";
import type { Milestone } from "@/data/projects";
import { cn } from "@/lib/cn";
import { reveal } from "./reveal";

/** The first lines of the plan, so milestone 1 is line 1. */
export function MilestoneList({
  milestones,
  shownLines,
}: {
  milestones: Milestone[];
  shownLines: number;
}) {
  return (
    <section aria-labelledby="milestones-title">
      <h3
        id="milestones-title"
        className="type-base flex items-center gap-2 text-text-secondary uppercase"
      >
        <AppIcon name="signpost" />
        Milestones ({milestones.length})
      </h3>
      <Card size="lg" className="mt-3 max-md:px-4 md:py-2.5">
        <ol className="divide-y divide-surface-3">
          {milestones.map(({ id, name, description }, index) => (
            <li
              key={id}
              data-line={index + 1}
              className="py-3 first:pt-0 last:pb-0 md:py-5 md:first:pt-2 md:last:pb-2"
            >
              <p
                className={cn(
                  "flex flex-col gap-x-3 md:flex-row md:items-baseline",
                  reveal(index < shownLines),
                )}
              >
                <span className="text-lg font-medium tracking-tight">
                  {index + 1}. {name}
                </span>
                <span aria-hidden className="max-md:hidden">
                  -
                </span>
                <span className="type-base text-text-secondary">
                  {description}
                </span>
              </p>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
}
