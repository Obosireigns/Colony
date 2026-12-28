import { useId, useRef, useState, type FormEvent, type RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { ErrorAnnouncer } from "@/components/ui/ErrorAnnouncer";
import { fieldAria, fieldClasses } from "@/components/ui/Field";
import { CloseIcon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Subtask } from "@/data/projects";
import { cn } from "@/lib/cn";
import { progressOf } from "@/lib/project-progress";
import { doneText } from "../task-parts";
import { Section } from "./Section";

/** The steps of a task: tick them, add one, or take one out. */
export function SubtaskSection({
  subtasks,
  onChange,
}: {
  subtasks: Subtask[];
  onChange: (subtasks: Subtask[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { done, total } = progressOf(subtasks);

  return (
    <Section
      title="Subtasks"
      aside={
        total > 0 && (
          <p className="type-sm tabular-nums">
            <span aria-hidden>
              {done}/{total}
            </span>
            <span className="sr-only">
              {done} of {total} done
            </span>
          </p>
        )
      }
    >
      {total > 0 && (
        <>
          <ProgressBar value={done} max={total} className="mt-2" />
          <ul className="mt-3 flex flex-col">
            {subtasks.map(({ title, isDone }, index) => (
              <li key={title} className="flex items-start gap-2">
                <Checkbox
                  checked={isDone}
                  onChange={(checked) =>
                    onChange(subtasks.with(index, { title, isDone: checked }))
                  }
                  className="min-w-0 flex-1 rounded-sm py-2.5 sm:py-1.5"
                >
                  <span
                    className={cn(
                      "type-base min-w-0 break-words transition-colors duration-200 ease-out",
                      isDone && doneText,
                    )}
                  >
                    {title}
                  </span>
                </Checkbox>
                <button
                  type="button"
                  aria-label={`Remove ${title}`}
                  onClick={() => {
                    onChange(subtasks.toSpliced(index, 1));
                    /* This button is gone now, so the box below gets focus. */
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                  className="-mr-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary focus-visible:-outline-offset-2 sm:-mr-2 sm:size-9"
                >
                  <CloseIcon className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <AddSubtask
        inputRef={inputRef}
        titles={subtasks.map(({ title }) => title)}
        onAdd={(title) => onChange([...subtasks, { title, isDone: false }])}
      />
    </Section>
  );
}

function AddSubtask({
  inputRef,
  titles,
  onAdd,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  titles: string[];
  onAdd: (title: string) => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const title = text.trim();

  function add(event: FormEvent) {
    event.preventDefault();
    if (!title) return;
    /* Subtasks are told apart by their words. */
    if (titles.includes(title)) return setError("This subtask is already here.");
    onAdd(title);
    setText("");
  }

  return (
    <form onSubmit={add} className="mt-3">
      <label htmlFor={id} className="sr-only">
        Add a subtask
      </label>
      <div className="relative">
        <input
          {...fieldAria(id, { error })}
          ref={inputRef}
          value={text}
          maxLength={120}
          autoComplete="off"
          enterKeyHint="done"
          placeholder="Add a subtask…"
          onChange={(event) => {
            setText(event.target.value);
            setError(undefined);
          }}
          className={fieldClasses(
            error,
            cn("h-[54px] pl-5", title ? "pr-24" : "pr-5"),
          )}
        />
        {title && (
          <Button
            type="submit"
            size="sm"
            variant="outline"
            className="absolute top-1/2 right-1.5 -translate-y-1/2"
          >
            Add
          </Button>
        )}
      </div>
      {error && (
        <p id={`${id}-message`} className="type-sm mt-1.5 text-danger-300">
          {error}
        </p>
      )}
      <ErrorAnnouncer controlId={id} error={error} />
    </form>
  );
}
