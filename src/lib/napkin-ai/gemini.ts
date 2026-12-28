import "server-only";
import type { Answer } from "./types";

/* The only place that talks to Google. The key is read here, on the server, and
   never reaches the browser. */

const ADDRESS = "https://generativelanguage.googleapis.com/v1beta/interactions";

/* The first one answers soonest. The backup writes good plans too, but is often
   busy. Both have a free tier. */
const main = { id: "gemini-3.5-flash-lite", thinking: "medium" };
const backup = { id: "gemini-helium", thinking: "low" };

/** Until this many milliseconds have passed there is time for another try. */
const LAST_TRY = 20_000;

interface Question<T> {
  instructions: string;
  input: string;
  /** The exact form of the answer, as a JSON Schema. */
  schema: object;
  maxTokens: number;
  /** After this many milliseconds without an answer the backup is asked too. */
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

  /* Whoever has a usable answer first wins, and the other one is stopped. */
  const startedAt = Date.now();
  const stop = new AbortController();
  const ask = async (model: typeof main) => {
    const askedAt = Date.now();
    const answer = await askModel(model, key, question, stop.signal);
    /* Never the brief or the key, only how it went. */
    if (!stop.signal.aborted) {
      console.info(
        `Napkin: ${model.id} ${answer.ok ? "answered" : answer.reason} in ${Date.now() - askedAt} ms`,
      );
    }
    return answer;
  };

  const first = ask(main);
  const second = (async () => {
    const early = await Promise.race([first, wait(question.patience)]);
    return early?.ok ? early : ask(backup);
  })();

  const winner = await Promise.race([first, second]);
  let answer = winner.ok
    ? winner
    : ((await Promise.all([first, second])).find(({ ok }) => ok) ?? winner);
  /* A busy moment is often over in seconds. Try once more, unless this took
     long already. */
  if (!answer.ok && answer.reason !== "limit" && Date.now() - startedAt < LAST_TRY) {
    await wait(2000);
    answer = await ask(main);
  }
  stop.abort();
  return answer;
}

const wait = (time: number) =>
  new Promise<null>((resolve) => setTimeout(() => resolve(null), time));

async function askModel<T>(
  { id, thinking }: typeof main,
  key: string,
  { instructions, input, schema, maxTokens, timeout, read }: Question<T>,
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
        input,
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
