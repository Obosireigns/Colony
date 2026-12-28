"use client";

import { useEffect, useRef } from "react";

const DURATION = 700;

/** A number that counts to its new value. It starts from 0 on arrival. */
export function CountUp({ value, unit = "" }: { value: number; unit?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useEffect(() => {
    const show = (number: number) => {
      shown.current = number;
      if (ref.current) ref.current.textContent = `${number}${unit}`;
    };
    const from = shown.current;
    if (
      from === value ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      show(value);
      return;
    }

    let start: number | undefined;
    let frame = requestAnimationFrame(function step(time) {
      start ??= time;
      const left = Math.max(0, 1 - (time - start) / DURATION);
      /* Fast at first, then slower towards the end. */
      show(Math.round(from + (value - from) * (1 - left ** 3)));
      if (left > 0) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, unit]);

  /* Screen readers get the final number at once. */
  return (
    <>
      <span ref={ref} aria-hidden />
      <span className="sr-only">
        {value}
        {unit}
      </span>
    </>
  );
}
