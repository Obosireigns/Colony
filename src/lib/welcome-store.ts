import { createTabStore } from "./tab-store";

/** Set after making a workspace or signing in, until the welcome line is closed. */
export const welcomeStore = createTabStore<"new" | "back">("colony-welcome", {
  read: (stored) => (stored === "new" || stored === "back" ? stored : null),
});
