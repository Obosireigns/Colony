"use client";

import { useSyncExternalStore } from "react";
import { Note } from "@/components/app/Note";
import { useWorkspace } from "@/lib/use-workspace";
import { welcomeStore } from "@/lib/welcome-store";

/** Says where you are, right after signing up or in. */
export function WelcomeNote() {
  const workspace = useWorkspace();
  const welcome = useSyncExternalStore(
    welcomeStore.subscribe,
    welcomeStore.get,
    () => null,
  );
  if (!welcome || !workspace) return null;

  return (
    <Note
      title={welcome === "new" ? "Welcome to Colony." : "Welcome back."}
      onClose={() => welcomeStore.set(null)}
      className="mb-4 xl:mb-[30px]"
    >
      You’re in {workspace.name}.{" "}
      {welcome === "new"
        ? "It starts with a project and a team to explore. Open Napkin to plan your own."
        : "Start with today’s tasks, or open Napkin to plan something new."}
    </Note>
  );
}
