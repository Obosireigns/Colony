import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import { useReducedMotion } from "framer-motion";
import { useId, useRef, useState, type ReactNode } from "react";
import {
  itemsIn,
  placeItem,
  placeOf,
  type BoardItem,
  type Place,
} from "@/lib/board-places";
import { cn } from "@/lib/cn";
import { holdSnap } from "@/lib/hold-snap";
import { BoardColumn } from "./BoardColumn";
import { focusQuietly } from "./CardButton";
import { findPlace } from "./find-place";
import { useKeyMoves } from "./use-key-moves";

/** How long a dropped card glides to its place. */
const SETTLE = 200;

/* A click moves the mouse a little. A swipe moves before the finger has rested,
   so it still scrolls. */
const mouseOptions = { activationConstraint: { distance: 6 } };
const touchOptions = { activationConstraint: { delay: 250, tolerance: 8 } };

const measuring = { droppable: { strategy: MeasuringStrategy.Always } };
const scrollEdges = { x: 0.18, y: 0.15 };

const dropAnimation: DropAnimation = {
  duration: SETTLE,
  easing: "ease-out",
  sideEffects({ active }) {
    active.node.dataset.settling = "";
    return () => {
      delete active.node.dataset.settling;
    };
  },
};

/* The announcements are written below, once for every way to move a card. */
const silent = () => undefined;
const announcements = {
  onDragStart: silent,
  onDragOver: silent,
  onDragEnd: silent,
  onDragCancel: silent,
};

/** The button on a card. Moving a card to another column makes a new one. */
function findCardButton(root: HTMLElement | null, id: string) {
  return root?.querySelector<HTMLElement>(
    `[data-card="${CSS.escape(id)}"] button`,
  );
}

interface Held<Status extends string> {
  id: string;
  place: Place<Status>;
  by: "pointer" | "keys";
}

interface KanbanBoardProps<T extends BoardItem> {
  label: string;
  /** What a card is, in the explanation for screen readers, e.g. "task". */
  noun: string;
  /** The columns, from left to right. */
  statuses: readonly T["status"][];
  items: T[];
  nameOf: (item: T) => string;
  onMove: (id: string, place: Place<T["status"]>) => void;
  /** Read out after "Dropped …", when the drop did something more. */
  dropNote?: (item: T, status: T["status"]) => string | undefined;
  /** Without describedBy it is a picture of the card, for while it is dragged. */
  renderCard: (item: T, describedBy?: string) => ReactNode;
  /** Sits above the board. It gets the items as they are now, also mid-move. */
  renderAbove?: (items: T[]) => ReactNode;
  /** The level of the column headings on this page. */
  heading: "h2" | "h3";
  headingAside?: (status: T["status"]) => ReactNode;
  isCountAtEnd?: boolean;
  /** The count in words, e.g. "3 tasks". */
  countText: (count: number) => string;
  emptyText: Record<T["status"], string>;
  /** A card that is marked for a moment. */
  markedId?: string | null;
  /** A column that is marked for a moment. Null when there is none now. */
  markedStatus?: T["status"] | null;
  /** How fast it scrolls when a card is held at its edge. */
  scrollSpeed?: number;
  /** Four columns share the width of a laptop, instead of scrolling sideways. */
  isFitted?: boolean;
  /** The height, and how far it reaches into the space under it. */
  className: string;
}

/**
 * Columns side by side, with cards that move between them. They scroll sideways
 * in here, never the page. The board reaches the edges of the page, so a
 * cut-off column shows there is more. On phones a swipe stops at the next one.
 *
 * Cards move with a mouse, with a finger after a short press, and with the
 * keyboard. While one is held only this component knows; onMove saves it.
 */
export function KanbanBoard<T extends BoardItem>({
  label,
  noun,
  statuses,
  items,
  nameOf,
  onMove,
  dropNote,
  renderCard,
  renderAbove,
  heading,
  headingAside,
  isCountAtEnd,
  countText,
  emptyText,
  markedId = null,
  markedStatus,
  scrollSpeed = 3,
  isFitted = false,
  className,
}: KanbanBoardProps<T>) {
  const [held, setHeld] = useState<Held<T["status"]> | null>(null);
  const [message, setMessage] = useState("");
  const boardRef = useRef<HTMLDivElement>(null);
  const releaseSnap = useRef<ReturnType<typeof holdSnap> | null>(null);
  const reduceMotion = useReducedMotion();
  const sensors = useSensors(
    useSensor(MouseSensor, mouseOptions),
    useSensor(TouchSensor, touchOptions),
  );

  const item = held && items.find(({ id }) => id === held.id);
  const shown = held ? placeItem(items, held.id, held.place) : items;
  const pickedId = held?.by === "keys" ? held.id : null;

  /** "To do, position 2 of 5" */
  function describe({ status, index }: Place<T["status"]>, id: string) {
    const others = itemsIn(items, status).filter((other) => other.id !== id);
    return `${status}, position ${index + 1} of ${others.length + 1}`;
  }

  function pickUp(id: string, by: "pointer" | "keys") {
    const picked = items.find((other) => other.id === id);
    if (!picked) return;
    const place = placeOf(items, picked);
    setHeld({ id, place, by });
    setMessage(
      `Picked up ${nameOf(picked)}. ${describe(place, id)}.${
        by === "keys"
          ? " Use the arrow keys to move it, Space to drop it and Escape to put it back."
          : ""
      }`,
    );
  }

  function move(place: Place<T["status"]>) {
    if (!held) return;
    setHeld({ ...held, place });
    setMessage(`${describe(place, held.id)}.`);
  }

  function drop(place: Place<T["status"]>) {
    if (!held || !item) return;
    setHeld(null);
    const old = placeOf(items, item);
    if (old.status === place.status && old.index === place.index) {
      return setMessage(`${nameOf(item)} stays in ${describe(place, held.id)}.`);
    }
    onMove(held.id, place);
    const note =
      place.status === old.status ? undefined : dropNote?.(item, place.status);
    setMessage(
      `Dropped ${nameOf(item)} in ${describe(place, held.id)}.${note ? ` ${note}` : ""}`,
    );
  }

  function cancel() {
    if (!held || !item) return;
    setHeld(null);
    setMessage(
      `Cancelled. ${nameOf(item)} is back in ${describe(placeOf(items, item), held.id)}.`,
    );
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    const status = over?.data.current?.status;
    if (!over || !held || !status || status === held.place.status) return;
    /* Into another column: before or after the card it is over. */
    const column = itemsIn(items, status).filter(({ id }) => id !== held.id);
    const at = column.findIndex(({ id }) => id === over.id);
    const card = active.rect.current.translated;
    const isBelow =
      card !== null &&
      card.top + card.height / 2 > over.rect.top + over.rect.height / 2;
    move({ status, index: at === -1 ? column.length : at + (isBelow ? 1 : 0) });
  }

  function handleDragEnd({ over }: DragEndEvent) {
    if (!held) return;
    /* Inside a column, dnd-kit moves the cards aside and this makes it real. */
    const at = itemsIn(shown, held.place.status).findIndex(
      ({ id }) => id === over?.id,
    );
    drop(at === -1 ? held.place : { ...held.place, index: at });
    letGo(held.id);
  }

  /** After a drag, not after a move with the keyboard. */
  function letGo(id: string) {
    /* The card was hidden while it was dragged, and lost focus. It gets it back
       after settling, unless something else has it by then. */
    const giveUpAt = performance.now() + 1000;
    const giveFocus = () => {
      if (document.activeElement !== document.body) return;
      const button = findCardButton(boardRef.current, id);
      if (!button) return;
      /* A hidden button can't have focus. The glide can end a little late. */
      if (button.checkVisibility({ visibilityProperty: true })) {
        focusQuietly(button);
      } else if (performance.now() < giveUpAt) {
        requestAnimationFrame(giveFocus);
      }
    };
    setTimeout(giveFocus, reduceMotion ? 0 : SETTLE + 50);
    /* Waits for the card to be in its new place. */
    requestAnimationFrame(() => {
      const button = findCardButton(boardRef.current, id);
      releaseSnap.current?.(
        button?.closest("section"),
        reduceMotion ? 0 : SETTLE + 50,
      );
      releaseSnap.current = null;
    });
  }

  const instructionsId = useId();

  useKeyMoves({
    id: pickedId,
    place: held?.place,
    statuses,
    items,
    onMove: move,
    onDrop: () => held && drop(held.place),
    onCancel: cancel,
    focusCard(id) {
      const button = findCardButton(boardRef.current, id);
      button?.focus({ preventScroll: true });
      button?.closest("li")?.scrollIntoView({ block: "nearest", inline: "nearest" });
    },
  });

  return (
    <DndContext
      id={instructionsId}
      sensors={sensors}
      collisionDetection={findPlace}
      measuring={measuring}
      autoScroll={{ threshold: scrollEdges, acceleration: scrollSpeed }}
      accessibility={{
        restoreFocus: false,
        announcements,
        screenReaderInstructions: {
          draggable: `Press Enter to open the ${noun}. Press Space to pick it up. Then the arrow keys move it, Space drops it and Escape puts it back.`,
        },
      }}
      onDragStart={({ active }) => {
        if (boardRef.current) releaseSnap.current = holdSnap(boardRef.current);
        pickUp(String(active.id), "pointer");
      }}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        cancel();
        if (held) letGo(held.id);
      }}
    >
      {renderAbove?.(shown)}
      <div
        ref={boardRef}
        role="region"
        aria-label={label}
        /* While dragging, the page scrolls without its glide (globals.css). */
        data-dragging={held?.by === "pointer" || undefined}
        className={cn(
          "relative -mx-4 -mt-1 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 pt-1 [--column:calc(100vw-5rem)] [scrollbar-color:var(--color-border-strong)_transparent] [scrollbar-width:thin] sm:[--column:20rem] md:-mx-10 md:snap-none md:scroll-px-10 md:px-10 md:pb-2",
          isFitted
            ? "lg:gap-3 lg:[--column:clamp(14.5rem,(100%-2.25rem)/4,24.625rem)]"
            : "md:gap-6 2xl:[--column:24.625rem]",
          className,
        )}
      >
        {statuses.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            items={itemsIn(shown, status)}
            heading={heading}
            headingAside={headingAside?.(status)}
            isCountAtEnd={isCountAtEnd}
            countText={countText}
            emptyText={emptyText[status]}
            isMarked={
              markedStatus === undefined ? undefined : markedStatus === status
            }
            markedIds={[pickedId, markedId]}
            onPickUp={(id) => pickUp(id, "keys")}
            renderCard={renderCard}
          />
        ))}
      </div>
      <DragOverlay
        dropAnimation={reduceMotion ? null : dropAnimation}
        className="cursor-grabbing"
      >
        {held?.by === "pointer" && item && (
          <div className="rounded-lg shadow-xl shadow-background outline-[1.5px] -outline-offset-[1.5px] outline-text-tertiary">
            {renderCard(item)}
          </div>
        )}
      </DragOverlay>
      <p role="status" aria-live="assertive" className="sr-only">
        {message}
      </p>
    </DndContext>
  );
}
