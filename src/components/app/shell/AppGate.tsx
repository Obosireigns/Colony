"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAccount } from "@/lib/use-workspace";

/** The app is only for people who are signed in and have a workspace. */
export function AppGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const account = useAccount();
  const next =
    account === null
      ? "/signin"
      : account?.workspaces.length === 0
        ? "/signup/workspace"
        : null;

  useEffect(() => {
    if (next) router.replace(next);
  }, [next, router]);

  return next ? null : children;
}
