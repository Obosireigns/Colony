"use client";

import Link from "next/link";
import { AppIcon } from "@/components/app/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/icons";
import { signOut } from "@/lib/account-store";
import { closeTopPanel } from "@/lib/top-panel-store";
import { useAccount, useWorkspace } from "@/lib/use-workspace";

/** Who is signed in, a way to another workspace, and a way out. */
export function AccountPanel({ titleId }: { titleId: string }) {
  const account = useAccount();
  const workspace = useWorkspace();
  if (!account) return null;

  return (
    <>
      <header className="flex min-h-16 shrink-0 items-center border-b border-surface-3 pr-2.5 pl-5">
        <h2
          id={titleId}
          data-autofocus
          tabIndex={-1}
          className="type-lg mr-auto outline-none"
        >
          Your account
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={closeTopPanel}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
        >
          <CloseIcon />
        </button>
      </header>
      <div className="flex flex-col gap-5 overflow-y-auto p-5">
        <div className="flex items-center gap-4">
          <Avatar name={account.name} size="xl" decorative />
          <div className="min-w-0">
            <p className="type-lg break-words">{account.name}</p>
            <p className="type-sm break-words text-text-secondary">
              {account.email}
            </p>
          </div>
        </div>
        <Link
          href="/signin/workspace"
          onClick={closeTopPanel}
          className="flex min-h-[54px] items-center gap-4 rounded-md border border-surface-3 bg-surface-2 px-4 py-2.5 transition-colors duration-200 ease-out hover:border-border-strong hover:bg-surface-3"
        >
          <span className="min-w-0 flex-1">
            <span className="type-base block truncate">{workspace?.name}</span>
            <span className="type-sm block text-text-secondary">
              Switch workspace
            </span>
          </span>
          <AppIcon name="chevron" className="size-4 text-text-secondary" />
        </Link>
        <Button
          variant="outline"
          onClick={() => {
            closeTopPanel();
            /* AppGate then opens the sign-in page. */
            signOut();
          }}
        >
          Sign out
        </Button>
      </div>
    </>
  );
}
