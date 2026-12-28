import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DashboardLoading,
  MyDashboard,
} from "@/components/app/dashboard/MyDashboard";
import { Greeting, PendingLine } from "@/components/app/dashboard/PageTitle";
import { WelcomeNote } from "@/components/app/dashboard/WelcomeNote";
import { AppPage } from "@/components/app/shell/AppPage";

export const metadata: Metadata = { title: "My Dashboard | Colony" };

export default function DashboardPage() {
  return (
    <AppPage title={<Greeting />} subtitle={<PendingLine />}>
      <WelcomeNote />
      {/* The open task is in the address, which only the browser can read. */}
      <Suspense fallback={<DashboardLoading />}>
        <MyDashboard />
      </Suspense>
    </AppPage>
  );
}
