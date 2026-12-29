import { Suspense, type ReactNode } from "react";
import { AreaMenu } from "./AreaMenu";
import { TopActions } from "./TopActions";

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
      <header className="flex items-center gap-4 max-md:flex-wrap border-b border-surface-3 bg-background p-4 md:sticky md:top-0 md:z-10 md:min-h-31 md:px-10 md:py-0 xl:gap-7">
        <Suspense
          fallback={<div className="size-11 shrink-0 min-[72rem]:hidden" />}
        >
          <AreaMenu />
        </Suspense>
        {/* Fixed to the top, so the title stays put however long the subtitle
            is. There is room for two lines. On phones it has a line of its own,
            under the buttons. */}
        <div className="min-w-0 flex-1 max-md:order-last max-md:basis-full self-start md:pt-8 md:pb-3">
          <div className="flex items-baseline gap-3">
            <h1 className="type-xl min-w-0 break-words md:type-2xl">{title}</h1>
            {titleAside}
          </div>
          {subtitle && (
            <p className="type-sm text-text-secondary 2xl:type-base">
              {subtitle}
            </p>
          )}
        </div>
        <TopActions />
      </header>
      <div className="flex flex-1 flex-col px-4 py-6 md:px-10 md:py-10">
        {children}
      </div>
    </>
  );
}
