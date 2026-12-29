"use client";

import { Avatar } from "@/components/ui/Avatar";
import { useWorkspace } from "@/lib/use-workspace";
import { cn } from "@/lib/cn";

/** Which workspace this is. It keeps its place until the browser knows. */
export function WorkspacePill({ className }: { className?: string }) {
  const workspace = useWorkspace();
  const name = workspace?.name ?? "";
  return (
    <p
      className={cn(
        "type-base flex shrink-0 items-center gap-3 rounded-full border-[1.5px] border-surface-3 p-[5px] pr-5",
        className,
      )}
    >
      <Avatar name={name} src={workspace?.logo} size="lg" decorative />
      {/* A longer name is smaller, so more of it fits. */}
      <span className={cn("truncate", name.length > 14 && "type-sm")}>
        {name}
      </span>
    </p>
  );
}
