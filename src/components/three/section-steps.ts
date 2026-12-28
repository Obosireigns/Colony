import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* How long one move between sections takes, in seconds. */
const MOVE_TIME = 1.25;

/* A pause this long between wheel events means a new swipe has started. */
const NEW_SWIPE_GAP = 160;

const keySteps: Record<string, number> = {
  ArrowDown: 1,
  PageDown: 1,
  ArrowUp: -1,
  PageUp: -1,
};

/** Whether a box around the finger can still scroll in this direction. */
function canScrollInside(start: Element, distance: number) {
  for (
    let box: Element | null = start;
    box && box !== document.body;
    box = box.parentElement
  ) {
    const room = box.scrollHeight - box.clientHeight;
    if (room <= 1) continue;
    if (!/auto|scroll/.test(getComputedStyle(box).overflowY)) continue;
    if (distance > 0 ? box.scrollTop < room - 1 : box.scrollTop > 1) return true;
  }
  return false;
}

/**
 * One swipe, one section: the first movement of a swipe carries the page all
 * the way to the next section. Works for wheel, trackpad, touch and keyboard.
 * Below the last section the page scrolls normally. Returns a clean-up
 * function.
 */
export function createSectionSteps(sections: HTMLElement[]) {
  const position = { y: 0 };
  let move: gsap.core.Tween | undefined;
  let isMoving = false;
  let movedAt = 0;
  let lastWheelAt = 0;
  let lastWheelSize = 0;
  let touchStart: { x: number; y: number } | null = null;
  let lastWidth = window.innerWidth;
  /* The section the page is resting on, kept so a resize can return to it. */
  let resting: HTMLElement | undefined;
  /* Where the current move is heading. */
  let target: { section: HTMLElement | undefined; top: number } | undefined;
  let isResizing = false;

  const topOf = (section: HTMLElement) =>
    Math.round(section.getBoundingClientRect().top + window.scrollY);
  const lastTop = () => topOf(sections[sections.length - 1]);

  /* A section taller than the window must scroll normally to be read. */
  const allFit = () =>
    sections.every((section) => section.offsetHeight <= window.innerHeight + 2);
  /** Tells the scroll snap in globals.css to stay out of the way. */
  const announce = () =>
    document.documentElement.toggleAttribute("data-steps", allFit());
  const isStepping = () =>
    window.scrollY <= lastTop() + 2 &&
    !document.querySelector("dialog[open]") &&
    allFit();

  const goTo = (top: number) => {
    isMoving = true;
    const section = sections.find((item) => topOf(item) === top);
    target = { section, top };
    position.y = window.scrollY;
    move = gsap.to(position, {
      y: top,
      duration: MOVE_TIME,
      ease: "power2.inOut",
      overwrite: true,
      onUpdate: () =>
        window.scrollTo({ top: position.y, behavior: "instant" }),
      onComplete: () => {
        isMoving = false;
        movedAt = performance.now();
        resting = section;
      },
    });
  };

  /** The next stop in a direction, or undefined when there is none. */
  const findStop = (direction: number) => {
    const tops = sections.map(topOf);
    return direction > 0
      ? tops.find((top) => top > window.scrollY + 2)
      : tops.findLast((top) => top < window.scrollY - 2);
  };

  const onWheel = (event: WheelEvent) => {
    /* Ctrl + wheel is zoom, and sideways scrolling is not ours. */
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    const now = performance.now();
    const size = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 33 : 1);
    /* A trackpad keeps sending ever smaller events after the fingers lift.
       Only a pause, a clear push, or a wheel that keeps turning counts. */
    const isNewSwipe =
      now - lastWheelAt > NEW_SWIPE_GAP ||
      size > lastWheelSize * 1.6 + 12 ||
      (size >= 60 && now - movedAt > 450);
    lastWheelAt = now;
    lastWheelSize = size;

    if (!isStepping()) return;
    const stop = findStop(Math.sign(event.deltaY));
    if (isMoving || !isNewSwipe) {
      event.preventDefault();
      return;
    }
    if (stop === undefined) return;
    event.preventDefault();
    if (size > 0) goTo(stop);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable]")) return;
    let direction = keySteps[event.key];
    if (event.key === " " && !target.closest("a, button, summary")) {
      direction = event.shiftKey ? -1 : 1;
    }
    if (!direction || !isStepping()) return;
    const stop = findStop(direction);
    if (!isMoving && stop === undefined) return;
    event.preventDefault();
    if (!isMoving && stop !== undefined) goTo(stop);
  };

  const onTouchStart = (event: TouchEvent) => {
    const [finger] = event.touches;
    touchStart =
      event.touches.length === 1 && finger
        ? { x: finger.clientX, y: finger.clientY }
        : null;
  };

  const onTouchMove = (event: TouchEvent) => {
    if (!touchStart || event.touches.length > 1) return;
    if (!isStepping()) return;
    const [finger] = event.touches;
    const distance = touchStart.y - finger.clientY;
    /* A sideways swipe, or one inside a box that scrolls, is not ours. */
    if (
      !isMoving &&
      (Math.abs(touchStart.x - finger.clientX) > Math.abs(distance) ||
        canScrollInside(event.target as Element, distance))
    ) {
      touchStart = null;
      return;
    }
    const stop = findStop(Math.sign(distance));
    if (!isMoving && stop === undefined) return;
    if (event.cancelable) event.preventDefault();
    if (!isMoving && stop !== undefined && Math.abs(distance) > 12) {
      /* One move per touch, however far the finger travels. */
      touchStart = null;
      goTo(stop);
    }
  };

  /** Lines up with the nearest section, after a scrollbar drag for example. */
  const findNearest = () =>
    sections
      .map(topOf)
      .reduce((best, top) =>
        Math.abs(top - window.scrollY) < Math.abs(best - window.scrollY)
          ? top
          : best,
      );

  const onScrollEnd = () => {
    if (isMoving || isResizing) return;
    resting = undefined;
    if (!isStepping()) return;
    const nearest = findNearest();
    if (Math.abs(nearest - window.scrollY) > 2) goTo(nearest);
    else resting = sections.find((section) => topOf(section) === nearest);
  };

  /* When the window changes size, stay on the same section. */
  const onResize = () => {
    /* On phones the address bar comes and goes. ScrollTrigger skips that, so
       no refresh would follow. */
    const isOnlyBar =
      ScrollTrigger.isTouch === 1 && window.innerWidth === lastWidth;
    lastWidth = window.innerWidth;
    if (isOnlyBar) return;
    isResizing = true;
  };
  const onRefresh = () => {
    isResizing = false;
    announce();
    if (isMoving) {
      if (!target?.section || topOf(target.section) === target.top) return;
      /* The section has moved since the slide began, so go straight there. */
      move?.kill();
      isMoving = false;
      resting = target.section;
    }
    if (!allFit()) return;
    if (!resting && !isStepping()) return;
    const top = resting ? topOf(resting) : findNearest();
    window.scrollTo({ top, behavior: "instant" });
  };

  /* For browsers that don't report the end of a scroll yet. */
  let quiet: ReturnType<typeof setTimeout> | undefined;
  const onScroll = () => {
    clearTimeout(quiet);
    quiet = setTimeout(onScrollEnd, 160);
  };
  const hasScrollEnd = "onscrollend" in window;

  announce();
  const active = { passive: false } as const;
  window.addEventListener("wheel", onWheel, active);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, active);
  if (hasScrollEnd) document.addEventListener("scrollend", onScrollEnd);
  else window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  ScrollTrigger.addEventListener("refresh", onRefresh);
  /* A scroll before this code was ready can have stopped between sections. */
  if (window.scrollY > 0) onScrollEnd();

  return () => {
    move?.kill();
    clearTimeout(quiet);
    document.documentElement.removeAttribute("data-steps");
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("touchmove", onTouchMove);
    document.removeEventListener("scrollend", onScrollEnd);
    window.removeEventListener("resize", onResize);
    ScrollTrigger.removeEventListener("refresh", onRefresh);
  };
}
