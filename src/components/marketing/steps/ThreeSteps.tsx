"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";
import { SectionHeading } from "../SectionHeading";
import { SwipeStops } from "../SwipeStops";
import { StepIcon, type StepIconName } from "./StepIcon";
import { PhoneStepLink, StepLinks } from "./StepLinks";
import { useCardFan } from "./use-card-fan";
import { useStepRelay } from "./use-step-relay";

const steps: { title: string; text: string; icon: StepIconName }[] = [
  {
    title: "Sign up and create your workspace",
    text: "Create your account and your workspace is ready for its first project.",
    icon: "workspace",
  },
  {
    title: "Submit your idea, get a full plan back",
    text: "Describe your project in plain language. Colony breaks it into milestones, phases and tasks.",
    icon: "idea",
  },
  {
    title: "Invite your team and share out the work",
    text: "Add your team and assign tasks. Colony keeps status, deadlines and workload up to date.",
    icon: "team",
  },
];

/**
 * How Colony works, in three cards. The section is two screens tall: one for
 * the fan and one for the row, which is a column on phones. Very short screens
 * and reduced motion get plain cards.
 */
export function ThreeSteps() {
  const sectionRef = useRef<HTMLElement>(null);
  useCardFan(sectionRef);
  useStepRelay(sectionRef);

  return (
    <section
      ref={sectionRef}
      data-orb-section
      data-orb-dim
      className="relative px-4 stack:h-[200svh] deck:h-[200svh] deck:overflow-x-clip lg:px-10"
    >
      {/* Links land on the second stop, where the cards sit side by side. */}
      <div
        id="how-it-works"
        className="absolute top-0 -scroll-mt-16 stack:top-[100svh] stack:-scroll-mt-30 deck:top-[100svh] deck:-scroll-mt-30"
      />
      <SwipeStops count={2} />
      <div className="mx-auto flex max-w-[1280px] flex-col justify-center gap-12 py-24 stack:sticky stack:top-0 stack:h-svh stack:gap-[6svh] stack:pt-28 stack:pb-8 deck:sticky deck:top-0 deck:h-svh deck:gap-6 deck:pt-24 deck:pb-6">
        <SectionHeading
          entrance="fill"
          strong="3 steps."
          textClassName="deck:[@media(max-height:50rem)]:hidden"
          text="Describe what you need done. Colony drafts the plan, then you and your team take it from there."
        >
          Turn your ideas into finished work in
        </SectionHeading>
        <div className="relative [--gap:4rem] [--icon-top:3.5rem] [--icon:5rem] md:[--gap:1rem] lg:[--gap:1.5rem] stack:[--icon-top:7svh] stack:[@media(max-height:47rem)]:[--icon:3.5rem] deck:max-h-[31rem] deck:min-h-0 deck:flex-1 deck:[--gap:1.5rem] deck:[--icon:3rem]">
          <ol className="grid gap-(--gap) md:grid-cols-3 deck:h-full deck:grid-rows-3">
            {steps.map(({ title, text, icon }, index) => (
              <li
                key={title}
                data-step
                /* The middle card stays in front of its neighbours. */
                className={cn(
                  "group relative stack:will-change-transform deck:min-h-0 deck:will-change-transform",
                  index === 1 && "z-10",
                )}
              >
                <div className="relative flex h-full flex-col items-center rounded-xl border border-border-default bg-surface-1 px-6 pt-(--icon-top) pb-8 text-center transition duration-300 ease-out group-hover:border-border-strong motion-safe:group-hover:-translate-y-1 stack:min-h-[min(44svh,26rem)] stack:pb-6 deck:grid deck:grid-cols-[var(--icon)_1fr] deck:content-center deck:gap-x-4 deck:px-5 deck:py-1.5 deck:text-left">
                  {/* The amber icon fades in over the plain one. */}
                  <div data-step-icon className="relative size-(--icon) shrink-0 deck:row-span-2 deck:self-center">
                    <StepIcon
                      name={icon}
                      className="size-full text-text-tertiary"
                    />
                    <div data-step-icon-lit className="absolute inset-0">
                      <StepIcon
                        name={icon}
                        className="size-full text-primary-400"
                      />
                    </div>
                  </div>
                  <h3 className="type-xl mt-6 max-w-[18rem] text-balance lg:type-2xl stack:[@media(max-height:47rem)]:mt-3 deck:mt-0 deck:self-end deck:text-lg deck:leading-snug deck:[@media(max-height:44rem)]:text-base deck:[@media(max-height:44rem)]:leading-tight">
                    {title}
                  </h3>
                  <p className="type-sm mt-3 max-w-[22rem] text-balance text-text-secondary lg:type-base deck:mt-1 deck:self-start deck:text-pretty deck:[@media(max-height:44rem)]:text-xs deck:[@media(max-height:44rem)]:leading-snug">
                    {text}
                  </p>
                </div>
                <PhoneStepLink index={index} />
              </li>
            ))}
          </ol>
          <StepLinks />
        </div>
      </div>
    </section>
  );
}
