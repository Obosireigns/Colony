import type { ReactNode } from "react";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** One width for "Build the project plan" and "Create project", so Cancel stays
    in the same place from Timeline to Review. */
export const lastStepsButton = "max-md:w-full md:min-w-64";

/**
 * Back and Cancel, with the step's own button as children. Always give it one:
 * without it Cancel moves into its place. The second click of a double-click is
 * ignored, because by then it can land on a button of the next step.
 */
export function ActionBar({
  backLabel = "Back",
  onBack,
  onCancel,
  isSticky = false,
  children,
}: {
  backLabel?: string;
  onBack: () => void;
  onCancel?: () => void;
  /** Keeps the bar in view while a long page scrolls. Not on phones. */
  isSticky?: boolean;
  children?: ReactNode;
}) {
  return (
    /* On phones the main button takes the second row. */
    <div
      onClickCapture={(event) => {
        if (event.detail < 2) return;
        event.preventDefault();
        event.stopPropagation();
      }}
      className={cn(
        "mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-surface-3 md:gap-6",
        /* A sticky bar is lower, to leave more of the page in view. The page's
           own bottom space moves into it. */
        isSticky
          ? "pt-(--flow-gap) md:pt-4 md:sticky md:bottom-0 md:z-5 md:-mb-10 md:bg-background md:pb-10"
          : "pt-(--flow-gap)",
      )}
    >
      <Button variant="outline" onClick={onBack} className="md:mr-auto">
        <AppIcon name="chevron" className="size-5 rotate-180" />
        {backLabel}
      </Button>
      {onCancel && (
        <Button variant="danger" onClick={onCancel}>
          Cancel
        </Button>
      )}
      {children}
    </div>
  );
}
