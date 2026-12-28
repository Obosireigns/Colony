import { readBrief } from "@/lib/napkin-ai/read-brief";
import { failed, openRequest, reply } from "@/lib/napkin-ai/request";
import { MAX_BRIEF } from "@/lib/napkin-ai/types";

/** In seconds. */
export const maxDuration = 60;

/** Reads a brief and says what the project is. */
export async function POST(request: Request) {
  const opened = await openRequest(request);
  if ("refusal" in opened) return opened.refusal;

  const { brief } = opened.fields;
  if (typeof brief !== "string" || brief.length > MAX_BRIEF)
    return failed("unavailable");
  if (!brief.trim()) return failed("notAProject");
  return reply(await readBrief(brief.trim()));
}
