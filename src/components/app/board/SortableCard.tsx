import { useSortable } from "@dnd-kit/sortable";
import { useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import type { BoardItem } from "@/lib/board-places";
import { CardMark } from "./CardButton";

/**
 * A card that can be moved. While it is dragged, the list item stays behind as
 * a dashed place that shows where the card will land.
 */
export function SortableCard({
  id,
  status,
  isMarked,
  onPickUp,
  children,
}: BoardItem & {
  /** Picked up with the keyboard, or just added. */
  isMarked: boolean;
  onPickUp: (id: string) => void;
  /** Draws the card. It gets the id of the text that explains how to move it. */
  children: (describedBy: string) => ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const {
    setNodeRef,
    listeners,
    attributes,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    data: { status },
    transition: reduceMotion ? null : { duration: 200, easing: "ease-out" },
  });

  return (
    <li
      ref={setNodeRef}
      data-card={id}
      /* data-settling is set in KanbanBoard, while a dropped card glides here. */
      data-held={isDragging || undefined}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        transition,
      }}
      className="group/slot relative touch-manipulation rounded-lg -outline-offset-[1.5px] outline-primary-400 select-none [-webkit-touch-callout:none] data-held:bg-primary-400/5 data-held:outline-[1.5px] data-held:outline-dashed data-settling:bg-primary-400/5 data-settling:outline-[1.5px] data-settling:outline-dashed"
      {...listeners}
      onKeyDown={(event) => {
        if (event.key !== " " || !(event.target instanceof HTMLButtonElement)) {
          return;
        }
        event.preventDefault();
        if (!event.repeat) onPickUp(id);
      }}
      onKeyUp={(event) => {
        /* Some browsers would click the button here. Space moves, Enter opens. */
        if (event.key === " ") event.preventDefault();
      }}
    >
      <div className="group-data-held/slot:invisible group-data-settling/slot:invisible">
        {children(attributes["aria-describedby"])}
        <CardMark isShown={isMarked} />
      </div>
    </li>
  );
}
