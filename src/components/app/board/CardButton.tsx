import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * The name on a card or in a row, as the button that opens it. Its ::after
 * covers the nearest "relative" element, so all of the card can be clicked.
 */
export function CardButton({
  isRow = false,
  ...props
}: Omit<ComponentProps<"button">, "className" | "type"> & {
  /** In a list, where the text starts at the edge of the row. */
  isRow?: boolean;
}) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      className={cn(
        "min-w-0 cursor-pointer text-left break-words [text-decoration:inherit] outline-none after:absolute after:inset-y-0 after:rounded-lg not-data-quiet:focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary-400",
        isRow ? "after:-inset-x-2" : "after:inset-x-0",
      )}
      {...props}
    />
  );
}

/** Gives focus without the ring, for after a drag. The next key brings it back. */
export function focusQuietly(button: HTMLElement) {
  button.dataset.quiet = "";
  button.focus({ preventScroll: true });
  const end = () => {
    delete button.dataset.quiet;
    document.removeEventListener("keydown", end, true);
    button.removeEventListener("blur", end);
  };
  document.addEventListener("keydown", end, true);
  button.addEventListener("blur", end);
}

/** Marks a card or row for a moment. It covers the nearest "relative" element. */
export function CardMark({
  isShown,
  isRow = false,
}: {
  isShown: boolean;
  isRow?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 rounded-lg bg-primary-400/10 outline-2 -outline-offset-2 outline-primary-400 transition-opacity duration-500 ease-out motion-reduce:transition-none",
        isRow ? "-inset-x-2" : "inset-x-0",
        !isShown && "opacity-0",
      )}
    />
  );
}
