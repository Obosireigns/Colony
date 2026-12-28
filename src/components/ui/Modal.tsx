"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { CloseIcon } from "./icons";

/** More letters than about two lines on a phone. */
const LONG_TITLE = 40;

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Small line above the title, e.g. the project name. */
  eyebrow?: string;
  /** Sits beside the title, e.g. a status badge. */
  badge?: ReactNode;
  /** Sits beside the close button, e.g. a button that edits the title. */
  action?: ReactNode;
  /** Stays in view at the bottom while the content scrolls. */
  footer?: ReactNode;
  /**
   * Where focus goes after closing. Only needed when the button that opened the
   * modal can be gone or somewhere else by then.
   */
  returnFocusTo?: () => HTMLElement | null | undefined;
  /** An element with data-autofocus gets focus first, not the close button. */
  children: ReactNode;
}

/**
 * Opens in the middle, and then keeps its top there. When something inside
 * grows, only the bottom moves, and the header stays under the pointer.
 */
function pinTop(dialog: HTMLElement) {
  dialog.style.removeProperty("--modal-top");
  const top = (window.innerHeight - dialog.offsetHeight) / 2;
  dialog.style.setProperty("--modal-top", `${Math.max(16, Math.floor(top))}px`);
}

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  badge,
  action,
  footer,
  returnFocusTo,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const returnFocus = useEffectEvent(() => returnFocusTo?.()?.focus());

  /* The browser's own <dialog> keeps keyboard focus inside, closes on Esc and
     returns focus to the button that opened it. The clean-up also closes it
     when you leave the page: Next keeps that page in memory, and a modal left
     open there would block the next one. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    /* A page without a scrollbar must not make room for one (globals.css). */
    dialog.toggleAttribute(
      "data-no-scrollbar",
      window.innerWidth === document.documentElement.clientWidth,
    );
    dialog.showModal();
    pinTop(dialog);
    const repin = () => pinTop(dialog);
    window.addEventListener("resize", repin);
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      window.removeEventListener("resize", repin);
      dialog.close();
      returnFocus();
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={(event) => {
        /* This event comes a moment late, and the modal can be open again. */
        if (!event.currentTarget.open) onClose();
      }}
      onMouseDown={(event) => {
        /* Only the dimmed area outside the panel targets the dialog itself. */
        if (event.target !== event.currentTarget) return;
        /* Otherwise the same click takes focus away again from the button that
           opened the modal. */
        event.preventDefault();
        onClose();
      }}
      className="mx-auto mt-[var(--modal-top,auto)] mb-auto max-h-[calc(100dvh-var(--modal-top,1rem)-1rem)] w-[calc(100%-2rem)] max-w-[567px] translate-y-3 overflow-hidden rounded-lg bg-surface-1 text-text-primary opacity-0 transition-[opacity,translate,overlay,display] transition-discrete duration-250 ease-out backdrop:bg-background/70 open:translate-y-0 open:opacity-100 motion-reduce:transition-none starting:open:translate-y-3 starting:open:opacity-0"
    >
      <div className="flex max-h-[calc(100dvh-var(--modal-top,1rem)-1rem)] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-surface-3 px-5 py-[30px] sm:px-[30px]">
          <div className="flex min-w-0 flex-col gap-1.5">
            {eyebrow && (
              <p className="type-base text-text-secondary">{eyebrow}</p>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2
                id={titleId}
                className={cn(
                  "min-w-0 break-words",
                  /* A long title is smaller on phones, so all of it fits. */
                  title.length > LONG_TITLE
                    ? "type-base-semibold sm:type-xl"
                    : "type-xl",
                )}
              >
                {title}
              </h2>
              {badge}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {action}
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-surface-3 bg-surface-2 text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
            >
              <CloseIcon />
            </button>
          </div>
        </header>
        <div
          data-menu-area
          className="relative min-h-0 overflow-y-auto px-5 py-[30px] sm:px-[30px]"
        >
          {children}
        </div>
        {footer && (
          <footer className="border-t border-surface-3 px-5 py-[30px] sm:px-[30px]">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}
