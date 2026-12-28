"use client";

import { useSyncExternalStore } from "react";
import { Note } from "@/components/app/Note";
import { workspace } from "@/data/dashboard";
import { welcomeStore } from "@/lib/welcome-store";

/** Says where you are, right after signing up or in. */
export function WelcomeNote() {
  const isShown = useSyncExternalStore(
    welcomeStore.subscribe,
    welcomeStore.get,
    () => null,
  );
  if (!isShown) return null;

  return (
    <Note
      title="Welcome to Colony."
      onClose={() => welcomeStore.set(null)}
      className="mb-4 xl:mb-[30px]"
    >
      This is the {workspace.name} workspace. Start with today’s tasks, or open
      Napkin to plan something new.
    </Note>
  );
}
