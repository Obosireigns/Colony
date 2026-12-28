import type { ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import type { Project } from "@/data/projects";
import { bannerText, type MyDay } from "@/lib/my-day";
import { BannerOrb } from "./BannerOrb";

/** What to do first. The button always does something real. */
export function Banner({
  day,
  project,
  today,
  onOpen,
}: {
  day: MyDay;
  project: Project;
  today: string;
  onOpen: (id: string) => void;
}) {
  const { title, text, task } = bannerText(day, project, today);

  return (
    <BannerFrame>
      <BannerOrb says={title + text} />
      {/* The key makes changed words fade in. */}
      <div
        key={title + text}
        className="flex min-w-0 flex-col gap-1.5 motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0"
      >
        <h2 className="type-xl text-balance @md:type-2xl @3xl:type-3xl">{title}</h2>
        <p className="type-sm break-words @3xl:type-base">{text}</p>
      </div>
      {task ? (
        <Button
          variant="dark"
          aria-haspopup="dialog"
          onClick={() => onOpen(task.id)}
          className="shrink-0"
        >
          Open the task
        </Button>
      ) : day.total > 0 ? (
        <ButtonLink variant="dark" href="/app/napkin" className="shrink-0">
          Plan something new
        </ButtonLink>
      ) : (
        <ButtonLink
          variant="dark"
          href={`/app/projects/${project.id}`}
          className="shrink-0"
        >
          See the project
        </ButtonLink>
      )}
    </BannerFrame>
  );
}

/** The amber box. It has its usual height before the words are known. Shorter
    words stand in the middle of it. */
export function BannerFrame({ children }: { children?: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-[195px] flex-col items-start justify-center gap-5 overflow-clip rounded-lg bg-primary-400 p-5 text-text-on-brand @3xl:min-h-[150px] @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:px-10 @3xl:py-6">
      {children}
    </div>
  );
}
