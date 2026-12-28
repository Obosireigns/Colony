import "server-only";
import type { Answer, FailReason } from "./types";

/* What every request to Napkin's server part goes through first. */

const WINDOW = 60 * 60 * 1000;
/** One plan takes two requests, so this is about 15 plans an hour. */
const MAX_REQUESTS = 30;
const MAX_BYTES = 64_000;

/* Counted in this server's memory. With more than one server each counts for
   itself, so Google's own limit is still the last stop. */
const visits = new Map<string, number[]>();

function isTooMany(request: Request) {
  const visitor =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  for (const [key, times] of visits) {
    if (now - times[times.length - 1] > WINDOW) visits.delete(key);
  }
  const recent = (visits.get(visitor) ?? []).filter(
    (time) => now - time < WINDOW,
  );
  if (recent.length >= MAX_REQUESTS) return true;
  visits.set(visitor, [...recent, now]);
  return false;
}

/** Gives the fields that were sent, or the answer to send back at once. */
export async function openRequest(
  request: Request,
): Promise<{ fields: Record<string, unknown> } | { refusal: Response }> {
  /* Only Colony's own pages may use the key. */
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return { refusal: failed("unavailable") };

  const text = await request.text();
  if (text.length > MAX_BYTES) return { refusal: failed("unavailable") };
  let fields: unknown;
  try {
    fields = JSON.parse(text);
  } catch {
    return { refusal: failed("unavailable") };
  }
  if (typeof fields !== "object" || fields === null)
    return { refusal: failed("unavailable") };
  if (isTooMany(request)) return { refusal: failed("tooMany") };
  return { fields: fields as Record<string, unknown> };
}

const statuses: Record<FailReason, number> = {
  notAProject: 422,
  tooMany: 429,
  limit: 429,
  busy: 503,
  offline: 503,
  unavailable: 502,
};

export function failed(reason: FailReason) {
  return reply({ ok: false, reason });
}

export function reply<T>(answer: Answer<T>) {
  return Response.json(answer, {
    status: answer.ok ? 200 : statuses[answer.reason],
    headers: { "Cache-Control": "no-store" },
  });
}

/** Text on one line and not too long, or "" when it isn't text. */
export function tidy(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > maxLength
    ? `${text.slice(0, maxLength - 1).trimEnd()}…`
    : text;
}
