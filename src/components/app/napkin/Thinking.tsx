"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useEffectEvent } from "react";
import { AppIcon } from "@/components/app/icons";

/** The lines appear in turn while Colony AI thinks. */
export function Thinking({
  lines,
  lastLine,
  duration = 7000,
  onDone,
}: {
  lines: string[];
  /** Added later, when it takes long. */
  lastLine?: string;
  /** In milliseconds. The last line comes shortly before the end. */
  duration?: number;
  /** For a pause with a fixed length. */
  onDone?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const finish = useEffectEvent(() => onDone?.());
  /* The last line stays readable for a moment. */
  const lineDelay = (duration * 0.8) / lines.length;

  useEffect(() => {
    const timer = setTimeout(
      () => finish(),
      reduceMotion ? 300 : duration,
    );
    return () => clearTimeout(timer);
  }, [duration, reduceMotion]);

  return (
    /* Screen readers hear "Thinking…" from the status line in NapkinFlow. */
    <div aria-hidden className="flex flex-col gap-4">
      <p className="type-lg flex items-center gap-3">
        <AppIcon
          name="napkin"
          className="size-6 text-primary-400 motion-safe:animate-spin"
        />
        Thinking…
      </p>
      <ul className="flex flex-col gap-2 pl-9">
        {lines.map((line, index) => (
          <li
            key={line}
            style={{ transitionDelay: `${index * lineDelay}ms` }}
            className="type-base text-text-secondary motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-out motion-safe:starting:opacity-0"
          >
            {line}
          </li>
        ))}
        {lastLine && (
          <li className="type-base text-text-secondary motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-out motion-safe:starting:opacity-0">
            {lastLine}
          </li>
        )}
      </ul>
    </div>
  );
}
