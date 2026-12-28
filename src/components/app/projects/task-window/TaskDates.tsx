import { useState } from "react";
import type { Project, ProjectTask } from "@/data/projects";
import { cn } from "@/lib/cn";
import { whyNot, type TaskChanges } from "@/lib/task-changes";
import { formatRange } from "@/lib/work-dates";
import { DateField } from "./DateField";

type DateName = "startDate" | "dueDate";

/** When the task starts and when it is due. */
export function TaskDates({
  task,
  project,
  onChange,
}: {
  task: ProjectTask;
  project: Project;
  onChange: (changes: TaskChanges) => void;
}) {
  /* Why a date was not changed. It belongs to the task as it was then, so any
     later change to the task ends it. */
  const [kept, setKept] = useState<{
    task: ProjectTask;
    name: DateName;
    text: string;
  } | null>(null);
  const note = kept?.task === task ? kept : null;

  const shared = (name: DateName) => ({
    value: task[name],
    isAllowed: (date: string) => !whyNot(name, date, task, project),
    onEdit: () => setKept(null),
    onSave: (date: string) => onChange({ [name]: date }),
    onRefuse: (date: string) =>
      setKept({
        task,
        name,
        text: `Kept ${formatRange(task[name], task[name])}: ${whyNot(name, date, task, project)}.`,
      }),
  });

  return (
    <div className="relative grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-x-4 gap-y-5 sm:grid-cols-[199px_208px] sm:gap-x-0">
      <DateField
        label="Start date"
        min={project.startDate}
        max={task.dueDate}
        {...shared("startDate")}
      />
      <DateField
        label="Due date"
        min={task.startDate}
        max={project.endDate}
        {...shared("dueDate")}
      />
      {/* It stands in the empty space below, so nothing has to move for it.
          Always here, because screen readers only read out later changes. */}
      <p
        role="status"
        className={cn(
          "type-xs absolute top-full whitespace-nowrap text-danger-300",
          note?.name === "dueDate" ? "right-0 sm:right-auto sm:left-[199px]" : "left-0",
        )}
      >
        {note?.text}
      </p>
    </div>
  );
}
