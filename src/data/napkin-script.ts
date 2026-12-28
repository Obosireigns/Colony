import type { AppIconName } from "@/components/app/icons";

/* What Napkin says and offers in every plan. The sample briefs have ready plans
   in src/data/plans. For any other brief Colony AI writes one, see
   src/lib/napkin-ai. */

export const currencies = ["USD", "EUR", "GBP", "NGN", "CAD"] as const;

export const teamLocations = [
  "Remote / global",
  "Africa",
  "Asia",
  "Europe",
  "Latin America",
  "North America",
  "Oceania",
] as const;

/** Appear one after another while Colony AI "reads" the brief. */
export const thinkingLines = [
  "Reading your brief",
  "Finding the goal, the deliverables and the audience",
  "Checking what is still missing",
];

/** What can be found in a brief. The deliverables are counted next to these. */
export const objectiveTopic = "Objective";
export const audienceTopic = "Audience";

export const constraintsQuestion = {
  topic: "Constraints",
  question: "Any budget, brand, or technical constraints to flag?",
  placeholder: "Not stated in the brief",
  hint: "If there are none, just say so.",
};

export const workstreamQuestion = {
  topic: "Workstream",
  question: "Will you handle the project internally, or need it end to end?",
  options: [
    { id: "studio", label: "Full studio: design + development" },
    { id: "design", label: "Design only" },
    { id: "development", label: "Development only" },
    { id: "other", label: "Other" },
  ],
  otherLabel: "What do you need?",
  otherPlaceholder: "e.g. Copywriting",
} as const;

/** For ideas that aren't about design or software. */
export const plainConstraintsQuestion = {
  ...constraintsQuestion,
  question: "Is there anything the plan has to work around?",
  hint: "For example a fixed date, a rule, or something you already have. If there’s nothing, just say so.",
};

/** Around a question that Colony AI wrote for one project. */
export const ownQuestion = {
  topic: "Approach",
  other: { id: "other", label: "Other" },
  otherLabel: "How will you do it?",
  otherPlaceholder: "A few words are enough",
} as const;

/** By how many of the two questions still need an answer. */
export const unclearMessages = [
  "All the important details are clear now.",
  "One important detail is still unclear. Answer it below, or continue without it.",
  "Some important details are still unclear. Answer them below, or continue without them.",
] as const;

export const planDepths = [
  {
    id: "thorough",
    label: "Thorough",
    icon: "brain",
    text: "A more considered plan, for complex or long briefs.",
    isRecommended: true,
  },
  {
    id: "quick",
    label: "Quick",
    icon: "bolt",
    text: "A lighter plan, for simple, well-scoped projects.",
    isRecommended: false,
  },
] as const satisfies readonly { icon: AppIconName; [key: string]: unknown }[];
