import type { ReactNode } from "react";

/** One titled block on the /ui preview page. */
export function PreviewSection({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6 border-t border-border-default py-12">
      <div className="flex flex-col gap-1">
        <h2 className="type-xl">{title}</h2>
        <p className="type-sm text-text-secondary">{note}</p>
      </div>
      {children}
    </section>
  );
}
