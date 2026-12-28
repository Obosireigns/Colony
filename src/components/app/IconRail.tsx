import { Avatar } from "@/components/ui/Avatar";
import { LogoMark } from "@/components/ui/Logo";
import { areas, settingsItem } from "@/data/navigation";
import { cn } from "@/lib/cn";
import { AppIcon } from "./icons";

const items = [...areas, settingsItem];

/**
 * A still picture of the rail, for DashboardScreen. The working one is
 * shell/Rail.tsx.
 */
export function IconRail({
  current,
  userName,
  className,
}: {
  current: string;
  userName: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-24 shrink-0 flex-col items-center border-r border-border-default pt-8 pb-6",
        className,
      )}
    >
      <LogoMark className="size-10" />
      <ul className="mt-14 flex flex-col gap-6">
        {items.map(({ label, icon }) => (
          <li
            key={label}
            className={cn(
              "type-sm flex flex-col items-center gap-1",
              label === current ? "text-primary-400" : "text-text-secondary",
            )}
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-lg",
                label === current && "bg-surface-2",
              )}
            >
              <AppIcon name={icon} />
            </span>
            {label}
          </li>
        ))}
      </ul>
      <div className="type-sm mt-auto flex flex-col items-center gap-2 text-text-secondary">
        <Avatar name={userName} decorative />
        Profile
      </div>
    </div>
  );
}
