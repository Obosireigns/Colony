"use client";

import { itemsIn } from "@/lib/board-places";
import { stages, type Prospect, type Stage } from "@/data/prospects";
import { cn } from "@/lib/cn";
import { countProspects } from "./count-prospects";
import { scrollSideways } from "./scroll-sideways";

/**
 * Every stage with its number of prospects. A click goes to that column. The
 * row reaches the edges of the page and scrolls sideways when it is too wide.
 */
export function StageButtons({
  prospects,
  marked,
  onChoose,
}: {
  /** Undefined until they are known. The numbers come a moment later. */
  prospects?: Prospect[];
  marked?: Stage;
  onChoose?: (stage: Stage) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Go to a stage"
      className="relative -mx-4 flex gap-3 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 [scrollbar-width:none] md:-mx-10 md:scroll-px-10 md:px-10"
    >
      {stages.map((stage) => {
        const count = prospects && itemsIn(prospects, stage).length;
        return (
          <button
            key={stage}
            type="button"
            onClick={(event) => {
              /* Brings the next buttons into view too. */
              scrollSideways(event.currentTarget, "center");
              onChoose?.(stage);
            }}
            className={cn(
              "type-base flex min-h-12 shrink-0 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] px-4 whitespace-nowrap transition-colors duration-200 ease-out focus-visible:-outline-offset-2",
              stage === marked
                ? "border-primary-400 bg-primary-400/10 text-text-primary"
                : "border-surface-3 bg-surface-1 text-text-secondary hover:bg-surface-2 hover:text-text-primary active:bg-surface-3",
            )}
          >
            {stage}
            <span className="type-xs flex h-6 min-w-6 items-center justify-center rounded-full bg-surface-2 px-1.5">
              {count !== undefined && (
                <>
                  <span
              /* A new number is a new element, so it slides in. */
              key={count}
              aria-hidden
              className="motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:ease-out motion-safe:starting:-translate-y-2 motion-safe:starting:opacity-0"
            >
              {count}
            </span>
                  <span className="sr-only">, {countProspects(count)}</span>
                </>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
