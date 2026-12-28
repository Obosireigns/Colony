import { useEffect, useEffectEvent } from "react";
import { itemsIn, type BoardItem, type Place } from "@/lib/board-places";

interface KeyMoves<T extends BoardItem> {
  /** The card that was picked up with the keyboard, if there is one. */
  id: string | null;
  place: Place<T["status"]> | undefined;
  /** The columns, from left to right. */
  statuses: readonly T["status"][];
  items: T[];
  onMove: (place: Place<T["status"]>) => void;
  onDrop: () => void;
  onCancel: () => void;
  /** Gives focus back to the card, which can be in another column by now. */
  focusCard: (id: string) => void;
}

const steps: Partial<Record<string, [columns: number, rows: number]>> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

/**
 * Moves a picked-up card with the arrow keys: up and down in its column, left
 * and right to another one. Space, Enter or Tab drops it and Esc puts it back.
 */
export function useKeyMoves<T extends BoardItem>({
  id,
  place,
  statuses,
  items,
  onMove,
  onDrop,
  onCancel,
  focusCard,
}: KeyMoves<T>) {
  const isActive = id !== null;

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!place) return;
    if (event.key === "Tab") return onDrop();
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const step = steps[event.key];
    /* Every other key keeps its own work. */
    if (!step && !["Escape", " ", "Enter"].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();

    if (event.key === "Escape") return onCancel();
    if (!step) {
      /* Holding the key down must not pick up and drop at once. */
      if (!event.repeat) onDrop();
      return;
    }

    const status = statuses[statuses.indexOf(place.status) + step[0]];
    if (!status) return;
    const others = itemsIn(items, status).filter((item) => item.id !== id);
    const index = Math.max(0, Math.min(others.length, place.index + step[1]));
    if (status !== place.status || index !== place.index) {
      onMove({ status, index });
    }
  });
  const handlePointerDown = useEffectEvent(onDrop);

  useEffect(() => {
    if (!isActive) return;
    const onKey = (event: KeyboardEvent) => handleKeyDown(event);
    const onPointer = () => handlePointerDown();
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointer, true);
    };
  }, [isActive]);

  /* In another column the card is a new element. The clean-up also runs after
     the drop, and after Esc. */
  const focus = useEffectEvent(focusCard);
  useEffect(() => {
    if (id === null) return;
    focus(id);
    return () => focus(id);
  }, [id, place]);
}
