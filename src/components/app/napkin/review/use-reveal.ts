import { useEffect, useEffectEvent, useRef, useState } from "react";

const PAUSE_BEFORE_ASSIGNING = 800;
const ASSIGN_DELAY = 90;
const PAUSE_BEFORE_READY = 500;

export type Stage = "thinking" | "writing" | "assigning" | "ready";

/**
 * Plays the plan from one counter: first it shows one more line on every tick,
 * then it gives one more task to somebody.
 */
export function useReveal({
  lineCount,
  assignCount,
  lineDelay,
  isReady,
  startsWriting,
  onReady,
}: {
  lineCount: number;
  assignCount: number;
  lineDelay: number;
  /** The plan was finished before, so there is nothing to play. */
  isReady: boolean;
  /** Skips thinking. */
  startsWriting: boolean;
  onReady: () => void;
}) {
  /* 0 is thinking. */
  const [tick, setTick] = useState(startsWriting ? 1 : 0);
  const finish = useEffectEvent(onReady);
  const last = lineCount + assignCount;
  /* When the current tick was meant to start. Counting from there, not from
     when the screen was redrawn, keeps the pace the same on slow devices. */
  const plannedAt = useRef(0);

  useEffect(() => {
    if (isReady || tick === 0) return;
    let delay = lineDelay;
    if (tick >= lineCount) delay = ASSIGN_DELAY;
    if (tick === lineCount) delay = PAUSE_BEFORE_ASSIGNING;
    if (tick === last) delay = PAUSE_BEFORE_READY;

    const now = performance.now();
    const late = now - plannedAt.current;
    /* Very late means a new start, or a return from another page. */
    if (late > 1000) plannedAt.current = now;
    const wait = plannedAt.current + delay - now;

    const timer = setTimeout(() => {
      plannedAt.current += delay;
      if (tick === last) finish();
      else setTick(tick + 1);
    }, wait);
    return () => clearTimeout(timer);
  }, [tick, isReady, last, lineCount, lineDelay]);

  let stage: Stage = "thinking";
  if (tick > 0) stage = "writing";
  if (tick > 0 && tick >= lineCount) stage = "assigning";
  if (isReady) stage = "ready";

  return {
    stage,
    start: () => setTick(1),
    shownLines: isReady ? lineCount : Math.min(tick, lineCount),
    assignedCount: isReady ? assignCount : Math.max(0, tick - lineCount),
  };
}
