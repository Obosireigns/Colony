import { useId } from "react";
import { Section } from "@/components/app/projects/task-window/Section";
import { fieldClasses } from "@/components/ui/Field";
import { NOTE_LENGTH } from "@/lib/prospect-store";

/** From here on the field says how much room is left. */
const CLOSE = 50;

export function NoteField({
  note,
  onChange,
}: {
  note: string;
  onChange: (note: string) => void;
}) {
  const hintId = useId();
  const left = NOTE_LENGTH - note.length;
  const isFull = left <= 0;
  const isClose = left <= CLOSE;

  return (
    <Section
      title="Note"
      /* Above the box: under it, a long note would push this out of view. */
      aside={
        <span
          id={hintId}
          className={isClose ? "type-sm text-right" : "sr-only"}
        >
          {isFull
            ? `Full, at ${NOTE_LENGTH} characters`
            : isClose
              ? `${left} ${left === 1 ? "character" : "characters"} left`
              : `Up to ${NOTE_LENGTH} characters`}
        </span>
      }
    >
      <textarea
        aria-label="Note"
        aria-describedby={hintId}
        value={note}
        maxLength={NOTE_LENGTH}
        placeholder="Anything the team should know"
        onChange={(event) => onChange(event.target.value)}
        className={fieldClasses(
          undefined,
          "mt-1.5 block field-sizing-content max-h-50 min-h-25 resize-none px-5 py-3.5",
        )}
      />
      {/* Read out twice at most, not after every letter. */}
      <span role="status" className="sr-only">
        {isFull
          ? `The note is full. Text after ${NOTE_LENGTH} characters is left out.`
          : isClose && `Fewer than ${CLOSE + 1} characters left.`}
      </span>
    </Section>
  );
}
