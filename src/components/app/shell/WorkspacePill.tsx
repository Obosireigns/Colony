import { Avatar } from "@/components/ui/Avatar";
import { workspace } from "@/data/dashboard";
import { cn } from "@/lib/cn";

/** Which workspace this is. The demo has only one, so there is no arrow. */
export function WorkspacePill({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "type-base flex shrink-0 items-center gap-3 rounded-full border-[1.5px] border-surface-3 p-[5px] pr-5",
        className,
      )}
    >
      <Avatar name={workspace.name} size="lg" decorative />
      <span className="truncate">{workspace.name}</span>
    </p>
  );
}
