import type { ReactNode } from "react";

/** One part of the task window: a quiet heading with its content under it. */
export function Section({
  title,
  aside,
  children,
}: {
  title: string;
  /** Sits at the other end of the heading. */
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h3 className="type-sm text-text-secondary">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}
