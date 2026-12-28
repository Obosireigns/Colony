import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage } from "@/components/app/shell/AppPage";
import { TeamPulse, TeamPulseLoading } from "@/components/app/team/TeamPulse";

export const metadata: Metadata = { title: "Team Pulse | Colony" };

export default function TeamPulsePage() {
  return (
    <AppPage
      title="Team Pulse"
      subtitle="Monitor your workload distribution, audit mismatch, and diagnose unroutable tasks."
    >
      {/* The open tab is in the address, which only the browser can read. */}
      <Suspense fallback={<TeamPulseLoading />}>
        <TeamPulse />
      </Suspense>
    </AppPage>
  );
}
