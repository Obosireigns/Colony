import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { DateInput } from "@/components/ui/DateInput";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { priorities, type Priority } from "@/data/dashboard";
import type { Project } from "@/data/projects";
import { members } from "@/data/team";
import { currentPhases } from "@/lib/project-progress";
import {
  dueProblem,
  usualDates,
  windowProblem,
  type NewTask,
} from "@/lib/task-changes";

const UNASSIGNED = "Unassigned";

/**
 * The form for a new task. What is typed stays when the window closes, until
 * the task is made.
 */
export function NewTaskWindow({
  project,
  today,
  isOpen,
  onClose,
  onCreate,
  returnFocusTo,
}: {
  project: Project;
  today: string;
  isOpen: boolean;
  /** Says whether anything was filled in. */
  onClose: (isTouched: boolean) => void;
  onCreate: (task: NewTask) => void;
  returnFocusTo?: () => HTMLElement | null | undefined;
}) {
  const formId = useId();
  const [task, setTask] = useState<NewTask>(() => ({
    title: "",
    phaseId: (currentPhases(project, today)[0] ?? project.phases.at(-1))?.id,
    assigneeId: null,
    priority: "Medium",
    ...usualDates(project, today),
    description: "",
  }));
  /* Errors show after the first try, and go as soon as they are solved. */
  const [hasTried, setHasTried] = useState(false);

  const [isTouched, setIsTouched] = useState(false);

  function change(changes: Partial<NewTask>) {
    setTask({ ...task, ...changes });
    setIsTouched(true);
  }
  const close = () => onClose(isTouched);
  const errors = {
    title: task.title.trim() ? undefined : "Give the task a title.",
    startDate: windowProblem(task.startDate, project),
    dueDate: dueProblem(task.dueDate, task.startDate, project),
  };
  const shown: Partial<typeof errors> = hasTried ? errors : {};
  const fieldId = (name: string) => `${formId}-${name}`;

  function submit(event: FormEvent) {
    event.preventDefault();
    const wrong = Object.entries(errors).find(([, error]) => error)?.[0];
    if (wrong) {
      setHasTried(true);
      return document.getElementById(fieldId(wrong))?.focus();
    }
    onCreate({
      ...task,
      title: task.title.trim(),
      description: task.description.trim(),
    });
  }

  return (
    <Modal
      open={isOpen}
      onClose={close}
      eyebrow={project.name}
      title="New Task"
      returnFocusTo={returnFocusTo}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            Create task
          </Button>
        </div>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={submit}
        className="grid gap-5 sm:grid-cols-2"
      >
        <Input
          id={fieldId("title")}
          label="Title"
          placeholder="What needs to be done?"
          value={task.title}
          error={shown.title}
          maxLength={120}
          autoComplete="off"
          required
          data-autofocus
          onChange={(event) => change({ title: event.target.value })}
          className="sm:col-span-2"
        />
        <Select
          label="Phase"
          options={project.phases.map(({ name }) => name)}
          value={project.phases.find(({ id }) => id === task.phaseId)?.name}
          onChange={(event) => {
            const phase = project.phases[event.target.selectedIndex];
            change({ phaseId: phase.id });
          }}
          className="sm:col-span-2"
        />
        <Select
          label="Assigned to"
          options={[UNASSIGNED, ...members.map(({ name }) => name)]}
          value={
            members.find(({ id }) => id === task.assigneeId)?.name ?? UNASSIGNED
          }
          onChange={(event) => {
            /* The first option is nobody. */
            const member = members[event.target.selectedIndex - 1];
            change({ assigneeId: member?.id ?? null });
          }}
        />
        <Select
          label="Priority level"
          options={priorities}
          value={task.priority}
          onChange={(event) =>
            change({ priority: event.target.value as Priority })
          }
        />
        <DateInput
          id={fieldId("startDate")}
          label="Start date"
          value={task.startDate}
          error={shown.startDate}
          min={project.startDate}
          max={project.endDate}
          onChange={(event) => change({ startDate: event.target.value })}
        />
        <DateInput
          id={fieldId("dueDate")}
          label="Due date"
          value={task.dueDate}
          error={shown.dueDate}
          min={project.startDate}
          max={project.endDate}
          onChange={(event) => change({ dueDate: event.target.value })}
        />
        <Textarea
          label="Description (optional)"
          value={task.description}
          maxLength={500}
          onChange={(event) => change({ description: event.target.value })}
          className="sm:col-span-2"
        />
      </form>
    </Modal>
  );
}
