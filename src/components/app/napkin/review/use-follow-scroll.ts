import { useEffect, type RefObject } from "react";
import type { Stage } from "./use-reveal";

const SCROLL_KEYS = [
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
];

/* What covers the bottom of the screen (the action bar, or the phone bar),
   plus some air. */
const COVERED = 150;

/**
 * Keeps the newest line in view while the plan is written, goes up to the first
 * tasks when they get assigned, and to the top when the plan is ready. It gives
 * up for good as soon as the user scrolls, and then isFollowingRef is false.
 */
export function useFollowScroll(
  isFollowingRef: RefObject<boolean>,
  containerRef: RefObject<HTMLElement | null>,
  stage: Stage,
  shownLines: number,
) {
  useEffect(() => {
    if (stage === "ready") return;
    const stop = () => {
      isFollowingRef.current = false;
    };
    const handleKey = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.includes(event.key)) stop();
    };
    /* Dragging the page's scrollbar is a press beside the page itself. */
    const handlePointer = (event: PointerEvent) => {
      if (event.clientX >= document.documentElement.clientWidth) stop();
    };
    const options = { passive: true };
    window.addEventListener("wheel", stop, options);
    window.addEventListener("touchmove", stop, options);
    window.addEventListener("keydown", handleKey);
    window.addEventListener("pointerdown", handlePointer);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("pointerdown", handlePointer);
    };
  }, [isFollowingRef, stage]);

  useEffect(() => {
    if (stage !== "writing" || !isFollowingRef.current) return;
    const line = containerRef.current?.querySelector(
      `[data-line="${shownLines}"]`,
    );
    if (!line) return;
    const hidden =
      line.getBoundingClientRect().bottom - (window.innerHeight - COVERED);
    if (hidden > 0) window.scrollBy({ top: hidden, behavior: "smooth" });
  }, [containerRef, isFollowingRef, stage, shownLines]);

  useEffect(() => {
    if (!isFollowingRef.current) return;
    if (stage === "assigning") {
      containerRef.current
        ?.querySelector("[data-phase]")
        ?.scrollIntoView({ block: "start", behavior: "smooth" });
    }
    if (stage === "ready") {
      isFollowingRef.current = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [containerRef, isFollowingRef, stage]);
}
