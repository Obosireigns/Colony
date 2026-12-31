"use client";

import {
  useId,
  useRef,
  useState,
  type Dispatch,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { AppIcon } from "@/components/app/icons";
import { Unavailable } from "@/components/app/shell/Unavailable";
import { ArrowRightIcon } from "@/components/ui/icons";
import { plans } from "@/data/plans";
import { cn } from "@/lib/cn";
import { MAX_BRIEF } from "@/lib/napkin-ai/types";
import { ActionBar } from "./ActionBar";
import type { PlanAction } from "./plan-state";
import { StepHeading, type StepProps } from "./StepHeading";

export function BriefStep({
  brief,
  client,
  briefBeforeEdit,
  dispatch,
  headingRef,
}: {
  brief: string;
  /** Set while the brief is one from the sales pipeline. */
  client: string | null;
  briefBeforeEdit: string | null;
  dispatch: Dispatch<PlanAction>;
} & Pick<StepProps, "headingRef">) {
  const [replacedText, setReplacedText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const isEmpty = brief.trim() === "";
  const isTooLong = brief.length > MAX_BRIEF;
  const canSend = !isEmpty && !isTooLong;

  function write(text: string) {
    setReplacedText("");
    dispatch({ type: "writeBrief", brief: text });
  }

  function fillIn(text: string) {
    /* The next thing to do, and it opens no keyboard on phones. */
    sendRef.current?.focus();
    if (brief.trim() === text) return;
    write(text);
    if (!isEmpty) setReplacedText(brief);
  }

  function undo() {
    write(replacedText);
    /* The Undo button goes away, so focus needs a new place. */
    textareaRef.current?.focus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (canSend) dispatch({ type: "sendBrief" });
    else textareaRef.current?.focus();
  }

  /* Enter starts a new line, as in any text box. */
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <>
      {/* The bottom space lifts it a little above the middle, as in the design. */}
      <div className="my-auto flex flex-col items-center pb-6 md:pb-16">
        <StepHeading ref={headingRef} className="type-2xl text-center">
          Got an idea? Start it here.
        </StepHeading>
        <p className="type-base mt-1.5 text-center text-balance text-text-secondary">
          Type a few lines, or paste a brief or PRD. Napkin turns it into
          milestones, phases, and tasks you can review before anything’s created.
        </p>

        <form
          onSubmit={handleSubmit}
          className="paper mt-6 w-full rounded-lg border border-border-default p-6 transition-colors duration-200 ease-out has-[textarea:focus-visible]:border-primary-400 has-[textarea:focus-visible]:outline-1 has-[textarea:focus-visible]:outline-primary-400 md:p-8"
        >
          <label
            htmlFor={`${id}-brief`}
            className="type-label-action flex items-center gap-2 text-text-secondary"
          >
            <AppIcon name="sparkle" className="size-5 text-primary-400" />
            <span className="sr-only">Your idea: </span>
            Prompt · Brief · PRD
          </label>
          <textarea
            ref={textareaRef}
            id={`${id}-brief`}
            value={brief}
            onChange={(event) => write(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-describedby={`${id}-hint`}
            placeholder="We need a website for our product: a homepage, sign up and a pricing page. Launch in four weeks..."
            className="type-base mt-4 block field-sizing-content max-h-[45svh] min-h-33 w-full resize-none outline-none placeholder:text-text-secondary"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-dashed border-border-strong pt-4">
            <Unavailable
              role="button"
              className="type-label-action inline-flex min-h-11 items-center gap-2"
            >
              <AppIcon name="brief" className="size-5" />
              Attach a brief or PRD
            </Unavailable>
            <div className="flex grow items-center justify-end gap-3">
              <p
                id={`${id}-hint`}
                role="status"
                className="type-sm mr-auto text-text-secondary sm:mr-0"
              >
                {isEmpty && "Write a few lines to send."}
                {isTooLong &&
                  `Colony AI reads up to ${MAX_BRIEF.toLocaleString("en")} characters. Yours has ${brief.length.toLocaleString("en")}.`}
                {client && !isTooLong && "From your sales pipeline. Change it as you like."}
                {canSend && !client && !replacedText && (
                  <span className="pointer-coarse:hidden">
                    Ctrl or Cmd + Enter sends
                  </span>
                )}
                {replacedText && !client && !isTooLong && "Your text was replaced."}
              </p>
              {replacedText && (
                <button
                  type="button"
                  onClick={undo}
                  className="type-link-sm min-h-11 cursor-pointer rounded-sm text-primary-400 transition-colors duration-200 ease-out hover:text-primary-300"
                >
                  Undo
                </button>
              )}
              <Unavailable
                role="button"
                className="flex size-12 shrink-0 items-center justify-center rounded-full border border-surface-3 bg-surface-2"
              >
                <AppIcon name="mic" />
                <span className="sr-only">Dictate your idea</span>
              </Unavailable>
              {/* Not "disabled", so it can be reached and can say why. */}
              <button
                ref={sendRef}
                type="submit"
                aria-label="Send the brief"
                aria-disabled={!canSend}
                aria-describedby={!canSend ? `${id}-hint` : undefined}
                className={cn(
                  /* The margin keeps it above the phone bar when it is scrolled to. */
                  "flex size-12 shrink-0 scroll-mb-28 items-center justify-center rounded-full transition-colors duration-200 ease-out",
                  !canSend
                    ? "cursor-not-allowed bg-surface-3 text-text-secondary"
                    : "cursor-pointer bg-primary-400 text-text-on-brand hover:bg-primary-300 active:bg-primary-500",
                )}
              >
                <ArrowRightIcon />
              </button>
            </div>
          </div>
        </form>
        <p className="type-sm mt-3 text-center text-balance text-text-secondary">
          Your brief and answers go to Google’s Gemini to write the plan, so leave
          private details out.
        </p>

        <ul
          aria-label="Start from a project type"
          className="mt-6 flex flex-wrap justify-center gap-2.5"
        >
          {plans.map(({ id: planId, label, icon, brief: readyBrief }) => (
            <li key={planId}>
              <button
                type="button"
                onClick={() => fillIn(readyBrief)}
                className="type-label-action inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-surface-3 bg-surface-2 px-5 transition-colors duration-200 ease-out hover:bg-surface-3"
              >
                <AppIcon name={icon} className="size-5" />
                {label}
              </button>
            </li>
          ))}
        </ul>

        <p className="type-sm mt-7.5 text-center text-balance text-text-secondary">
          Some of the most consequential ideas in business were never planned as
          ideas. They got scribbled on whatever was closest, usually a napkin,
          because the person couldn’t wait for a proper doc to write it down.
          Napkin works the same way: give it a scribble, a brief, or a PRD.
        </p>
      </div>
      {/* Only after "Edit brief": a way back that keeps the old brief. */}
      {briefBeforeEdit !== null && (
        <ActionBar
          backLabel={
            brief.trim() === briefBeforeEdit.trim()
              ? "Back"
              : "Back without changes"
          }
          onBack={() => dispatch({ type: "cancelEdit" })}
        />
      )}
    </>
  );
}
