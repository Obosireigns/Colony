import { Badge } from "@/components/ui/Badge";
import type { Project } from "@/data/projects";
import { projectStatus, type ProjectStatus } from "@/lib/project-progress";
import { formatRange } from "@/lib/work-dates";

const tones = {
  "Not started": "neutral",
  "In progress": "progress",
  Completed: "success",
} as const satisfies Record<ProjectStatus, string>;

/** Without the project it shows only the name and keeps room for the rest. */
export function ProjectHeader({
  name,
  project,
}: {
  name: string;
  project?: Project;
}) {
  const status = project && projectStatus(project);
  return (
    <div className="flex flex-col gap-x-4 gap-y-0.5 short:-mt-4 short:flex-row short:flex-wrap short:items-center">
      <div className="flex min-h-[31px] flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="type-xl min-w-0 break-words">{name}</h2>
        {status && <Badge tone={tones[status]}>{status}</Badge>}
      </div>
      <p className="type-sm min-h-6 text-text-secondary sm:type-base">
        {project &&
          formatRange(project.startDate, project.endDate, { withYear: true })}
      </p>
    </div>
  );
}
