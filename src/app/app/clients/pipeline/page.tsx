import type { Metadata } from "next";
import { Suspense } from "react";
import { UndoChanges } from "@/components/app/pipeline/UndoChanges";
import { SalesPipeline } from "@/components/app/pipeline/SalesPipeline";
import { StageButtons } from "@/components/app/pipeline/StageButtons";
import { AppPage } from "@/components/app/shell/AppPage";

export const metadata: Metadata = { title: "Sales Pipeline | Colony" };

export default function SalesPipelinePage() {
  return (
    <AppPage
      title="Sales Pipeline"
      titleAside={<UndoChanges />}
      subtitle={
        <>
          <span className="pointer-coarse:hidden">
            Drag prospects between stages to update their status
          </span>
          {/* For fingers: a swipe scrolls, so a card is held first. */}
          <span className="hidden pointer-coarse:inline">
            Hold and drag a prospect, or open it to change its stage
          </span>
        </>
      }
    >
      {/* The open prospect is in the address, which only the browser reads. */}
      <Suspense fallback={<StageButtons />}>
        <SalesPipeline />
      </Suspense>
    </AppPage>
  );
}
