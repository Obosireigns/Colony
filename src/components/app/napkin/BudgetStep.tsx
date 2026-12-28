"use client";

import { useId, useRef, useState, type Dispatch, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { RadioOption } from "@/components/ui/RadioOption";
import { Select } from "@/components/ui/Select";
import { currencies, teamLocations } from "@/data/napkin-script";
import { ActionBar } from "./ActionBar";
import { amountError, type Answers, type PlanAction } from "./plan-state";
import { StepHeading, type StepProps } from "./StepHeading";

const choices = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

export function BudgetStep({
  answers,
  dispatch,
  headingRef,
  onCancel,
}: { answers: Answers; dispatch: Dispatch<PlanAction> } & StepProps) {
  /* Mistakes are only pointed out after Continue. From then on the message
     follows the typing, so it goes away once the amount is right. */
  const [isChecked, setIsChecked] = useState(false);
  const amountRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const error = amountError(answers);
  const answer = (change: Partial<Answers>) =>
    dispatch({ type: "answer", answers: change });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!error) return dispatch({ type: "goTo", step: "clarify" });
    /* Show the message first, so it is read out with the field. */
    flushSync(() => setIsChecked(true));
    amountRef.current?.focus();
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-1 flex-col gap-(--flow-gap)"
    >
      <Card size="lg">
        <fieldset aria-describedby={hintId}>
          <legend>
            <StepHeading ref={headingRef} className="type-lg">
              Is there a budget for this project? (optional)
            </StepHeading>
          </legend>
          <p id={hintId} className="type-sm mt-0.5 text-text-secondary">
            If there is, it stays next to your plan. If not, choose No or just
            continue.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 md:gap-6">
            {choices.map(({ value, label }) => (
              <RadioOption
                key={value}
                name="has-budget"
                value={value}
                checked={answers.hasBudget === value}
                onSelect={() => {
                  setIsChecked(false);
                  answer({ hasBudget: value });
                }}
                className="type-base h-[54px] items-center rounded-md px-5"
              >
                <span
                  className={
                    answers.hasBudget === value ? "text-primary-400" : undefined
                  }
                >
                  {label}
                </span>
              </RadioOption>
            ))}
          </div>
        </fieldset>
      </Card>

      {answers.hasBudget === "yes" && (
        <Card
          size="lg"
          className="motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0"
        >
          <h3 className="type-lg">Specify the budget for this project</h3>
          <div className="mt-6 grid gap-4 md:gap-6 lg:grid-cols-3">
            <Input
              ref={amountRef}
              label="Amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="e.g. 25000"
              value={answers.amount}
              error={isChecked ? error : undefined}
              onChange={(event) => answer({ amount: event.target.value })}
            />
            <Select
              label="Currency"
              options={currencies}
              value={answers.currency}
              onChange={(event) => answer({ currency: event.target.value })}
            />
            <Select
              label="Team location"
              options={teamLocations}
              value={answers.teamLocation}
              onChange={(event) => answer({ teamLocation: event.target.value })}
            />
          </div>
        </Card>
      )}

      <ActionBar
        onBack={() => dispatch({ type: "goTo", step: "brief" })}
        onCancel={onCancel}
      >
        <Button type="submit" className="max-md:w-full">
          Continue
          <ArrowRightIcon />
        </Button>
      </ActionBar>
    </form>
  );
}
