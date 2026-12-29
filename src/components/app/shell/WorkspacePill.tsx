"use client";

import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { useWorkspaceName } from "@/lib/workspace-store";

/** Which workspace this is: the one picked after signing in. */
export function WorkspacePill({ className }: { className?: string }) {
  const name = useWorkspaceName();
  return (
    <p
      className={cn(
        "type-base flex shrink-0 items-center gap-3 rounded-full border-[1.5px] border-surface-3 p-[5px] pr-5",
        className,
      )}
    >
      <Avatar name={name} size="lg" decorative />
      {/* A longer name is smaller, so more of it fits. */}
      <span className={cn("truncate", name.length > 14 && "type-sm")}>
        {name}
      </span>
    </p>
  );
}
