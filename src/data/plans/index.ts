import { brandPlan } from "./brand";
import { campaignPlan } from "./campaign";
import type { Plan, PlanId } from "./types";
import { websitePlan } from "./website";

export type { Depth, Plan, PlanContent, PlanId, Scope } from "./types";

/** In the order of the chips under the text box. */
export const plans: Plan[] = [brandPlan, campaignPlan, websitePlan];

export function findPlan(id: PlanId) {
  return plans.find((plan) => plan.id === id) ?? websitePlan;
}

/**
 * The ready plan that is closest to an idea, for when Colony AI can't write one.
 * This only counts words: a plan gets a point for each of its keywords
 * in the text, and longer texts that mention several things go to the plan they
 * mention most. isMatch is false when no plan is mentioned at all.
 */
export function matchPlan(idea: string): { plan: Plan; isMatch: boolean } {
  const text = idea.trim().toLowerCase();
  const own = plans.find(({ brief }) => brief.trim().toLowerCase() === text);
  if (own) return { plan: own, isMatch: true };

  /* Only whole words count: "app" is not in "apple". */
  const words = ` ${text.replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `
    /* "A brand new site" isn't about a brand. */
    .replaceAll(" brand new ", " new ");
  const scored = plans
    .map((plan) => {
      const places = plan.keywords
        .map((keyword) => words.indexOf(` ${keyword} `))
        .filter((place) => place >= 0);
      return { plan, score: places.length, first: Math.min(...places) };
    })
    /* With the same score, what is mentioned first matters most. */
    .sort((a, b) => b.score - a.score || a.first - b.first);

  const best = scored[0];
  return best.score > 0
    ? { plan: best.plan, isMatch: true }
    : { plan: websitePlan, isMatch: false };
}
