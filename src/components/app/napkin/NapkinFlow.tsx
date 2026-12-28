"use client";

import {
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { clientBriefStore } from "@/lib/client-brief-store";
import { cn } from "@/lib/cn";
import { BriefStep } from "./BriefStep";
import { BudgetStep } from "./BudgetStep";
import { ClarifyStep, unclearMessage } from "./ClarifyStep";
import {
  clientOf,
  hasReadBrief,
  hasSomethingToLose,
  initialState,
  planReducer,
} from "./plan-state";
import { ReviewStep } from "./ReviewStep";
import { SourceBrief } from "./SourceBrief";
import { Stepper } from "./Stepper";
import { TimelineStep } from "./TimelineStep";

/**
 * From a rough idea to a plan, in five steps. A reducer is one function that
 * makes every change to the answers, so all the steps share one memory.
 */
export function NapkinFlow() {
  const [state, dispatch] = useReducer(planReducer, initialState);
  const [isAsking, setIsAsking] = useState(false);
  const [reviewStatus, setReviewStatus] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(state.step);
  const { step, brief, answers } = state;

  /* A new step replaces the page's content, so start again from its top and
     move focus to its heading. Not on the first load. */
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo({ top: 0, behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  /* A client from the pipeline. Their brief takes the place of an empty page at
     once. When there is other work here, a question comes first. */
  const waiting = useSyncExternalStore(
    clientBriefStore.subscribe,
    clientBriefStore.get,
    () => null,
  );
  const isInTheWay =
    waiting !== null &&
    brief.trim() !== "" &&
    brief !== waiting.brief &&
    hasSomethingToLose(state);

  useEffect(() => {
    if (!waiting || isInTheWay) return;
    /* The same brief again: carry on where it was left. */
    if (brief !== waiting.brief) dispatch({ type: "startFor", ...waiting });
    clientBriefStore.set(null);
  }, [waiting, isInTheWay, brief]);

  function handleCancel() {
    if (hasSomethingToLose(state)) setIsAsking(true);
    else dispatch({ type: "startOver" });
  }

  const shared = { dispatch, headingRef, onCancel: handleCancel };

  const slide = cn(
    "motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:ease-out motion-safe:starting:opacity-0",
    state.isBack
      ? "motion-safe:starting:-translate-x-8"
      : "motion-safe:starting:translate-x-8",
  );

  let status = "";
  if (step === "review") status = reviewStatus;
  if (step === "clarify") {
    status = hasReadBrief(state) ? unclearMessage(answers) : "Thinking…";
  }

  return (
    <>
      {/* Always on the page: a screen reader only reads out later changes. */}
      <p role="status" className="sr-only">
        {status}
      </p>

      <div
        /* The gap between blocks: 30px as in the design, less on short windows.
           Clipped, so a step that slides in never makes the page wider. */
        className="-mx-1 flex flex-1 flex-col overflow-x-clip px-1 [--flow-gap:1.5rem] md:[--flow-gap:clamp(1rem,4svh-0.9rem,1.875rem)]"
      >
        {step === "brief" ? (
          <div key="brief" className={cn("flex flex-1 flex-col", slide)}>
            <BriefStep
              brief={brief}
              client={clientOf(state)}
              briefBeforeEdit={state.briefBeforeEdit}
              dispatch={dispatch}
              headingRef={headingRef}
            />
          </div>
        ) : (
          /* The brief and the bars stay in place. Only what is under them moves. */
          <div
            key="plan"
            className="flex flex-1 flex-col gap-(--flow-gap) motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0"
          >
            <SourceBrief
              brief={brief}
              onEdit={() => dispatch({ type: "editBrief" })}
            />
            <Stepper
              current={step}
              onGoTo={(target) => dispatch({ type: "goTo", step: target })}
            />
            {/* The key makes each step a new element, so each one slides in. */}
            <div key={step} className={cn("flex flex-1 flex-col", slide)}>
              {step === "budget" && (
                <BudgetStep answers={answers} {...shared} />
              )}
              {step === "clarify" && <ClarifyStep state={state} {...shared} />}
              {step === "timeline" && (
                <TimelineStep answers={answers} {...shared} />
              )}
              {step === "review" && (
                <ReviewStep
                  state={state}
                  onStatus={setReviewStatus}
                  {...shared}
                />
              )}
            </div>
          </div>
        )}
      </div>

      <Modal
        open={isInTheWay}
        onClose={() => clientBriefStore.set(null)}
        title="Start a new plan?"
        footer={
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => clientBriefStore.set(null)}>
              Keep my plan
            </Button>
            <Button
              onClick={() => {
                if (waiting) dispatch({ type: "startFor", ...waiting });
                clientBriefStore.set(null);
              }}
            >
              Start the new plan
            </Button>
          </div>
        }
      >
        <p className="type-base">
          You were already planning something in Napkin. Starting a plan for this
          client clears that brief and its answers. You can’t undo this.
        </p>
      </Modal>

      <Modal
        open={isAsking}
        onClose={() => setIsAsking(false)}
        title="Start again?"
        footer={
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setIsAsking(false)}>
              Keep going
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setIsAsking(false);
                dispatch({ type: "startOver" });
              }}
            >
              Clear everything
            </Button>
          </div>
        }
      >
        <p className="type-base">
          Your brief and your answers will be cleared. You can’t undo this.
        </p>
      </Modal>
    </>
  );
}
