import { useSyncExternalStore } from "react";
import { getAccount, getWorkspace, subscribeToAccount } from "./account-store";

/** Who is signed in, or null. Undefined until the browser knows. */
export function useAccount() {
  return useSyncExternalStore(subscribeToAccount, getAccount, () => undefined);
}

/** The open workspace, or null. Undefined until the browser knows. */
export function useWorkspace() {
  return useSyncExternalStore(subscribeToAccount, getWorkspace, () => undefined);
}
