import type { Role } from "./team";

/* Who could take over work that needs another role, the closest first. Team
   Pulse uses it for its suggestions when nobody with the right role has room. */
export const closeRoles: Record<Role, Role[]> = {
  "Project Manager": ["Marketing Lead"],
  "Product Designer": ["Motion Designer", "Illustrator"],
  "Motion Designer": ["Product Designer", "Illustrator"],
  Illustrator: ["Motion Designer", "Product Designer"],
  Copywriter: ["Marketing Lead"],
  "Marketing Lead": ["Copywriter", "Project Manager"],
  "Frontend Engineer": ["Backend Engineer"],
  "Backend Engineer": ["Frontend Engineer"],
  "QA Engineer": ["Accessibility Specialist", "Frontend Engineer"],
  "Accessibility Specialist": ["QA Engineer", "Product Designer"],
};
