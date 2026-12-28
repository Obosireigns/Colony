import { useId, useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { fieldClasses } from "@/components/ui/Field";
import type { TaskComment } from "@/data/projects";
import { findMember } from "@/data/team";
import { cn } from "@/lib/cn";
import { formatMoment } from "@/lib/project-text";
import { Section } from "./Section";

export function CommentList({
  id,
  comments,
  today,
}: {
  id: string;
  comments: TaskComment[];
  today: string;
}) {
  return (
    /* Always here, because screen readers only read out what is added later. */
    <div id={id} aria-live="polite">
      {comments.length > 0 && (
        <Section title="Comments">
          <ul className="mt-3 flex flex-col gap-5">
            {comments.map(({ memberId, text, postedAt }, index) => {
              const { name = "" } = findMember(memberId) ?? {};
              return (
                <li key={index} className="flex gap-3">
                  <Avatar name={name} decorative />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="type-sm-semibold">{name}</span>
                      <time
                        dateTime={postedAt}
                        className="type-xs text-text-secondary"
                      >
                        {formatMoment(postedAt, today)}
                      </time>
                    </p>
                    <p className="type-base mt-0.5 break-words">{text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>
      )}
    </div>
  );
}

export function CommentBox({ onPost }: { onPost: (text: string) => void }) {
  const [text, setText] = useState("");
  const id = useId();
  const isEmpty = !text.trim();

  function post(event: FormEvent) {
    event.preventDefault();
    if (isEmpty) return;
    onPost(text.trim());
    setText("");
  }

  return (
    <form onSubmit={post} className="relative">
      <label htmlFor={id} className="sr-only">
        Write a comment
      </label>
      <input
        id={id}
        value={text}
        maxLength={500}
        autoComplete="off"
        enterKeyHint="send"
        placeholder="Write a comment…"
        onChange={(event) => setText(event.target.value)}
        className={fieldClasses(
          undefined,
          cn("h-[54px] pl-5", isEmpty ? "pr-5" : "pr-24"),
        )}
      />
      {!isEmpty && (
        <Button
          type="submit"
          size="sm"
          className="absolute top-1/2 right-1.5 -translate-y-1/2"
        >
          Post
        </Button>
      )}
    </form>
  );
}
