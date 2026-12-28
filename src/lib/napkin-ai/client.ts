import type { Answer, BriefReading, PlanRequest, WrittenPlan } from "./types";

/* What the browser asks Colony's own server. The server asks the AI. */

export const askToRead = (brief: string) =>
  ask<BriefReading>("/api/napkin/read", { brief });

export const askForPlan = (request: PlanRequest) =>
  ask<WrittenPlan>("/api/napkin/plan", request);

/* The question that is on its way. Asking the same again, for example after
   Back and Continue, waits for that answer and doesn't start another one. */
let current: { key: string; answer: Promise<Answer<unknown>> } | null = null;

function ask<T>(address: string, body: object): Promise<Answer<T>> {
  const key = address + JSON.stringify(body);
  if (current?.key !== key) {
    const answer = send<T>(address, body);
    current = { key, answer };
    void answer.then(() => {
      if (current?.answer === answer) current = null;
    });
  }
  return current.answer as Promise<Answer<T>>;
}

async function send<T>(address: string, body: object): Promise<Answer<T>> {
  try {
    const response = await fetch(address, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await response.json()) as Answer<T>;
  } catch {
    return { ok: false, reason: navigator.onLine ? "unavailable" : "offline" };
  }
}
