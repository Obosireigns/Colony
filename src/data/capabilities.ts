import { workload } from "./demo";

/* Sample content for the capability cards. It tells the same story as the
   product demo: same project, same people, same clients. */

export const plan = {
  brief: "Create a website for Fieldwork Studio.",
  project: "Fieldwork website",
  phases: [
    { name: "Discover & define", detail: "Brief, pages and content", tasks: 3 },
    { name: "Design & build", detail: "Copy, layouts and development", tasks: 6 },
    { name: "Review & launch", detail: "Feedback, checks and handoff", tasks: 3 },
  ],
};

export const projects = [
  { name: "Fieldwork website", client: "Fieldwork Studio", done: 4, total: 12 },
  { name: "Launch campaign", client: "Form & Field", done: 4, total: 8 },
  { name: "Client onboarding", client: "Boreal", done: 2, total: 7 },
];

export const team = {
  capacity: workload.capacity,
  people: workload.people,
  suggestion: { task: "Case study text", person: "Maya" },
};

export const clients = {
  stages: [
    { name: "New", count: 2 },
    { name: "Proposal", count: 1 },
    { name: "Active", count: 3 },
  ],
  lead: {
    name: "Fieldwork Studio",
    nextStep: "Review project milestones",
    when: "Friday · 11:30",
  },
  others: [
    { name: "Form & Field", project: "Launch campaign" },
    { name: "Boreal", project: "Client onboarding" },
  ],
};
