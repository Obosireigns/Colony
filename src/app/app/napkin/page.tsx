import type { Metadata } from "next";
import { NapkinFlow } from "@/components/app/napkin/NapkinFlow";
import { AppPage } from "@/components/app/shell/AppPage";

export const metadata: Metadata = { title: "Napkin | Colony" };

export default function NapkinPage() {
  return (
    <AppPage
      title="Napkin"
      subtitle="Just scribble your idea. We’ll turn it into a plan."
    >
      <NapkinFlow />
    </AppPage>
  );
}
