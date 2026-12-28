"use client";

import { useState } from "react";
import { MAX_SEATS, plans } from "@/data/pricing";
import { cn } from "@/lib/cn";
import { FadeIn } from "../FadeIn";
import { SectionHeading } from "../SectionHeading";
import { PlanCard } from "./PlanCard";
import { SeatPicker } from "./SeatPicker";

const periods = [
  { label: "Monthly", isAnnual: false },
  { label: "Annual", isAnnual: true },
];

export function Pricing() {
  const [isAnnual, setIsAnnual] = useState(true);
  const [seats, setSeats] = useState(2);

  return (
    <section id="pricing" data-orb-section data-orb-dim data-orb-free className="-scroll-mt-10 px-4 py-14 lg:px-10">
      <div className="mx-auto max-w-[1280px]">
        <SectionHeading
          entrance="grow"
          strong="every team size."
          text="Start with the free plan and upgrade as your projects and team grow."
        >
          A plan for
        </SectionHeading>
        <FadeIn>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
            <div className="flex items-center gap-3">
              <div
                role="group"
                aria-label="Billing"
                className="flex rounded-full border border-border-strong bg-surface-1 p-1"
              >
                {periods.map((period) => (
                  <button
                    key={period.label}
                    type="button"
                    aria-pressed={period.isAnnual === isAnnual}
                    onClick={() => setIsAnnual(period.isAnnual)}
                    className={cn(
                      "type-sm h-9 cursor-pointer rounded-full px-4 transition-colors duration-200 ease-out",
                      period.isAnnual === isAnnual
                        ? "bg-text-primary text-background"
                        : "text-text-secondary hover:text-text-primary",
                    )}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
              <span className="type-sm text-text-secondary">
                2 months free
              </span>
            </div>
            <SeatPicker seats={seats} max={MAX_SEATS} onChange={setSeats} />
          </div>
        </FadeIn>
        <ul className="mt-14 grid gap-x-4 gap-y-8 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, index) => (
            <li key={plan.name}>
              <FadeIn delay={index * 0.08} className="h-full">
                <PlanCard plan={plan} seats={seats} isAnnual={isAnnual} />
              </FadeIn>
            </li>
          ))}
        </ul>
        <p className="type-sm mx-auto mt-10 max-w-[46rem] text-center text-balance text-text-secondary">
          AI capacity is a monthly allowance your whole workspace shares, so it
          goes where the work is.
        </p>
      </div>
    </section>
  );
}
