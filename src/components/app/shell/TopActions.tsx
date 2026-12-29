"use client";

import { AppIcon } from "@/components/app/icons";
import { cn } from "@/lib/cn";
import { useNotices } from "@/lib/notices";
import { openTopPanel } from "@/lib/top-panel-store";

const round =
  "relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-surface-3 bg-surface-2 text-text-secondary transition-colors duration-200 ease-out hover:border-border-strong hover:text-text-primary";

/** Search and the bell. Where the wide field doesn't fit, a button stands in. */
export function TopActions() {
  return (
    <div className="flex shrink-0 items-center gap-2 max-md:ml-auto md:gap-4 xl:gap-7">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => openTopPanel("search")}
        className="type-base hidden h-[58px] w-80 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-surface-3 bg-surface-1 px-5 text-left text-text-secondary transition-colors duration-200 ease-out hover:border-border-strong hover:text-text-primary xl:flex 2xl:w-[370px]"
      >
        <AppIcon name="search" className="size-6 shrink-0" />
        <span className="truncate">Search tasks, projects, owner…</span>
      </button>
      <button
        type="button"
        aria-label="Search"
        aria-haspopup="dialog"
        onClick={() => openTopPanel("search")}
        className={cn(round, "xl:hidden")}
      >
        <AppIcon name="search" />
      </button>
      <Bell />
    </div>
  );
}

function Bell() {
  const count = useNotices()?.notices.filter(({ isNew }) => isNew).length ?? 0;
  return (
    <button
      type="button"
      aria-label={count > 0 ? `Notifications, ${count} new` : "Notifications"}
      aria-haspopup="dialog"
      onClick={() => openTopPanel("notifications")}
      className={cn(round, "xl:size-15")}
    >
      <span className="relative">
        <AppIcon name="bell" />
        <span
          aria-hidden
          className={cn(
            "absolute top-0 right-0 size-2.5 rounded-full border-2 border-surface-2 bg-primary-400 box-content transition-[scale] duration-250 ease-out motion-reduce:transition-none",
            count === 0 && "scale-0",
          )}
        />
      </span>
    </button>
  );
}
