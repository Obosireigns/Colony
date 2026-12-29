export const workspace = { name: "Lantern House", owner: "Nadia" };

/** What the user can pick after signing in. */
export const myWorkspaces = [
  { name: workspace.name, access: "Owner" },
  { name: "Personal Workspace", access: "Owner" },
];

export const priorities = ["High", "Medium", "Low"] as const;
export type Priority = (typeof priorities)[number];

/* What follows is only for the still picture of the dashboard on the website. Its
   numbers agree with its task list. The working dashboard counts everything in
   the project, see src/lib/my-day.ts. */

export interface FocusTask {
  title: string;
  priority: Priority;
  due: string;
  isOverdue?: boolean;
  isDone?: boolean;
}

export const focusTasks: FocusTask[] = [
  {
    title: "QA and content loading for website",
    priority: "High",
    due: "Overdue",
    isOverdue: true,
  },
  {
    title: "Website refresh with new branding",
    priority: "Medium",
    due: "Due today",
  },
  {
    title: "Submit logo draft",
    priority: "Low",
    due: "Due Friday",
    isDone: true,
  },
];

export const stats = [
  { label: "Active projects", value: 7 },
  { label: "Tasks done", value: 1, note: "of 3" },
  { label: "In progress", value: 2, note: "tasks" },
  { label: "Overdue", value: 1, note: "task", isUrgent: true },
];

export const activity = [
  {
    person: "Marcus Ellingford",
    action: "completed",
    task: "Daily Facebook group engagement",
    time: "35 mins ago",
    status: "Done",
  },
  {
    person: "Marcus Ellingford",
    action: "commented on",
    task: "Daily Reddit outreach",
    time: "44 mins ago",
    status: "Comment",
  },
] as const;
