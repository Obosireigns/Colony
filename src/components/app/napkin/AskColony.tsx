"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Answer, FailReason } from "@/lib/napkin-ai/types";
import { Thinking } from "./Thinking";

const messages: Record<FailReason, { title: string; text: string }> = {
  notAProject: {
    title: "Tell Colony AI a little more.",
    text: "It couldn’t find a project in your text. Say what you want to make and who it’s for.",
  },
  tooMany: {
    title: "That’s a lot of plans in one hour.",
    text: "Your brief is still here. Try again a little later.",
  },
  limit: {
    title: "Colony AI has reached its limit for now.",
    text: "Your brief is still here. Try again in a minute, or later today.",
  },
  busy: {
    title: "Colony AI is very busy right now.",
    text: "Your brief is still here. Trying again often works.",
  },
  offline: {
    title: "You’re offline.",
    text: "Your brief is still here. Check your connection, then try again.",
  },
  unavailable: {
    title: "Colony AI couldn’t finish this.",
    text: "Your brief is still here. Try again in a moment.",
  },
};

/** Thinks until the answer is there. When there is none, it says why and offers
    a way on. */
export function AskColony<T>({
  lines,
  ask,
  onAnswer,
  onEdit,
  readyPlan,
}: {
  lines: string[];
  ask: () => Promise<Answer<T>>;
  onAnswer: (data: T) => void;
  onEdit: () => void;
  /** The ready plan that is closest to the brief. */
  readyPlan: { kind: string; onUse: () => void };
}) {
  const [attempt, setAttempt] = useState(1);
  const [reason, setReason] = useState<FailReason | null>(null);
  const [isSlow, setIsSlow] = useState(false);
  const start = useEffectEvent(ask);
  const finish = useEffectEvent(onAnswer);

  useEffect(() => {
    let isGone = false;
    const timer = setTimeout(() => setIsSlow(true), 9000);
    void start().then((answer) => {
      if (isGone) return;
      if (answer.ok) finish(answer.data);
      else setReason(answer.reason);
    });
    return () => {
      isGone = true;
      clearTimeout(timer);
    };
  }, [attempt]);

  if (!reason) {
    const wait = "Still working. This can take up to half a minute";
    return <Thinking lines={lines} lastLine={isSlow ? wait : undefined} />;
  }

  const { title, text } = messages[reason];
  return (
    <Card size="lg" role="alert">
      <p className="type-lg">{title}</p>
      <p className="type-base mt-1.5 text-text-secondary">{text}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {reason === "notAProject" ? (
          <Button onClick={onEdit}>Edit brief</Button>
        ) : (
          <>
            <Button
              onClick={() => {
                setReason(null);
                setIsSlow(false);
                setAttempt(attempt + 1);
              }}
            >
              Try again
            </Button>
            <Button variant="outline" onClick={readyPlan.onUse}>
              Use a ready {readyPlan.kind} plan
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
