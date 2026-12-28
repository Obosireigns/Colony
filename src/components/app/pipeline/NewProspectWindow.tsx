import { useId, useState, type FormEvent } from "react";
import { Section } from "@/components/app/projects/task-window/Section";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { sources, type Source } from "@/data/prospects";
import { members } from "@/data/team";
import { NAME_LENGTH, NEED_LENGTH, type NewProspect } from "@/lib/prospect-store";
import { RatingInput } from "./Rating";

const UNASSIGNED = "Unassigned";

/**
 * The form for a new prospect. What is typed stays when the window closes,
 * until the prospect is added.
 */
export function NewProspectWindow({
  isOpen,
  onClose,
  onCreate,
  returnFocusTo,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (prospect: NewProspect) => void;
  returnFocusTo: () => HTMLElement | null | undefined;
}) {
  const formId = useId();
  const [prospect, setProspect] = useState<NewProspect>({
    name: "",
    need: "",
    source: sources[0],
    assigneeId: null,
    rating: 3,
  });
  /* Errors show after the first try, and go as soon as they are solved. */
  const [hasTried, setHasTried] = useState(false);

  const change = (changes: Partial<NewProspect>) =>
    setProspect({ ...prospect, ...changes });
  const errors = {
    name: prospect.name.trim() ? undefined : "Give the prospect a name.",
    need: prospect.need.trim() ? undefined : "Say in a few words what they need.",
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
      ...prospect,
      name: prospect.name.trim(),
      need: prospect.need.trim(),
    });
  }

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Add prospect"
      returnFocusTo={returnFocusTo}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            Add prospect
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
          id={fieldId("name")}
          label="Name"
          placeholder="Company or person"
          value={prospect.name}
          error={shown.name}
          maxLength={NAME_LENGTH}
          autoComplete="off"
          required
          data-autofocus
          onChange={(event) => change({ name: event.target.value })}
          className="sm:col-span-2"
        />
        <Textarea
          id={fieldId("need")}
          label="What they need"
          placeholder="A new website with a booking page"
          value={prospect.need}
          error={shown.need}
          maxLength={NEED_LENGTH}
          required
          onChange={(event) => change({ need: event.target.value })}
          className="sm:col-span-2"
        />
        <Select
          label="Source"
          options={sources}
          value={prospect.source}
          onChange={(event) => change({ source: event.target.value as Source })}
        />
        <Select
          label="Assigned to"
          options={[UNASSIGNED, ...members.map(({ name }) => name)]}
          value={
            members.find(({ id }) => id === prospect.assigneeId)?.name ??
            UNASSIGNED
          }
          onChange={(event) => {
            /* The first option is nobody. */
            const member = members[event.target.selectedIndex - 1];
            change({ assigneeId: member?.id ?? null });
          }}
        />
        <Section title="Lead quality">
          <RatingInput
            label="Lead quality"
            rating={prospect.rating}
            onChange={(rating) => change({ rating })}
          />
        </Section>
      </form>
    </Modal>
  );
}
