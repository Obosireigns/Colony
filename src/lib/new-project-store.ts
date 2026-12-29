import { workspaceScope } from "./account-store";
import { createTabStore } from "./tab-store";

/**
 * Set when Napkin creates a project. "gathering" while its tasks come onto the
 * board, then "ready" until the note about it is closed.
 */
export const newProjectStore = createTabStore<"gathering" | "ready">(
  "colony-new-project",
  {
    scope: workspaceScope,
    read: (stored) =>
      stored === "gathering" || stored === "ready" ? stored : null,
  },
);
