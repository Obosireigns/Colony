import "server-only";
import type { Answer } from "./types";

/* The only place that talks to Google. The key is read here, on the server, and
   never reaches the browser. */

const ADDRESS = "https://generativelanguage.googleapis.com/v1beta/interactions";

/* Asked in this order. The first one thinks longest and writes the best plans.
   The same model in its light mode often answers when that one is busy, and the
   last one is a separate model. All have a free tier. */
const models = [
  { id: "gemini-3.5-flash-lite", thinking: "medium" },
  { id: "gemini-3.5-flash-lite", thinking: "low" },
  { id: "gemini-3.1-flash-lite", thinking: "low" },
];
type Model = (typeof models)[number];

/** Until this many milliseconds have passed there is time for another round. */
const LAST_ROUND = 15_000;
/** All tries together, in milliseconds. The routes stop after 60 seconds. */
const MOST = 52_000;

interface Question<T> {
  instructions: string;
  input: string;
  /** Added for the light mode and the last model, which think less. */
  lightNote?: string;
  /** The exact form of the answer, as a JSON Schema. */
  schema: object;
  maxTokens: number;
  /** After this many milliseconds without an answer the next one is asked too. */
  patience: number;
  /** How long one model may take, in milliseconds. */
  timeout: number;
  /** Checks and tidies the answer. Null when it can't be used. */
  read: (answer: unknown) => T | null;
}

export async function askGemini<T>(question: Question<T>): Promise<Answer<T>> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("Napkin: GEMINI_API_KEY is missing.");
    return { ok: false, reason: "unavailable" };
  }

  const startedAt = Date.now();
  const passed = () => Date.now() - startedAt;
  const stop = new AbortController();
  const ask = async (model: Model) => {
    const askedAt = passed();
    const timeout = Math.min(question.timeout, MOST - askedAt);
    const answer = await askModel(model, key, { ...question, timeout }, stop.signal);
    /* Never the brief or the key, only how it went. */
    if (!stop.signal.aborted) {
      console.info(
        `Napkin: ${model.id} (${model.thinking}) ${answer.ok ? "answered" : answer.reason} in ${passed() - askedAt} ms`,
      );
    }
    return answer;
  };

  let answer = await askInTurn(ask, question.patience);
  /* A busy moment is often over in seconds. Try once more, unless this took
     long already. */
  if (!answer.ok && answer.reason === "busy" && passed() < LAST_ROUND) {
    await wait(2000);
    answer = await askInTurn(ask, question.patience);
  }
  stop.abort();
  return answer;
}

/**
 * Asks the next model as soon as the one before it fails or takes too long.
 * Whoever has a usable answer first wins.
 */
async function askInTurn<T>(
  ask: (model: Model) => Promise<Answer<T>>,
  patience: number,
): Promise<Answer<T>> {
  const asked: Promise<Answer<T>>[] = [];
  const usedUp = new Set<string>();
  for (const model of models) {
    /* Both modes of a model share one free limit. */
    if (usedUp.has(model.id)) continue;
    const latest = ask(model);
    asked.push(latest);
    const early = await Promise.race([firstUsable(asked), latest, wait(patience)]);
    if (early?.ok) return early;
    if (early?.reason === "limit") usedUp.add(model.id);
  }
  return (await firstUsable(asked)) ?? asked[asked.length - 1];
}

/** The first answer that can be used, or null once all of them have failed. */
function firstUsable<T>(asked: Promise<Answer<T>>[]) {
  return Promise.any(
    asked.map(async (one) => {
      const answer = await one;
      if (!answer.ok) throw new Error(answer.reason);
      return answer;
    }),
  ).catch(() => null);
}

const wait = (time: number) =>
  new Promise<null>((resolve) => setTimeout(() => resolve(null), time));

async function askModel<T>(
  { id, thinking }: Model,
  key: string,
  { instructions, input, lightNote, schema, maxTokens, timeout, read }: Question<T>,
  stop: AbortSignal,
): Promise<Answer<T>> {
  try {
    const response = await fetch(ADDRESS, {
      method: "POST",
      headers: {
        "x-goog-api-key": key,
        "Content-Type": "application/json",
        "Api-Revision": "2026-05-20",
      },
      body: JSON.stringify({
        model: id,
        store: false,
        system_instruction: instructions,
        input:
          lightNote && thinking === "low" ? `${input}\n\n${lightNote}` : input,
        generation_config: {
          thinking_level: thinking,
          max_output_tokens: maxTokens,
        },
        response_format: { type: "text", mime_type: "application/json", schema },
      }),
      signal: AbortSignal.any([stop, AbortSignal.timeout(timeout)]),
    });

    if (!response.ok) {
      if (response.status === 429) return { ok: false, reason: "limit" };
      const isBusy = response.status >= 500;
      if (!isBusy) console.error(`Napkin: ${id} refused (${response.status}).`);
      return { ok: false, reason: isBusy ? "busy" : "unavailable" };
    }

    const { status, steps = [] } = (await response.json()) as {
      status?: string;
      steps?: { type: string; content?: { type: string; text?: string }[] }[];
    };
    const text = steps
      .filter(({ type }) => type === "model_output")
      .flatMap(({ content = [] }) => content)
      .map(({ text = "" }) => text)
      .join("");
    const data = status === "completed" ? read(JSON.parse(text)) : null;
    return data ? { ok: true, data } : { ok: false, reason: "unavailable" };
  } catch (error) {
    /* Too slow, no connection, or an answer that was cut off. */
    const { name, cause } = error as Error & { cause?: { code?: string } };
    const isSlow = name === "TimeoutError";
    if (!stop.aborted && !isSlow)
      console.error(`Napkin: ${id} failed (${cause?.code ?? name}).`);
    return { ok: false, reason: isSlow ? "busy" : "unavailable" };
  }
}
