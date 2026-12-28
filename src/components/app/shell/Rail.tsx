import Link from "next/link";
import { AppIcon, type AppIconName } from "@/components/app/icons";
import { Avatar } from "@/components/ui/Avatar";
import { LogoMark } from "@/components/ui/Logo";
import { workspace } from "@/data/dashboard";
import { currentUserId, findMember } from "@/data/team";
import { areas, settingsItem, type NavArea } from "@/data/navigation";
import { cn } from "@/lib/cn";
import { Unavailable } from "./Unavailable";

const me = findMember(currentUserId);

/** The main areas: a rail on the left, or a bar at the bottom on phones. */
export function Rail({
  pathname,
  currentArea,
}: {
  pathname: string;
  currentArea?: NavArea;
}) {
  return (
    <div className="flex shrink-0 border-surface-3 bg-background max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:border-t max-md:pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:h-svh md:w-[101px] md:flex-col md:items-center md:overflow-y-auto md:[scrollbar-width:none] md:border-r md:pt-12 md:pb-12">
      <Link
        href="/"
        aria-label="Colony website"
        className="rounded-lg focus-visible:-outline-offset-2 max-md:hidden"
      >
        <LogoMark className="size-11" />
      </Link>
      <nav aria-label="Main areas" className="w-full md:mt-17.5">
        <ul className="flex max-md:px-2 md:flex-col md:gap-3">
          {areas.map((area) => {
            const isCurrent = area === currentArea;
            return (
              <li key={area.label} className="max-md:flex-1">
                <Link
                  href={area.href}
                  aria-current={
                    isCurrent
                      ? pathname === area.href
                        ? "page"
                        : "true"
                      : undefined
                  }
                  className={cn(
                    "group flex flex-col items-center rounded-lg transition-colors duration-200 ease-out focus-visible:-outline-offset-2 max-md:py-2 md:mx-2 md:py-1.5",
                    isCurrent
                      ? "text-primary-400"
                      : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  <RailIcon
                    name={area.icon}
                    className={
                      isCurrent
                        ? "bg-surface-2"
                        : "transition-colors duration-200 ease-out group-hover:bg-surface-1"
                    }
                  />
                  <span className="type-sm mt-1.5 max-md:mt-0.5">
                    {area.label}
                  </span>
                </Link>
              </li>
            );
          })}
          <li className="max-md:hidden">
            <Unavailable className="flex flex-col items-center gap-1.5 py-1.5">
              <RailIcon name={settingsItem.icon} />
              <span className="type-sm">{settingsItem.label}</span>
            </Unavailable>
          </li>
        </ul>
      </nav>
      <Unavailable className="mt-auto flex flex-col items-center gap-1.5 pt-6 max-md:hidden">
        <Avatar
          name={me?.name ?? workspace.owner}
          size="lg"
          decorative
        />
        <span className="type-sm">Profile</span>
      </Unavailable>
    </div>
  );
}

function RailIcon({
  name,
  className,
}: {
  name: AppIconName;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-9 items-center justify-center rounded-md",
        className,
      )}
    >
      <AppIcon name={name} />
    </span>
  );
}
