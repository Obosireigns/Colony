import { Avatar } from "@/components/ui/Avatar";
import { findArea } from "@/data/navigation";
import { cn } from "@/lib/cn";
import { AppIcon } from "./icons";

const items = findArea("/app/dashboard")?.items ?? [];

/**
 * A still picture of the Work menu, for DashboardScreen. The working one is
 * shell/SubNav.tsx.
 */
export function SubNav({
  current,
  workspaceName,
  className,
}: {
  current: string;
  workspaceName: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-60 shrink-0 flex-col border-r border-border-default pt-7",
        className,
      )}
    >
      <div className="type-base mx-4 flex items-center gap-3 rounded-full border-[1.5px] border-border-default p-1.5 pr-4">
        <Avatar name={workspaceName} decorative />
        <span className="flex-1">{workspaceName}</span>
        <AppIcon name="chevron" className="size-4" />
      </div>
      <ul className="mt-9">
        {items.map(({ label, icon }) => (
          <li
            key={label}
            className={cn(
              "type-base flex h-[52px] items-center gap-3 border-r-2 pl-5",
              label === current
                ? "border-primary-400 bg-surface-1 text-primary-400"
                : "border-transparent text-text-secondary",
            )}
          >
            <AppIcon name={icon} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
