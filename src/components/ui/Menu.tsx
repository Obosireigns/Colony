"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";

export interface MenuItem {
  id: string;
  label: string;
  /** A second, quieter line. */
  note?: string;
  /** Sits before the label, e.g. an avatar. */
  icon?: ReactNode;
}

interface MenuProps {
  /** Read out for the button and the list, e.g. "Assign Hero design". */
  label: string;
  items: MenuItem[];
  /** The current choice. It gets a tick. */
  selectedId?: string | null;
  onSelect: (id: string) => void;
  /** Lets other code move focus to the button. */
  buttonId?: string;
  buttonClassName?: string;
  /** What the button shows. */
  children: ReactNode;
}

const WIDTH = 288;
/* A list may be this tall when there is room, and this low when there isn't. */
const MAX_HEIGHT = 480;
const MIN_HEIGHT = 240;
/* About one row, to tell beforehand how much a list needs. */
const ROW = 52;
const PADDING = 6;
/* Between the button and the list. */
const GAP = 8;
const EDGE = 16;
/* Bars at the top and bottom of the screen cover about this much of it. */
const BARS = 120;

/** The space an open list may use: the screen, or the modal it is in. */
function roomAround(button: HTMLElement) {
  const area = button.closest<HTMLElement>("[data-menu-area]");
  if (!area) {
    return {
      top: BARS,
      bottom: window.innerHeight - BARS,
      right: document.documentElement.clientWidth - EDGE,
    };
  }
  const { top, bottom, right } = area.getBoundingClientRect();
  const { paddingRight } = getComputedStyle(area);
  return { top, bottom, right: right - parseFloat(paddingRight) };
}

/**
 * Scrolls a long list to the current choice, and leaves the page alone. The row
 * at its top is always whole. The one at its bottom is cut in half while there
 * is more below, because otherwise the list would look complete.
 */
function showCurrent(list: HTMLElement, current: HTMLElement) {
  if (list.scrollHeight <= list.clientHeight) return;
  const rows = Array.from(
    list.querySelectorAll<HTMLElement>("[role=menuitemradio]"),
  );
  const borders = list.offsetHeight - list.clientHeight;
  const room = list.clientHeight;
  const end = current.offsetTop + current.offsetHeight;
  const middles = rows
    .map((row) => row.offsetTop + Math.round(row.offsetHeight / 2))
    .filter((middle) => middle > end);

  /* As little scrolled as possible, and then as tall as possible. */
  for (const row of rows) {
    const top = row.offsetTop - PADDING;
    const rest = list.scrollHeight - top;
    const height =
      rest <= room
        ? rest
        : (middles.findLast((middle) => middle - top <= room) ?? 0) - top;
    if (height <= 0) continue;
    list.style.maxHeight = `${height + borders}px`;
    list.scrollTop = top;
    return;
  }
}

/**
 * A button that opens a list to choose one thing from. Enter or an arrow key
 * opens it. The arrow keys, Home and End move through it, Enter chooses, Esc
 * closes it and goes back to the button.
 */
export function Menu({
  label,
  items,
  selectedId,
  onSelect,
  buttonId,
  buttonClassName,
  children,
}: MenuProps) {
  /* Where the open list sits. Null while it is closed. */
  const [place, setPlace] = useState<{
    left: number;
    isAbove: boolean;
    height: number;
  } | null>(null);
  const generatedId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const isOpen = place !== null;

  useEffect(() => {
    if (!isOpen) return;
    const list = listRef.current;
    const first =
      list?.querySelector<HTMLElement>("[aria-checked=true]") ??
      list?.querySelector<HTMLElement>("[role=menuitemradio]");
    first?.focus({ preventScroll: true });
    if (list && first) showCurrent(list, first);
    /* A modal can be too low for the whole list, but it scrolls. */
    if (list?.closest("[data-menu-area]")) {
      list.scrollIntoView({ block: "nearest" });
    }

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setPlace(null);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  function open() {
    const button = buttonRef.current;
    if (!button) return;
    /* It can be half out of view, or still on its way after a Tab. */
    button.scrollIntoView({ block: "nearest", behavior: "instant" });
    const { left, top, bottom } = button.getBoundingClientRect();
    const room = roomAround(button);
    const roomBelow = room.bottom - bottom;
    const roomAbove = top - room.top;
    const wanted = Math.min(MAX_HEIGHT, items.length * ROW + 2 * PADDING);
    const isAbove = roomBelow < wanted + GAP && roomAbove > roomBelow;
    const available = (isAbove ? roomAbove : roomBelow) - GAP;
    setPlace({
      /* Slides left when there is no room for it on the right. */
      left: Math.min(0, room.right - WIDTH - left),
      isAbove,
      height: Math.min(wanted, Math.max(MIN_HEIGHT, available)),
    });
  }

  function close() {
    setPlace(null);
    buttonRef.current?.focus({ preventScroll: true });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      return close();
    }
    /* Tab leaves the menu, as if it were one stop. */
    if (event.key === "Tab") return close();

    const options = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("[role=menuitemradio]"),
    );
    const current = options.indexOf(document.activeElement as HTMLElement);
    const targets: Record<string, number> = {
      ArrowDown: (current + 1) % options.length,
      ArrowUp: (current - 1 + options.length) % options.length,
      Home: 0,
      End: options.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    options[next].focus();
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? generatedId : undefined}
        onClick={() => (isOpen ? setPlace(null) : open())}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          open();
        }}
        className={cn("cursor-pointer", buttonClassName)}
      >
        {children}
      </button>
      {place && (
        <div
          ref={listRef}
          id={generatedId}
          role="menu"
          aria-label={label}
          onKeyDown={handleKeyDown}
          style={{ left: place.left, width: WIDTH, maxHeight: place.height }}
          className={cn(
            "absolute z-10 overflow-y-auto overscroll-contain rounded-lg border border-border-strong bg-surface-2 p-1.5 motion-safe:transition-opacity motion-safe:duration-150 motion-safe:ease-out motion-safe:starting:opacity-0",
            place.isAbove ? "bottom-full mb-2" : "top-full mt-2",
          )}
        >
          {items.map(({ id, label: itemLabel, note, icon }) => (
            <button
              key={id}
              type="button"
              role="menuitemradio"
              aria-checked={id === selectedId}
              tabIndex={-1}
              onClick={() => {
                close();
                onSelect(id);
              }}
              className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-sm px-2.5 py-1.5 text-left transition-colors duration-150 ease-out hover:bg-surface-3 focus-visible:-outline-offset-2"
            >
              {icon}
              <span className="min-w-0 flex-1">
                <span className="type-sm block truncate">{itemLabel}</span>
                {note && (
                  <span className="type-xs block truncate text-text-secondary">
                    {note}
                  </span>
                )}
              </span>
              {id === selectedId && (
                <CheckIcon className="size-5 shrink-0 text-primary-400" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
