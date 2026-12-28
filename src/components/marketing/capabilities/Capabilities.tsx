"use client";

import { useRef, type CSSProperties } from "react";
import { Entrance, EntranceHeading } from "../Entrance";
import { SwipeStops } from "../SwipeStops";
import {
  ClientsScreen,
  PlanScreen,
  ProjectsScreen,
  TeamScreen,
} from "./MiniScreens";
import { useCardStack } from "./use-card-stack";

const cards = [
  {
    title: "AI Project Planning",
    text: "Turn a rough idea or client brief into a clear plan.",
    Screen: PlanScreen,
  },
  {
    title: "Projects & Phases",
    text: "See every project and phase in one place.",
    Screen: ProjectsScreen,
  },
  {
    title: "Team Workload",
    text: "Know who is busy and who has room this week.",
    Screen: TeamScreen,
  },
  {
    title: "Clients & CRM",
    text: "Keep clients next to your team’s work.",
    Screen: ClientsScreen,
  },
];

/**
 * Four cards that stack on top of each other. The section is four screens
 * tall and its content is sticky: it holds still while the page scrolls
 * behind it. On very short screens and with reduced motion, the cards are a
 * plain list.
 */
export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  useCardStack(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="features"
      data-orb-section
      data-orb-dim
      className="relative -scroll-mt-16 px-4 stack:-scroll-mt-30 stack:h-[400svh] deck:-scroll-mt-30 deck:h-[400svh] lg:px-10"
    >
      <SwipeStops count={cards.length} />
      {/* --strip is how much of each covered card stays in view. */}
      <div className="mx-auto grid max-w-[1280px] gap-12 py-24 [--strip:clamp(3.75rem,9.6svh,5.75rem)] stack:sticky stack:top-0 stack:h-svh stack:grid-cols-[4fr_5fr] stack:items-center stack:gap-8 stack:overflow-clip stack:pt-28 stack:pb-8 lg:stack:pt-32 deck:sticky deck:top-0 deck:h-svh deck:grid-rows-[auto_minmax(0,1fr)] deck:gap-6 deck:overflow-clip deck:pt-24 deck:pb-6 deck:[--strip:3.25rem]">
        <Entrance name="rise">
          <EntranceHeading
            name="rise"
            strong="one workspace."
            className="text-[clamp(2.5rem,4vw,4rem)] leading-[1.12] deck:text-[2.125rem] font-regular tracking-[-0.045em] text-balance"
          >
            Every operating surface,
          </EntranceHeading>
          <p data-entrance-text className="mt-6 max-w-[26rem] text-lg font-regular text-text-secondary deck:mt-3 deck:[@media(max-height:47rem)]:hidden">
            Plans, projects, people and clients, all connected in one place.
          </p>
        </Entrance>
        <ol
          data-card-stack
          className="grid gap-4 md:grid-cols-2 stack:relative stack:block stack:h-full stack:max-h-[46rem] stack:will-change-transform deck:relative deck:block deck:h-full deck:will-change-transform"
        >
          {cards.map(({ title, text, Screen }, index) => (
            <li
              key={title}
              data-card
              className="flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface-1 stack:absolute stack:inset-x-0 stack:top-[calc(var(--strip)*var(--place))] stack:h-[calc(100%-var(--strip)*3)] stack:will-change-transform deck:absolute deck:inset-x-0 deck:top-[calc(var(--strip)*var(--place))] deck:h-[calc(100%-var(--strip)*3)] deck:will-change-transform"
              style={{ "--place": index } as CSSProperties}
            >
              <div className="px-5 py-3.5 stack:h-(--strip) stack:shrink-0 stack:overflow-hidden deck:h-(--strip) deck:shrink-0 deck:py-2.5">
                <h3 className="type-xl">{title}</h3>
                <p className="type-sm text-text-secondary stack:[@media(max-height:47rem)]:hidden deck:hidden">
                  {text}
                </p>
              </div>
              <div
                aria-hidden
                className="mx-5 flex flex-1 flex-col overflow-hidden rounded-t-lg border border-b-0 border-border-default bg-background"
              >
                <Screen />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
