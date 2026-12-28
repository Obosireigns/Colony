/* Sample content for "See it in action". One project, Fieldwork Studio's new
   website, runs through all four screens. */

export const brief =
  "A website for Fieldwork Studio. Five pages, a contact form, live in six weeks.";

export const planPhases = [
  {
    name: "Discover & define",
    tasks: ["Kickoff call", "Page list", "Content check"],
  },
  {
    name: "Design & build",
    tasks: [
      "Homepage copy",
      "Page layouts",
      "Homepage design",
      "Case study text",
      "Contact form",
      "Mobile layouts",
    ],
  },
  {
    name: "Review & launch",
    tasks: ["Client feedback", "Final checks", "Go live"],
  },
];

export const boardColumns = ["To do", "In progress", "In review", "Done"] as const;

export interface BoardTask {
  title: string;
  column: (typeof boardColumns)[number];
  priority: "High" | "Medium" | "Low";
  person: string;
  due: string;
}

/* The tasks of the plan's second phase. */
export const boardTasks: BoardTask[] = [
  { title: "Contact form", column: "To do", priority: "Medium", person: "Arjun", due: "24 Jul" },
  { title: "Mobile layouts", column: "To do", priority: "High", person: "Arjun", due: "28 Jul" },
  { title: "Homepage design", column: "In progress", priority: "High", person: "Sam", due: "17 Jul" },
  { title: "Case study text", column: "In progress", priority: "Medium", person: "Arjun", due: "21 Jul" },
  { title: "Homepage copy", column: "In review", priority: "High", person: "Maya", due: "14 Jul" },
  { title: "Page layouts", column: "Done", priority: "Low", person: "Sam", due: "10 Jul" },
];

export const workload = {
  capacity: 40,
  people: [
    { name: "Arjun", role: "Development", hours: 48 },
    { name: "Maya", role: "Writing", hours: 26 },
    { name: "Sam", role: "Design", hours: 20 },
  ],
  /* What Colony suggests. After these, everyone is under capacity. */
  moves: [
    { task: "Mobile layouts", hours: 10, from: "Arjun", to: "Sam" },
    { task: "Case study text", hours: 4, from: "Arjun", to: "Maya" },
  ],
};

export const clientStages = ["New", "Proposal", "Active"] as const;

export const clientCards = [
  { name: "Oak & Ember", work: "Brand refresh", stage: 0 },
  { name: "Pine & Salt", work: "Menu design", stage: 0 },
  { name: "Rose Apothecary", work: "Online shop", stage: 1 },
  { name: "Fieldwork Studio", work: "New website", stage: 2 },
  { name: "Form & Field", work: "Launch campaign", stage: 2 },
  { name: "Boreal", work: "Client onboarding", stage: 2 },
];
