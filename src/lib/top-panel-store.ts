import { useSyncExternalStore } from "react";

export type TopPanelName = "search" | "notifications" | "account";

interface State {
  open: TopPanelName | null;
  /** Goes up with every opening, so a panel always starts fresh. */
  visit: number;
}

/* Any button in the app can open a panel, and the app's frame shows it. */
const closed: State = { open: null, visit: 0 };
let state = closed;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((listener) => listener());
}

export function openTopPanel(open: TopPanelName) {
  set({ open, visit: state.visit + 1 });
}

export function closeTopPanel() {
  if (state.open) set({ ...state, open: null });
}

export function useTopPanel() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => state,
    () => closed,
  );
}
