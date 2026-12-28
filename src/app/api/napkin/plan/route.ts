import { readDeliverables } from "@/lib/napkin-ai/read-brief";
import { failed, openRequest, reply, tidy } from "@/lib/napkin-ai/request";
import { MAX_ANSWER, MAX_BRIEF } from "@/lib/napkin-ai/types";
import { writePlan } from "@/lib/napkin-ai/write-plan";

/** In seconds. */
export const maxDuration = 60;

/** Writes the plan for a brief that was read, with the user's answers. */
export async function POST(request: Request) {
  const opened = await openRequest(request);
  if ("refusal" in opened) return opened.refusal;

  const { fields } = opened;
  const { brief, days } = fields;
  const deliverables = readDeliverables(fields.deliverables);
  if (
    typeof brief !== "string" ||
    !brief.trim() ||
    brief.length > MAX_BRIEF ||
    typeof days !== "number" ||
    !(days >= 1) ||
    deliverables.length === 0
  )
    return failed("unavailable");

  return reply(
    await writePlan({
      brief: brief.trim(),
      name: tidy(fields.name, 60),
      summary: tidy(fields.summary, 400),
      deliverables,
      days: Math.min(400, Math.round(days)),
      depth: fields.depth === "quick" ? "quick" : "thorough",
      workstream: tidy(fields.workstream, 120) || undefined,
      question: tidy(fields.question, 140) || undefined,
      constraints: tidy(fields.constraints, MAX_ANSWER) || undefined,
      budget: tidy(fields.budget, 60) || undefined,
    }),
  );
}
