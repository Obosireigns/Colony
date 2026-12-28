"use client";

import { useRef, type ReactNode } from "react";
import { DashboardScreen } from "@/components/app/dashboard/DashboardScreen";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { Entrance, EntranceHeading } from "../Entrance";
import { PlanPhone, TeamPhone } from "./PhoneScreens";
import { usePhoneRise } from "./use-phone-rise";

/** Three phones that rise into view and fade out at the bottom of the section. */
export function MobileApp() {
  const sectionRef = useRef<HTMLElement>(null);
  usePhoneRise(sectionRef);

  return (
    /* The mask fades the phones out, so no flat cut shows over the orb. */
    <section
      ref={sectionRef}
      data-orb-section
      data-orb-dim
      className="relative overflow-clip mask-b-from-[calc(100%-7rem)] mask-b-to-100% px-4 lg:px-10"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 pt-24 stack:h-svh stack:grid-rows-[auto_minmax(0,1fr)] stack:pt-32 lg:grid-cols-[4fr_7fr] lg:stack:grid-rows-1 lg:stack:pt-28 deck:h-svh deck:grid-rows-[auto_minmax(0,1fr)] deck:gap-7 deck:pt-24">
        <Entrance
          name="travel"
          className="max-lg:text-center lg:self-center lg:pb-16"
        >
          <EntranceHeading
            name="travel"
            strong="with you."
            className="text-[clamp(2.5rem,4vw,4rem)] leading-[1.12] font-regular tracking-[-0.045em] text-balance deck:text-[2.25rem]"
          >
            Take Colony
          </EntranceHeading>
          <p data-entrance-text className="mt-6 max-w-[26rem] text-lg font-regular text-balance text-text-secondary max-lg:mx-auto deck:mt-3">
            Turn a brief into a plan, see what’s due, and keep work moving from
            your phone.
          </p>
          <ButtonLink href="/signup" className="mt-8 deck:mt-5">
            Start a workspace
          </ButtonLink>
        </Entrance>
        <div
          role="img"
          aria-label="Colony on a phone, with the day’s tasks on the dashboard."
          className="relative h-[27rem] overflow-hidden max-md:-mx-4 xl:-translate-x-6 stack:h-full stack:overflow-visible deck:h-full deck:overflow-visible"
        >
          {/* On phones all three are drawn smaller, so they fit side by side. */}
          <div className="contents deck:absolute deck:inset-0 deck:block deck:origin-top deck:scale-[0.68]">
            <Phone className="top-28 left-1/2 max-md:hidden deck:top-20 deck:-ml-[17.25rem] deck:block md:-ml-[24rem] lg:-ml-[21rem] xl:-ml-[24.75rem] stack:top-[24svh]">
              <PlanPhone />
            </Phone>
            <Phone className="top-0 left-1/2 z-10 -ml-[8.5rem] lg:stack:top-[5svh]">
              <DashboardScreen />
            </Phone>
            <Phone className="top-28 left-1/2 max-md:hidden deck:top-20 deck:ml-[0.25rem] deck:block md:ml-[7rem] lg:ml-[4rem] xl:ml-[7.75rem] stack:top-[24svh]">
              <TeamPhone />
            </Phone>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The screen inside is laid out 375 wide, like a real phone, then scaled. */
function Phone({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div data-phone className={cn("absolute", className)}>
      <div className="h-[37rem] w-[17rem] rounded-[2.75rem] border-[1.5px] border-border-strong bg-surface-2 p-2">
        <div className="relative size-full overflow-hidden rounded-[2.25rem] bg-background">
          <span className="absolute top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-surface-3" />
          <div
            inert
            className="h-[812px] w-[375px] origin-top-left scale-[0.675] bg-background pt-14"
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
