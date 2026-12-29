"use client";

import { useSyncExternalStore } from "react";
import { Note } from "@/components/app/Note";
import { welcomeStore } from "@/lib/welcome-store";
import { useWorkspaceName } from "@/lib/workspace-store";

/** Says where you are, right after signing up or in. */
export function WelcomeNote() {
  const name = useWorkspaceName();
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
      You’re in {name}. Start with today’s tasks, or open
      Napkin to plan something new.
    </Note>
  );
}
