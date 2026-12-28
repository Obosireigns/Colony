"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";
import { useBuiltForMotion } from "./use-built-for-motion";

/** Who Colony is for. Places are for phones first, then wider screens. */
const roles = [
  {
    name: "Solo Founders",
    colour: "text-primary-400",
    place: "left-[4%] top-[3%] md:left-[5%] md:top-[15%]",
  },
  {
    name: "Consultants",
    colour: "text-lavender-400",
    place: "left-[56%] top-[11%] md:left-[65.5%] md:top-[17%]",
  },
  {
    name: "Freelancers",
    colour: "text-secondary-400",
    place: "left-[16%] top-[20%] md:left-[17%] md:top-[39%]",
  },
  {
    name: "Agencies",
    colour: "text-primary-300",
    place: "left-[6%] top-[81%] md:left-[26%] md:top-[88%]",
  },
  {
    name: "Small Teams",
    colour: "text-success-400",
    place: "left-[54%] top-[74%] md:left-[69.5%] md:top-[77%]",
  },
  {
    name: "Creative Teams",
    colour: "text-warning-400",
    place: "left-[46%] top-[90%] md:right-[4%] md:left-auto md:top-[88%]",
  },
];

/**
 * "Colony, Built for" in giant type, with a label for each role. Everything is
 * sized in em from the type, so the layout keeps its shape at any size.
 */
export function BuiltFor() {
  const sectionRef = useRef<HTMLElement>(null);
  useBuiltForMotion(sectionRef);

  return (
    <section
      ref={sectionRef}
      data-orb-section
      data-orb-dim
      className="flex min-h-svh items-center justify-center overflow-x-clip pt-[4svh]"
    >
      <div className="relative h-[5.2em] w-full text-[min(22vw,13svh)] md:h-[3.2em] md:w-[5.9em] md:text-[min(16.5vw,29svh)]">
        <h2 className="absolute inset-x-6 top-1/2 -translate-y-1/2 leading-[0.92] font-medium md:inset-x-0 md:top-[0.72em] md:translate-y-0">
          <span data-line="1" className="block md:pl-[0.28em]">
            Colony,
          </span>{" "}
          <span
            data-line="2"
            className="block text-right md:pl-[1.28em] md:text-left"
          >
            Built for
          </span>
        </h2>
        <ul>
          {roles.map(({ name, colour, place }) => (
            <li key={name} data-role className={cn("absolute", place)}>
              <div data-role-pop>
                <div data-role-drift className="relative">
                  <span className="type-sm block rounded-md border border-border-default bg-surface-2 px-3.5 py-1.5 whitespace-nowrap text-text-primary">
                    {name}
                  </span>
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className={cn(
                      "absolute top-full right-full size-3.5 translate-x-1 -translate-y-0.5",
                      colour,
                    )}
                  >
                    <path
                      d="M14.5 1.5 1.5 6.6l5.6 2.3 2.3 5.6z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
