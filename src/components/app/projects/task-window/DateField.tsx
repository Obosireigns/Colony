import { useId, useRef, useState } from "react";
import { CalendarIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/work-dates";

/**
 * A date that reads as text and can be changed. Behind it is the browser's own
 * date field, which shows itself while it has focus.
 *
 * A date from the calendar is saved at once. A typed one goes through half
 * dates on its way, so it waits for Enter or for leaving the field. A date that
 * can't be used is dropped, and the saved one comes back.
 */
export function DateField({
  label,
  value,
  min,
  max,
  isAllowed,
  onEdit,
  onSave,
  onRefuse,
}: {
  label: string;
  value: string;
  min: string;
  max: string;
  isAllowed: (date: string) => boolean;
  /** Somebody started to change it. */
  onEdit: () => void;
  onSave: (date: string) => void;
  onRefuse: (date: string) => void;
}) {
  const id = useId();
  /* A typed date that isn't saved yet. */
  const [draft, setDraft] = useState<string | null>(null);
  const isTyping = useRef(false);

  function change(date: string) {
    onEdit();
    if (isTyping.current || !isAllowed(date)) return setDraft(date);
    setDraft(null);
    onSave(date);
  }

  function finish() {
    isTyping.current = false;
    if (draft === null) return;
    setDraft(null);
    if (!isAllowed(draft)) return onRefuse(draft);
    if (draft !== value) onSave(draft);
  }

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="type-sm block text-text-secondary">
        {label}
      </label>
      <div className="relative flex h-11 w-40 max-w-full items-center sm:h-9">
        <input
          id={id}
          type="date"
          value={draft ?? value}
          min={min}
          max={max}
          onChange={(event) => change(event.target.value)}
          onPointerDown={() => {
            /* Opens the calendar. */
            isTyping.current = false;
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") return finish();
            if (event.key === "Escape" && draft !== null) {
              /* Gives up the typed date, and leaves the window open. */
              event.preventDefault();
              isTyping.current = false;
              return setDraft(null);
            }
            /* Space and Alt + arrow open the calendar. */
            isTyping.current =
              !event.altKey &&
              (/^\d$/.test(event.key) ||
                ["Backspace", "Delete", "ArrowUp", "ArrowDown"].includes(event.key) ||
                (isTyping.current && event.key !== " "));
          }}
          onBlur={finish}
          /* The calendar button covers all of it, so any click opens it. */
          className={cn(
            "date-input type-base peer absolute inset-0 w-full cursor-pointer appearance-none rounded-sm bg-surface-1 pl-[30px] text-left opacity-0 scheme-dark",
            "focus-within:opacity-100 focus-visible:outline-offset-0 [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full",
          )}
        />
        <CalendarIcon className="pointer-events-none relative size-6 shrink-0" />
        <span
          aria-hidden
          className="type-base pointer-events-none relative ml-1.5 truncate peer-focus-within:invisible"
        >
          {formatDate(value)}
        </span>
      </div>
    </div>
  );
}
