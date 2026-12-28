import { createTabStore } from "./tab-store";

/** True after signing up or in, until the welcome line is closed. */
export const welcomeStore = createTabStore<true>("colony-welcome", {
  read: (stored) => (stored === true ? true : null),
});
