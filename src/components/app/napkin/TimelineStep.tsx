"use client";

import { useRef, useState, type Dispatch, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DateInput } from "@/components/ui/DateInput";
import { RadioOption } from "@/components/ui/RadioOption";
import { planDepths } from "@/data/napkin-script";
import { ActionBar, lastStepsButton } from "./ActionBar";
import {
  dateErrors,
  suggestWindow,
  type Answers,
  type PlanAction,
} from "./plan-state";
import { StepHeading, type StepProps } from "./StepHeading";

export function TimelineStep({
  answers,
  dispatch,
  headingRef,
  onCancel,
}: { answers: Answers; dispatch: Dispatch<PlanAction> } & StepProps) {
  /* As in the budget: no messages before the button has been used once. */
  const [isChecked, setIsChecked] = useState(false);
  const [isSuggested, setIsSuggested] = useState(false);
  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);
  const errors = dateErrors(answers);
  const answer = (change: Partial<Answers>) =>
    dispatch({ type: "answer", answers: change });

  function setDates(dates: Partial<Answers>) {
    setIsSuggested(false);
    answer(dates);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!errors.start && !errors.end) {
      dispatch({ type: "goTo", step: "review" });
      return;
    }
    /* Show the messages first, so the field is read out with its own. */
    flushSync(() => setIsChecked(true));
    (errors.start ? startRef : endRef).current?.focus();
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-1 flex-col gap-(--flow-gap)"
    >
      <Card size="lg">
        <div className="flex flex-col items-start justify-between gap-x-6 gap-y-2 sm:flex-row sm:items-center">
          <div>
            <StepHeading ref={headingRef} className="type-xl">
              Set the project window
            </StepHeading>
            <p className="type-sm text-text-secondary">
              When does this project run? Every task gets scheduled inside this
              window.
            </p>
          </div>
          {/* Today is only looked up on the click, in the visitor's browser. */}
          <Button
            variant="text"
            onClick={() => {
              answer(suggestWindow(new Date()));
              setIsSuggested(true);
            }}
            className="shrink-0 max-sm:-ml-4 sm:-mr-4"
          >
            <AppIcon name="sparkle" />
            Suggest dates
          </Button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 md:gap-5">
          <DateInput
            ref={startRef}
            label="Start date"
            value={answers.startDate}
            error={isChecked ? errors.start : undefined}
            onChange={(event) => setDates({ startDate: event.target.value })}
          />
          <DateInput
            ref={endRef}
            label="End date"
            min={answers.startDate || undefined}
            value={answers.endDate}
            error={isChecked ? errors.end : undefined}
            onChange={(event) => setDates({ endDate: event.target.value })}
          />
        </div>
        <p role="status" className="type-sm text-text-secondary">
          {isSuggested && (
            <span className="mt-3 block">
              Six weeks, starting next Monday.
            </span>
          )}
        </p>
      </Card>

      <fieldset className="min-w-0">
        <legend className="type-lg">How detailed should the plan be?</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:gap-6">
          {planDepths.map(({ id, label, icon, text, isRecommended }) => (
            <RadioOption
              key={id}
              look="card"
              name="plan-depth"
              value={id}
              checked={answers.depth === id}
              onSelect={() => answer({ depth: id })}
              className="gap-3 rounded-lg p-5"
            >
              <AppIcon name={icon} className="size-6 shrink-0" />
              <span className="flex-1">
                <span className="flex flex-wrap items-center justify-between gap-x-3">
                  <span className="type-base-semibold">{label}</span>
                  {isRecommended && (
                    <span className="type-sm text-primary-400">
                      Recommended
                    </span>
                  )}
                </span>
                <span className="type-sm mt-3.5 block text-text-secondary">
                  {text}
                </span>
              </span>
            </RadioOption>
          ))}
        </div>
      </fieldset>

      <ActionBar
        onBack={() => dispatch({ type: "goTo", step: "clarify" })}
        onCancel={onCancel}
      >
        <Button type="submit" className={lastStepsButton}>
          Build the project plan
          <AppIcon name="sparkle" />
        </Button>
      </ActionBar>
    </form>
  );
}
