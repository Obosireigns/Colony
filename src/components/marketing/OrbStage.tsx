"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { OrbBackdrop } from "@/components/three/OrbBackdrop";
import { cn } from "@/lib/cn";

/**
 * Keeps the orb fixed on screen while the sections inside slide over it. Mark
 * each section with data-orb-section, and add data-orb-dim where its text sits
 * right on top of the orb. Swipes stop at every section, except the ones marked
 * data-orb-free: those hold more than one screen of reading and scroll freely.
 *
 * --orb is the ring's width. The hero places its tagline from it.
 */
export function OrbStage({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDimmed, setIsDimmed] = useState(false);

  /* Dim the orb once a data-orb-dim section is most of the way in, so the flip
     is seen at full brightness. The line is 30% from the top of the screen. */
  useEffect(() => {
    const sections = trackRef.current?.querySelectorAll("[data-orb-dim]") ?? [];
    const current = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) current.add(target);
          else current.delete(target);
        }
        setIsDimmed(current.size > 0);
      },
      { rootMargin: "-30% 0px -70% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative isolate [--orb:min(88vw,62svh)] md:[--orb:min(56vw,74svh)]">
      <div
        aria-hidden
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 -z-10 h-svh min-h-[560px] overflow-clip transition-opacity duration-500 ease-out",
          isDimmed && "opacity-35",
        )}
      >
        <OrbBackdrop trackRef={trackRef} />
      </div>
      <div ref={trackRef} className="relative">
        {children}
      </div>
    </div>
  );
}
