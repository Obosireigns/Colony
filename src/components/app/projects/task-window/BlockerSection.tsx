import { useState, type FormEvent } from "react";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Blocker } from "@/data/projects";
import { currentUserId, findMember } from "@/data/team";
import { Section } from "./Section";

/** What keeps the task from moving on. Anybody can add it and clear it. */
export function BlockerSection({
  blocker,
  onChange,
}: {
  blocker?: Blocker;
  onChange: (blocker: Blocker | undefined) => void;
}) {
  const [isWriting, setIsWriting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  /* Each button here disappears after a click. Then the next one gets focus. */
  const [isInUse, setIsInUse] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!reason.trim()) {
      return setError("Write what the task is waiting for.");
    }
    onChange({ memberId: currentUserId, reason: reason.trim() });
    stopWriting();
  }

  function stopWriting() {
    setIsWriting(false);
    setReason("");
    setError(undefined);
  }

  if (blocker) {
    return (
      <Section title="Blocker">
        <div className="mt-1.5 flex flex-col gap-x-4 gap-y-3 rounded-lg bg-danger-500/15 p-5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 gap-3">
            <AppIcon name="lock" className="size-6 shrink-0 text-danger-300" />
            <div className="min-w-0">
              <p className="type-base text-danger-300">
                Blocked by {findMember(blocker.memberId)?.name}
              </p>
              <p className="type-sm mt-1 break-words">“{blocker.reason}”</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            autoFocus={isInUse}
            onClick={() => {
              setIsInUse(true);
              onChange(undefined);
            }}
            className="shrink-0 max-sm:min-h-11"
          >
            Clear blocker
          </Button>
        </div>
      </Section>
    );
  }

  if (isWriting) {
    return (
      <Section title="Blocker">
        <form
          noValidate
          onSubmit={save}
          onKeyDown={(event) => {
            /* Closes only this form, not the window. */
            if (event.key !== "Escape") return;
            event.preventDefault();
            stopWriting();
          }}
          className="mt-1.5 flex flex-col gap-4 rounded-lg border border-surface-3 p-5"
        >
          <Input
            label="What is the task waiting for?"
            value={reason}
            error={error}
            maxLength={200}
            autoFocus
            autoComplete="off"
            onChange={(event) => {
              setReason(event.target.value);
              setError(undefined);
            }}
          />
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={stopWriting}
              className="max-sm:min-h-11"
            >
              Cancel
            </Button>
            <Button size="sm" type="submit" className="max-sm:min-h-11">
              Mark as blocked
            </Button>
          </div>
        </form>
      </Section>
    );
  }

  return (
    <Section
      title="Blocker"
      aside={
        <button
          type="button"
          autoFocus={isInUse}
          onClick={() => {
            setIsInUse(true);
            setIsWriting(true);
          }}
          className="type-link-sm -my-3 min-h-11 cursor-pointer rounded-sm text-primary-400 transition-colors duration-200 ease-out hover:text-primary-300"
        >
          Mark as blocked
        </button>
      }
    >
      <p className="type-base mt-1.5">Nothing is blocking this task.</p>
    </Section>
  );
}
