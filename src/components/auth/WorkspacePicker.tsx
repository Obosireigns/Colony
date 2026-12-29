"use client";

import { useState } from "react";
import { SpinnerIcon } from "@/components/ui/icons";
import { myWorkspaces } from "@/data/dashboard";
import { workspaceStore } from "@/lib/workspace-store";
import { useSubmit } from "./use-submit";

/** One button for each workspace. It opens the dashboard under that name. */
export function WorkspacePicker() {
  const [chosen, setChosen] = useState<string | null>(null);
  const { isBusy, handleSubmit } = useSubmit("/app/dashboard", () =>
    setChosen(null),
  );

  return (
    <ul className="mt-6 flex flex-col gap-4 md:gap-6">
      {myWorkspaces.map(({ name, access }) => (
        <li key={name}>
          <button
            type="button"
            /* Not "disabled", because that would drop the keyboard's place. */
            aria-disabled={isBusy}
            onClick={(event) => {
              if (isBusy) return;
              setChosen(name);
              workspaceStore.set(name);
              handleSubmit(event);
            }}
            className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-4 rounded-md border border-surface-3 bg-surface-2 px-5 py-3 text-left transition-colors duration-200 ease-out hover:border-border-strong hover:bg-surface-3"
          >
            <span className="type-base min-w-0 truncate">{name}</span>
            {chosen === name ? (
              <span className="text-text-secondary">
                <SpinnerIcon />
                <span className="sr-only">Opening</span>
              </span>
            ) : (
              <span className="type-xs shrink-0 text-text-secondary uppercase">
                {access}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
