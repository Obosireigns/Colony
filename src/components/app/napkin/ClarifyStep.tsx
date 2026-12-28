"use client";

import { useId, useRef, type Dispatch, type FormEvent } from "react";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { RadioOption } from "@/components/ui/RadioOption";
import { Textarea } from "@/components/ui/Textarea";
import {
  audienceTopic,
  constraintsQuestion,
  objectiveTopic,
  plainConstraintsQuestion,
  thinkingLines,
  unclearMessages,
} from "@/data/napkin-script";
import { matchPlan } from "@/data/plans";
import { countDeliverables } from "@/lib/build-project";
import { cn } from "@/lib/cn";
import { askToRead } from "@/lib/napkin-ai/client";
import { ActionBar } from "./ActionBar";
import { AskColony } from "./AskColony";
import {
  hasReadBrief,
  howQuestion,
  isAnswered,
  isSampleBrief,
  planScope,
  type Answers,
  type PlanAction,
  type PlanState,
} from "./plan-state";
import { StepHeading, type StepProps } from "./StepHeading";
import { Thinking } from "./Thinking";

/** The line that says how much is still unclear. */
export function unclearMessage(answers: Answers) {
  const { constraints, workstream } = isAnswered(answers);
  return unclearMessages[Number(!constraints) + Number(!workstream)];
}

export function ClarifyStep({
  state,
  dispatch,
  headingRef,
  onCancel,
}: { state: PlanState; dispatch: Dispatch<PlanAction> } & StepProps) {
  const isReady = hasReadBrief(state);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    dispatch({ type: "goTo", step: "timeline" });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-1 flex-col gap-(--flow-gap)"
    >
      {/* On screen the summary comes first, so this is for screen readers. */}
      <StepHeading ref={headingRef} className="sr-only">
        Clarify your brief
      </StepHeading>
      {isReady && <Reading state={state} dispatch={dispatch} />}
      {!isReady && !isSampleBrief(state.brief) && (
        <AskColony
          lines={thinkingLines}
          ask={() => askToRead(state.brief.trim())}
          onAnswer={(reading) => dispatch({ type: "finishReading", reading })}
          onEdit={() => dispatch({ type: "editBrief" })}
          readyPlan={{
            kind: matchPlan(state.brief).plan.kind,
            onUse: () => dispatch({ type: "finishReading" }),
          }}
        />
      )}
      {/* The plans of the sample briefs are ready, so nothing has to be asked. */}
      {!isReady && isSampleBrief(state.brief) && (
        <Thinking
          lines={thinkingLines}
          duration={1500}
          onDone={() => dispatch({ type: "finishReading" })}
        />
      )}
      <ActionBar
        onBack={() => dispatch({ type: "goTo", step: "budget" })}
        onCancel={onCancel}
      >
        <Button type="submit" disabled={!isReady} className="max-md:w-full">
          Continue
          <ArrowRightIcon />
        </Button>
      </ActionBar>
    </form>
  );
}

/** What Colony AI understood, and the two questions that are left. */
function Reading({
  state,
  dispatch,
}: {
  state: PlanState;
  dispatch: Dispatch<PlanAction>;
}) {
  const { answers, reading } = state;
  const { constraints, workstream } = isAnswered(answers);
  const { plan } = matchPlan(state.brief);
  const how = howQuestion(reading);
  const limits = reading?.question
    ? plainConstraintsQuestion
    : constraintsQuestion;
  /* For a ready plan, counted from the plan itself. */
  const deliverables =
    reading?.deliverables.length ?? countDeliverables(plan, planScope(answers));
  const found = [
    objectiveTopic,
    ...(reading && !reading.hasAudience ? [] : [audienceTopic]),
    `Deliverables · ${deliverables}`,
  ];
  const constraintsRef = useRef<HTMLTextAreaElement>(null);
  const workstreamRef = useRef<HTMLFieldSetElement>(null);
  const constraintsId = useId();
  const answer = (change: Partial<Answers>) =>
    dispatch({ type: "answer", answers: change });

  /* The chosen option, or the first one while nothing is chosen. */
  function focusWorkstream() {
    const group = workstreamRef.current;
    const option =
      group?.querySelector<HTMLInputElement>("input:checked") ??
      group?.querySelector("input");
    option?.focus();
  }

  return (
    <div className="flex flex-col gap-6 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-out motion-safe:starting:opacity-0 md:gap-7.5">
      <div>
        <p className="font-regular text-base tracking-medium md:text-lg md:font-medium md:tracking-tight">{(reading ?? plan).summary}</p>
        <ul
          aria-label="What Colony AI found in the brief"
          className="mt-5 flex flex-wrap gap-2 2xl:gap-3"
        >
          {found.map((topic, index) => (
            <li key={index}>
              <TopicChip topic={topic} isClear />
            </li>
          ))}
          <li>
            <TopicChip
              topic={limits.topic}
              isClear={constraints}
              onOpen={() => constraintsRef.current?.focus()}
            />
          </li>
          <li>
            <TopicChip
              topic={how.topic}
              isClear={workstream}
              onOpen={focusWorkstream}
            />
          </li>
        </ul>
        <p className="type-base mt-4 text-text-secondary">
          {unclearMessage(answers)}
        </p>
      </div>

      <Card size="lg">
        <Textarea
          ref={constraintsRef}
          id={constraintsId}
          label={limits.question}
          labelSize="lg"
          labelEnd={<StatusIcon isClear={constraints} className="mt-0.5" />}
          hint={limits.hint}
          placeholder={limits.placeholder}
          value={answers.constraints}
          onChange={(event) => answer({ constraints: event.target.value })}
        />
      </Card>

      <Card size="lg">
        <fieldset ref={workstreamRef} className="min-w-0">
          <legend className="flex w-full items-start justify-between gap-4">
            <span className="type-lg">{how.question}</span>
            <StatusIcon isClear={workstream} className="mt-0.5" />
          </legend>
          <div className="mt-5 flex flex-wrap gap-3">
            {how.options.map(({ id, label }) => (
              <RadioOption
                key={id}
                name="workstream"
                value={id}
                checked={answers.workstream === id}
                onSelect={() => answer({ workstream: id })}
                className="type-base min-h-12 items-center rounded-lg px-5 py-2 md:px-6"
              >
                <span
                  className={
                    answers.workstream === id
                      ? "text-primary-400"
                      : "text-text-secondary"
                  }
                >
                  {label}
                </span>
              </RadioOption>
            ))}
          </div>
        </fieldset>
        {answers.workstream === "other" && (
          <Input
            label={how.otherLabel}
            placeholder={how.otherPlaceholder}
            autoComplete="off"
            value={answers.workstreamOther}
            onChange={(event) =>
              answer({ workstreamOther: event.target.value })
            }
            className="mt-5"
          />
        )}
      </Card>
    </div>
  );
}

/** Green when clear, yellow when not. With onOpen it leads to its question. */
function TopicChip({
  topic,
  isClear,
  onOpen,
}: {
  topic: string;
  isClear: boolean;
  onOpen?: () => void;
}) {
  const className = cn(
    "type-base inline-flex min-h-11 items-center gap-3 rounded-full px-4 transition-colors duration-200 ease-out md:min-h-12 2xl:px-6",
    isClear
      ? "bg-success-500/8 text-success-400"
      : "bg-warning-500/8 text-warning-400",
  );
  const content = (
    <>
      {topic}
      <span className="sr-only">{isClear ? ", clear" : ", still unclear"}</span>
      <StatusIcon isClear={isClear} />
    </>
  );

  if (!onOpen) return <span className={className}>{content}</span>;

  return (
    <button
      type="button"
      title="Go to the question"
      onClick={onOpen}
      className={cn(
        className,
        "cursor-pointer",
        isClear ? "hover:bg-success-500/20" : "hover:bg-warning-500/20",
      )}
    >
      {content}
    </button>
  );
}

/** The same mark on a chip and on its question ties the two together. */
function StatusIcon({
  isClear,
  className,
}: {
  isClear: boolean;
  className?: string;
}) {
  return (
    <AppIcon
      name={isClear ? "check" : "alert"}
      className={cn(
        "size-6 shrink-0",
        isClear ? "text-success-400" : "text-warning-400",
        className,
      )}
    />
  );
}
