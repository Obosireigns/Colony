"use client";

import { MotionConfig } from "framer-motion";
import { Tabs } from "@/components/ui/Tabs";
import { Entrance, EntranceHeading } from "../Entrance";
import { BoardDemo } from "./BoardDemo";
import { ClientsDemo } from "./ClientsDemo";
import { PlanDemo } from "./PlanDemo";
import { TeamDemo } from "./TeamDemo";

const demos = [
  { id: "plan", label: "Smart planning", content: <PlanDemo /> },
  { id: "board", label: "Project tools", content: <BoardDemo /> },
  { id: "team", label: "Team visibility", content: <TeamDemo /> },
  { id: "clients", label: "Clients & growth", content: <ClientsDemo /> },
];

/** Four small working screens. Only a click changes the tab. */
export function ProductDemo() {
  return (
    <section
      id="explore"
      data-orb-section
      data-orb-dim
      className="relative -scroll-mt-16 px-4 stack:-scroll-mt-30 deck:-scroll-mt-30 lg:px-10"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col justify-center gap-8 py-24 stack:h-svh stack:gap-[3svh] stack:overflow-clip stack:pt-28 stack:pb-6 deck:h-svh deck:gap-4 deck:overflow-clip deck:pt-24 deck:pb-4">
        <Entrance name="type" className="text-center">
          <EntranceHeading
            name="type"
            strong="in action."
            className="text-[clamp(2.25rem,3.4vw,3.5rem)] leading-[1.15] font-regular tracking-[-0.045em] text-balance deck:text-[2rem]"
          >
            See AI project management
          </EntranceHeading>
          <p data-entrance-text className="mx-auto mt-3 max-w-[44rem] text-lg font-regular text-balance text-text-secondary stack:[@media(max-height:47rem)]:hidden deck:hidden">
            Four small screens to try right here: a plan, a board, your team’s
            week and your clients.
          </p>
        </Entrance>
        {/* Animations inside turn off with the reduced-motion setting. */}
        <MotionConfig reducedMotion="user">
          {/* Tall enough for the fullest screen, and no taller. */}
          <div className="flex min-h-0 flex-1 flex-col stack:max-h-[39rem] lg:stack:max-h-[31rem] deck:max-h-[40rem]">
            <Tabs label="Product demo" items={demos} layout="fill" />
          </div>
        </MotionConfig>
      </div>
    </section>
  );
}
