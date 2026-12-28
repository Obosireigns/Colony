import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { ProjectTask } from "@/data/projects";

type Details = Pick<ProjectTask, "title" | "description">;

/** Changes the words of a task. Nothing is saved until Save. */
export function DetailsForm({
  task,
  onSave,
  onCancel,
}: {
  task: Details;
  onSave: (details: Details) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [error, setError] = useState<string>();

  function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return setError("Give the task a title.");
    onSave({ title: title.trim(), description: description.trim() });
  }

  return (
    <form
      noValidate
      onSubmit={save}
      onKeyDown={(event) => {
        /* Closes only this form, not the window. */
        if (event.key !== "Escape") return;
        event.preventDefault();
        onCancel();
      }}
      className="flex flex-col gap-4 rounded-lg border border-surface-3 p-5"
    >
      <Input
        label="Title"
        value={title}
        error={error}
        maxLength={120}
        autoFocus
        autoComplete="off"
        onChange={(event) => {
          setTitle(event.target.value);
          setError(undefined);
        }}
      />
      <Textarea
        label="Description (optional)"
        value={description}
        maxLength={500}
        onChange={(event) => setDescription(event.target.value)}
      />
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="max-sm:min-h-11"
        >
          Cancel
        </Button>
        <Button size="sm" type="submit" className="max-sm:min-h-11">
          Save
        </Button>
      </div>
    </form>
  );
}
