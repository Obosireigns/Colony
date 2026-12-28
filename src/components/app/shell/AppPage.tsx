import { Suspense, type ReactNode } from "react";
import { AppIcon } from "@/components/app/icons";
import { AreaMenu } from "./AreaMenu";

/**
 * Wrap every app page in this: it draws the top bar with the page's title,
 * then the page itself with the right space around it.
 */
export function AppPage({
  title,
  titleAside,
  subtitle,
  children,
}: {
  title: ReactNode;
  /** Sits beside the title, e.g. a quiet button. */
  titleAside?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <header className="flex items-center gap-4 border-b border-surface-3 bg-background p-4 md:sticky md:top-0 md:z-10 md:min-h-31 md:px-10 md:py-0 xl:gap-7">
        <Suspense
          fallback={<div className="size-11 shrink-0 min-[72rem]:hidden" />}
        >
          <AreaMenu />
        </Suspense>
        {/* Fixed to the top, so the title stays put however long the subtitle
            is. There is room for two lines. */}
        <div className="min-w-0 flex-1 self-start md:pt-8 md:pb-3">
          <div className="flex items-baseline gap-3">
            <h1 className="type-xl md:type-2xl">{title}</h1>
            {titleAside}
          </div>
          {subtitle && (
            <p className="type-sm text-text-secondary 2xl:type-base">
              {subtitle}
            </p>
          )}
        </div>
        <SearchField />
        <NotificationsButton />
      </header>
      <div className="flex flex-1 flex-col px-4 py-6 md:px-10 md:py-10">
        {children}
      </div>
    </>
  );
}

/* Search and notifications have nothing behind them yet, so both are switched
   off. */

function SearchField() {
  return (
    <div className="relative hidden w-80 shrink-0 text-text-secondary/75 xl:block 2xl:w-[370px]">
      <AppIcon
        name="search"
        className="absolute top-1/2 left-5 size-6 -translate-y-1/2"
      />
      <input
        type="search"
        disabled
        aria-label="Search"
        placeholder="Search tasks, projects, owner…"
        className="type-base pointer-events-none h-[58px] w-full rounded-lg border-[1.5px] border-surface-3 bg-surface-1 pr-2 pl-14 placeholder:text-text-secondary/75"
      />
    </div>
  );
}

function NotificationsButton() {
  return (
    <span className="shrink-0 max-md:hidden">
      <button
        type="button"
        disabled
        aria-label="Notifications"
        className="pointer-events-none flex size-11 items-center justify-center rounded-full border border-surface-3 bg-surface-2 text-text-secondary/75 xl:size-15"
      >
        <AppIcon name="bell" />
      </button>
    </span>
  );
}
