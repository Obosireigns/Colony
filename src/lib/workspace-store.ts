import { useSyncExternalStore } from "react";
import { workspace } from "@/data/dashboard";
import { createTabStore } from "./tab-store";

export const WORKSPACE_LENGTH = 40;

/** The name of the workspace that was picked or made. Null is the usual one. */
export const workspaceStore = createTabStore<string>("colony-workspace", {
  read: (stored) =>
    typeof stored === "string" &&
    stored.trim() !== "" &&
    stored.length <= WORKSPACE_LENGTH
      ? stored
      : null,
});

export function useWorkspaceName() {
  return useSyncExternalStore(
    workspaceStore.subscribe,
    () => workspaceStore.get() ?? workspace.name,
    () => workspace.name,
  );
}
