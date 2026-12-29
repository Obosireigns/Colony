import { getAccount } from "@/lib/account-store";

/* The people in the workspace. Napkin assigns by role, the project board shows
   who does what, and Team Pulse groups by department. */

export const roles = [
  "Project Manager",
  "Product Designer",
  "Motion Designer",
  "Illustrator",
  "Copywriter",
  "Marketing Lead",
  "Frontend Engineer",
  "Backend Engineer",
  "QA Engineer",
  "Accessibility Specialist",
] as const;
export type Role = (typeof roles)[number];

export interface Member {
  id: string;
  name: string;
  /** What they may change in the workspace, not what they do. */
  access: "Owner" | "Admin" | "Member";
  role: Role;
  department: "Design" | "Engineering" | "Marketing" | "Operations";
}

/* Nobody is an Illustrator or an Accessibility Specialist, on purpose: tasks
   that need one stay unassigned until you choose somebody. */
export const members: Member[] = [
  /* The user. In the app this is the name they signed up with. */
  { id: "nadia", get name() { return getAccount()?.name ?? "Nadia Adair"; }, access: "Owner", role: "Product Designer", department: "Design" },
  { id: "felix", name: "Felix", access: "Admin", role: "Frontend Engineer", department: "Engineering" },
  { id: "marcus", name: "Marcus Ellingford", access: "Member", role: "Project Manager", department: "Operations" },
  { id: "rohan", name: "Rohan", access: "Member", role: "Marketing Lead", department: "Marketing" },
  { id: "owen", name: "Owen", access: "Member", role: "Backend Engineer", department: "Engineering" },
  { id: "kit", name: "Kit", access: "Member", role: "Motion Designer", department: "Design" },
  { id: "elise", name: "Elise", access: "Member", role: "Copywriter", department: "Marketing" },
  { id: "selma", name: "Selma", access: "Member", role: "QA Engineer", department: "Engineering" },
];

/** Who is signed in: the owner of the workspace. */
export const currentUserId = "nadia";

export function findMember(id: string | null) {
  return members.find((member) => member.id === id);
}

export function findByRole(role: Role | null) {
  return members.find((member) => member.role === role);
}
