"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { brief, planPhases } from "@/data/demo";
import { cn } from "@/lib/cn";
import { DemoPanel, ScreenBar } from "./DemoPanel";

const taskCount = planPhases.reduce((sum, { tasks }) => sum + tasks.length, 0);

/* Step 0 is the brief, step 1 is thinking, then one step per line. */
const THINKING = 1;
const LAST = THINKING + planPhases.length + taskCount;

/* The number of the line each phase starts on, counted from 1. */
const firstLines = planPhases.map((_, index) =>
  planPhases
    .slice(0, index)
    .reduce((line, { tasks }) => line + tasks.length + 1, 1),
);

/** Sends a sample brief and writes the plan line by line. The AI is scripted. */
export function PlanDemo() {
  const [step, setStep] = useState(0);
  const reduceMotion = useReducedMotion();
  const isDone = step === LAST;
  const isWorking = step > 0 && !isDone;

  useEffect(() => {
    if (step === 0 || step === LAST) return;
    const timer = setTimeout(
      () => setStep(step + 1),
      step === THINKING ? 1000 : 150,
    );
    return () => clearTimeout(timer);
  }, [step]);

  const start = () => setStep(reduceMotion ? LAST : THINKING);
  const reveal = (line: number) =>
    cn(
      "transition duration-300 ease-out motion-reduce:transition-none",
      step < THINKING + line && "invisible translate-y-1 opacity-0",
    );

  let status = "";
  if (isWorking) status = "Thinking…";
  if (isDone) status = `Plan ready: ${planPhases.length} phases, ${taskCount} tasks`;

  return (
    <DemoPanel
      title="Watch a rough idea become a plan."
      text="Write a brief or a half-formed idea. Colony turns it into phases and tasks you can review."
      status={status}
      action={
        <Button
          /* Not "disabled", so the keyboard keeps its place on the button. */
          aria-disabled={isWorking}
          onClick={() => {
            if (isDone) setStep(0);
            else if (!isWorking) start();
          }}
        >
          {isDone ? "Start again" : "Make the plan"}
        </Button>
      }
    >
      <ScreenBar title="Napkin">
        <p aria-hidden className="type-sm text-text-secondary">
          {status}
        </p>
      </ScreenBar>
      {step === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 p-4">
          <p className="type-xl text-center deck:[@media(max-height:50rem)]:hidden">Got an idea? Start it here.</p>
          <div className="w-full max-w-[34rem] rounded-lg border border-border-default bg-surface-1 p-4">
            <p className="type-xs flex items-center gap-2 text-text-secondary">
              <AppIcon name="napkin" className="size-5 text-primary-400" />
              Your brief
            </p>
            <div className="mt-3 flex items-end justify-between gap-4">
              <p className="type-base">{brief}</p>
              <button
                type="button"
                aria-label="Send the brief"
                onClick={start}
                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary-400 text-text-on-brand transition-colors duration-200 ease-out hover:bg-primary-300"
              >
                <ArrowRightIcon />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4 p-4">
          <p className="type-sm flex items-start gap-2 text-text-secondary">
            <AppIcon
              name="napkin"
              className={cn(
                "size-5 shrink-0 text-primary-400",
                isWorking && "motion-safe:animate-spin",
              )}
            />
            {brief}
          </p>
          <div className="grid flex-1 content-start gap-3 md:grid-cols-3">
            {planPhases.map(({ name, tasks }, phase) => (
              <div
                key={name}
                className={cn(
                  "rounded-lg border border-border-default bg-surface-1 p-3",
                  reveal(firstLines[phase]),
                )}
              >
                <p className="type-sm-semibold">{name}</p>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {tasks.map((task, index) => (
                    <li
                      key={task}
                      className={cn(
                        "type-sm flex items-center gap-2 text-text-secondary",
                        reveal(firstLines[phase] + index + 1),
                      )}
                    >
                      <span
                        aria-hidden
                        className="size-3 shrink-0 rounded-full border border-border-strong"
                      />
                      {task}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </DemoPanel>
  );
}
