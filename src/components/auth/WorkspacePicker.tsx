"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SpinnerIcon } from "@/components/ui/icons";
import { getAccount, openWorkspace, signOut } from "@/lib/account-store";
import { useAccount } from "@/lib/use-workspace";
import { AuthCard } from "./AuthCard";
import { useAuthStage } from "./AuthStage";
import { useSubmit } from "./use-submit";

/** One button for each workspace. It opens that workspace's dashboard. */
export function WorkspacePicker() {
  const router = useRouter();
  const { go } = useAuthStage();
  const account = useAccount();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const { isBusy, handleSubmit } = useSubmit(() => setChosenId(null));
  const workspaces = account?.workspaces ?? [];
  const count = workspaces.length;

  useEffect(() => {
    const current = getAccount();
    if (!current) router.replace("/signin");
    else if (current.workspaces.length === 0) router.replace("/signup/workspace");
  }, [router]);

  return (
    <AuthCard
      title="Pick a workspace"
      text={
        count > 0
          ? `You belong to ${count === 1 ? "1 workspace" : `${count} workspaces`}.`
          : "\u00a0"
      }
      footer={{
        link: "Create new workspace",
        href: "/signup/workspace",
        isNew: true,
      }}
    >
      <ul className="mt-6 flex flex-col gap-4 md:gap-6">
        {workspaces.map(({ id, name }) => (
          <li key={id}>
            <button
              type="button"
              /* Not "disabled", because that would drop the keyboard's place. */
              aria-disabled={isBusy}
              onClick={(event) =>
                handleSubmit(event, () => {
                  setChosenId(id);
                  openWorkspace(id);
                  return "/app/dashboard";
                })
              }
              className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-4 rounded-md border border-surface-3 bg-surface-2 px-5 py-3 text-left transition-colors duration-200 ease-out hover:border-border-strong hover:bg-surface-3"
            >
              <span className="type-base min-w-0 truncate">{name}</span>
              {chosenId === id ? (
                <span className="text-text-secondary">
                  <SpinnerIcon />
                  <span className="sr-only">Opening</span>
                </span>
              ) : (
                <span className="type-xs shrink-0 text-text-secondary uppercase">
                  Owner
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {account && (
        <p className="type-sm mt-6 text-center break-words text-text-secondary">
          Signed in as {account.email}.{" "}
          <button
            type="button"
            onClick={async () => {
              if (isBusy) return;
              /* Only after the form is out of sight, so nothing jumps. */
              await go("/signin");
              signOut();
            }}
            className="cursor-pointer rounded-sm text-text-primary underline transition-colors duration-200 ease-out hover:text-primary-300"
          >
            Sign out
          </button>
        </p>
      )}
    </AuthCard>
  );
}
