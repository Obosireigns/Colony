import type { ReactNode, RefObject } from "react";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { StepHeading, type StepProps } from "../StepHeading";
import { reveal } from "./reveal";
import type { Stage } from "./use-reveal";

/**
 * The project's name with the state of the plan. While the plan is written it
 * stays at the top of the screen, with Skip in it. The heading is one element
 * from thinking to ready, because it has the focus.
 */
export function ReviewHeader({
  name,
  stage,
  headingRef,
  skipRef,
  onSkip,
  thinking,
}: {
  name: string;
  stage: Stage;
  skipRef: RefObject<HTMLButtonElement | null>;
  onSkip: () => void;
  /** Takes the place of the name while Colony AI thinks. */
  thinking: ReactNode;
} & Pick<StepProps, "headingRef">) {
  const isThinking = stage === "thinking";
  const isReady = stage === "ready";
  const working =
    stage === "writing" ? "Writing your plan" : "Assigning by role";

  return (
    <>
      <div
        className={cn(
          !isThinking &&
            "-my-3 flex min-h-17 items-center justify-between gap-4 bg-background py-3 md:gap-6",
          !isThinking && !isReady && "sticky top-0 z-5 md:top-31",
        )}
      >
        <StepHeading
          ref={headingRef}
          className={cn(
            isThinking
              ? "sr-only"
              : "type-2xl min-w-0 break-words max-md:text-xl max-md:leading-tight",
            /* It stays in view while the plan is written, so it stays small. */
            !isThinking && !isReady && "max-md:line-clamp-2",
          )}
        >
          {name}
        </StepHeading>
        {isThinking && thinking}
        {/* Both states share one place, so nothing below moves at the end. On
            phones it stays as wide as Skip, so a long name doesn't rewrap. */}
        <div
          className={
            isThinking ? "hidden" : "grid items-center max-md:min-w-29 max-md:shrink-0"
          }
        >
          <ReadyMessage isShown={isReady} className="max-md:hidden" />
          {!isReady && (
            <div className="col-start-1 row-start-1 flex items-center gap-5 justify-self-end">
              <p className="type-base flex items-center gap-3 text-text-secondary">
                <AppIcon
                  name="napkin"
                  className="size-6 text-primary-400 motion-safe:animate-spin"
                />
                <span className="max-md:hidden">{working}</span>
              </p>
              <Button
                ref={skipRef}
                variant="outline"
                size="sm"
                onClick={onSkip}
                className="max-md:min-h-11"
              >
                Skip
              </Button>
            </div>
          )}
        </div>
      </div>
      {/* On phones the message has its own row, which scrolls away. */}
      <div
        className={isThinking ? "hidden" : "-mt-3 grid items-center md:hidden"}
      >
        <ReadyMessage isShown={isReady} />
        {!isReady && (
          <p className="type-base col-start-1 row-start-1 text-text-secondary">
            {working}. Skip shows everything at once.
          </p>
        )}
      </div>
    </>
  );
}

function ReadyMessage({
  isShown,
  className,
}: {
  isShown: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "type-base col-start-1 row-start-1 flex items-center gap-3 rounded-lg bg-success-500/8 px-5 py-2.5 text-success-400 xl:rounded-full",
        reveal(isShown),
        className,
      )}
    >
      <AppIcon name="check" className="size-6 shrink-0" />
      <span>
        Your project plan is ready.{" "}
        <span className="max-2xl:hidden">
          Every task has a deliverable and subtasks.{" "}
        </span>
        Reassign anyone before creating.
      </span>
    </p>
  );
}
