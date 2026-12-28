"use client";

import { useEffect, useRef } from "react";
import orbStill from "@/components/three/orb-still-phone.webp";

/* The picture is only a stencil here: colour shows where it has dots. The small
   file is twice as wide as the banner orb, so it stays sharp. */
const dots = { mask: `url("${orbStill.src}") center / contain no-repeat` };

const ringTurn = (halfTurns: number) =>
  `perspective(37rem) rotateY(${halfTurns * 180}deg)`;

/**
 * The orb from the website, rising from the bottom of the banner. Its ring
 * flips each time the banner says something else.
 */
export function BannerOrb({ says }: { says: string }) {
  const ringRef = useRef<HTMLDivElement>(null);
  const halfTurns = useRef(0);
  const lastSaid = useRef(says);

  useEffect(() => {
    if (lastSaid.current === says) return;
    lastSaid.current = says;
    halfTurns.current += 1;
    if (ringRef.current) {
      ringRef.current.style.transform = ringTurn(halfTurns.current);
    }
  }, [says]);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-full -right-16 -z-10 size-80 -translate-y-1/2 ease-out motion-safe:transition-[translate] motion-safe:duration-1000 motion-safe:starting:translate-y-0 @3xl:right-47.5 @3xl:size-97.5"
    >
      {/* The empty space between ball and ring runs from 48% to 64%. */}
      <div className="absolute inset-0 mask-[radial-gradient(closest-side,black_56%,transparent_56%)]">
        <div style={dots} className="size-full bg-warning-100" />
      </div>
      <div
        ref={ringRef}
        style={{ transform: ringTurn(0) }}
        className="absolute inset-0 mask-[radial-gradient(closest-side,transparent_56%,black_56%)] ease-[cubic-bezier(0.6,0,0.3,1)] motion-safe:transition-transform motion-safe:duration-1000"
      >
        <div style={dots} className="size-full bg-secondary-200" />
      </div>
    </div>
  );
}
