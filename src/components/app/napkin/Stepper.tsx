import { cn } from "@/lib/cn";
import { steps, type StepId } from "./plan-state";

/** Finished steps are buttons that go back. Later ones are only text. */
export function Stepper({
  current,
  onGoTo,
}: {
  current: StepId;
  onGoTo: (step: StepId) => void;
}) {
  const currentIndex = steps.findIndex(({ id }) => id === current);

  return (
    <nav
      aria-label="Smart Plan steps"
      className="border-b border-surface-3 pb-4 md:pb-(--flow-gap)"
    >
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3 md:gap-6">
        {steps.map(({ id, label }, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;
          const content = (
            <>
              {/* On phones the number sits above the name, so five fit. */}
              <span className="type-xs px-0.5 max-md:flex max-md:flex-col md:type-base md:px-1.5">
                <span>{index + 1}. </span>
                {label}
                {isDone && <span className="sr-only">, done. Go back</span>}
              </span>
              <span
                aria-hidden
                className={cn(
                  "h-1.5 rounded-full transition-colors duration-250 ease-out motion-reduce:transition-none",
                  isDone || isCurrent ? "bg-primary-400" : "bg-border-strong",
                )}
              />
            </>
          );
          const layout =
            "flex min-h-11 w-full flex-col justify-end gap-1.5 text-left";

          return (
            <li key={id} aria-current={isCurrent ? "step" : undefined}>
              {isDone ? (
                <button
                  type="button"
                  onClick={() => onGoTo(id)}
                  className={cn(
                    layout,
                    "cursor-pointer rounded-sm transition-colors duration-200 ease-out hover:text-primary-300",
                  )}
                >
                  {content}
                </button>
              ) : (
                <span
                  className={cn(layout, !isCurrent && "text-text-secondary")}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
