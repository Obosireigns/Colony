import type { ReactNode } from "react";

interface DemoPanelProps {
  title: string;
  text: string;
  /** The button that does the same as the control inside the screen. */
  action: ReactNode;
  /** Read out by screen readers when something changes. */
  status: string;
  children: ReactNode;
}

/** One tab of the demo: a short text and, next to it, a working screen. */
export function DemoPanel({
  title,
  text,
  action,
  status,
  children,
}: DemoPanelProps) {
  return (
    <div className="grid gap-6 rounded-xl border border-border-default bg-surface-1 p-3 stack:h-full stack:grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[4fr_9fr] lg:stack:grid-rows-1 deck:h-full deck:grid-rows-[auto_minmax(0,1fr)] deck:gap-3">
      <div className="flex flex-col items-start gap-6 px-3 pt-3 md:max-lg:flex-row md:max-lg:items-center md:max-lg:justify-between lg:justify-between lg:p-6 deck:items-stretch deck:gap-2.5 deck:px-1 deck:pt-1">
        <div>
          <h3 className="type-2xl text-balance deck:text-lg deck:leading-snug">{title}</h3>
          <p className="type-base mt-3 max-w-[26rem] text-text-secondary deck:hidden">
            {text}
          </p>
        </div>
        <div className="shrink-0 deck:*:w-full">{action}</div>
        <p role="status" className="sr-only">
          {status}
        </p>
      </div>
      <div className="flex min-h-[25rem] flex-col overflow-hidden rounded-lg border border-border-default bg-background stack:min-h-0 deck:min-h-0 deck:overflow-y-auto deck:[scrollbar-width:none]">
        {children}
      </div>
    </div>
  );
}

/** The bar along the top of a screen. */
export function ScreenBar({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-border-default px-4 py-2 deck:sticky deck:top-0 deck:z-10 deck:min-h-12 deck:bg-background deck:py-1.5">
      <p className="type-sm-semibold">{title}</p>
      {children}
    </div>
  );
}
