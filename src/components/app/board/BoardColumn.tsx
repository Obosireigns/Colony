import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useId, type ReactNode } from "react";
import type { BoardItem } from "@/lib/board-places";
import { cn } from "@/lib/cn";
import { CardMark } from "./CardButton";
import { SortableCard } from "./SortableCard";

/**
 * One status with its cards. The heading stays, the cards under it scroll. The
 * parent sets the width with --column. A card can be dropped anywhere in it.
 */
export function BoardColumn<T extends BoardItem>({
  status,
  items,
  heading: Heading,
  headingAside,
  isCountAtEnd = false,
  countText,
  emptyText,
  isMarked,
  markedIds,
  onPickUp,
  renderCard,
}: {
  status: T["status"];
  items: T[];
  heading: "h2" | "h3";
  /** Sits at the other end of the heading, e.g. a plus button. */
  headingAside?: ReactNode;
  /** The count sits at the end of the heading, not right after the name. */
  isCountAtEnd?: boolean;
  /** The count in words, for screen readers. */
  countText: (count: number) => string;
  emptyText: string;
  /** Marks the heading. When it is set at all, code can give it focus. */
  isMarked?: boolean;
  markedIds: (string | null)[];
  onPickUp: (id: string) => void;
  renderCard: (item: T, describedBy: string) => ReactNode;
}) {
  const titleId = useId();
  const { setNodeRef } = useDroppable({
    id: `column-${status}`,
    data: { status, isColumn: true },
  });

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={titleId}
      data-column={status}
      className="flex w-(--column) shrink-0 snap-start flex-col"
    >
      <div className="relative flex min-h-14 items-center justify-between rounded-lg border-[1.5px] border-surface-3 bg-surface-1 px-4">
        <Heading
          id={titleId}
          tabIndex={isMarked === undefined ? undefined : -1}
          className={cn(
            "type-base flex items-center gap-2 text-text-secondary",
            isCountAtEnd && "flex-1 justify-between",
          )}
        >
          {status}
          <span className="type-xs flex h-6 min-w-6 items-center justify-center rounded-full bg-surface-2 px-1.5">
            <span
              /* A new number is a new element, so it slides in. */
              key={items.length}
              aria-hidden
              className="motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:ease-out motion-safe:starting:-translate-y-2 motion-safe:starting:opacity-0"
            >
              {items.length}
            </span>
            <span className="sr-only">, {countText(items.length)}</span>
          </span>
        </Heading>
        {headingAside}
        {isMarked !== undefined && <CardMark isShown={isMarked} />}
      </div>
      {items.length === 0 ? (
        <p className="type-sm mt-3 flex min-h-24 items-center justify-center rounded-lg border-[1.5px] border-dashed border-border-default text-text-secondary">
          {emptyText}
        </p>
      ) : (
        /* A little wider than the cards, so the scrollbar sits between two
           columns. */
        <div className="relative mt-3 -mr-3.5 min-h-0 w-[calc(var(--column)+0.875rem)] flex-1 overflow-y-auto rounded-lg">
          <SortableContext
            id={status}
            items={items.map(({ id }) => id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="flex w-(--column) flex-col gap-3">
              {items.map((item) => (
                <SortableCard
                  key={item.id}
                  id={item.id}
                  status={item.status}
                  isMarked={markedIds.includes(item.id)}
                  onPickUp={onPickUp}
                >
                  {(describedBy) => renderCard(item, describedBy)}
                </SortableCard>
              ))}
            </ul>
          </SortableContext>
        </div>
      )}
    </section>
  );
}
