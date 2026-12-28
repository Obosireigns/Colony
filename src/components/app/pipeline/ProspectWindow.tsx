import { useRouter } from "next/navigation";
import { useState } from "react";
import { AssignMenu } from "@/components/app/AssignMenu";
import { AppIcon } from "@/components/app/icons";
import { Section } from "@/components/app/projects/task-window/Section";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, ChevronDownIcon } from "@/components/ui/icons";
import { Menu } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { stages, type Prospect, type Stage } from "@/data/prospects";
import { findMember } from "@/data/team";
import { briefFor, clientBriefStore } from "@/lib/client-brief-store";
import { changeProspect, nextStepOf } from "@/lib/prospect-store";
import { NoteField } from "./NoteField";
import { SourceBadge } from "./ProspectCard";
import { RatingInput } from "./Rating";

/* The same pill as "Assigned to" in the task window. */
const pill =
  "type-sm flex min-h-11 items-center gap-1.5 rounded-full bg-surface-2 py-[3px] pr-3 transition-colors duration-200 ease-out hover:bg-surface-3 sm:min-h-[38px]";

/** Everything about one prospect. Each change is saved at once. */
export function ProspectWindow({
  open,
  onClose,
  onMoved,
  returnFocusTo,
}: {
  /** Undefined while no prospect is open. */
  open: Prospect | undefined;
  onClose: () => void;
  /** The prospect got another stage in here. */
  onMoved: (id: string) => void;
  returnFocusTo: (id: string) => HTMLElement | null | undefined;
}) {
  const router = useRouter();
  /* The window fades out with the last prospect still in it. */
  const [last, setLast] = useState(open);
  if (open && open !== last) setLast(open);

  const prospect = open ?? last;
  if (!prospect) return null;

  const { id, name, status, source, rating, assigneeId, contact, need, note } =
    prospect;
  const member = findMember(assigneeId);

  function plan(client: Prospect) {
    clientBriefStore.set(briefFor(client));
    router.push("/app/napkin");
  }

  return (
    <Modal
      open={open !== undefined}
      onClose={onClose}
      title={name}
      badge={<SourceBadge source={source} />}
      returnFocusTo={() => returnFocusTo(id)}
      footer={
        /* The work is won, so the next thing is the project itself. */
        status === "Won" && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="type-sm text-text-secondary">
              Opens Napkin with this brief filled in.
            </p>
            <Button onClick={() => plan(prospect)} className="max-sm:w-full">
              Plan this project
              <ArrowRightIcon data-arrow />
            </Button>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Section title="Stage">
            <div className="mt-1.5 flex">
              <Menu
                label={`Stage, ${status}`}
                items={stages.map((stage) => ({ id: stage, label: stage }))}
                selectedId={status}
                onSelect={(stage) => {
                  if (stage === status) return;
                  changeProspect(id, { status: stage as Stage });
                  onMoved(id);
                }}
                buttonClassName={`${pill} pl-4`}
              >
                {status}
                <ChevronDownIcon className="size-4 text-text-secondary" />
              </Menu>
            </div>
          </Section>
          <Section title="Assigned to">
            <div className="mt-1.5 flex">
              <AssignMenu
                task={{ title: name, role: null }}
                assigneeId={assigneeId}
                onAssign={(memberId) =>
                  changeProspect(id, { assigneeId: memberId })
                }
                buttonClassName={`${pill} pl-1.5 sm:pl-[3px]`}
              >
                {member ? (
                  <Avatar name={member.name} decorative />
                ) : (
                  <AppIcon
                    name="alert"
                    className="ml-1.5 size-5 text-warning-400"
                  />
                )}
                {member?.name ?? "Unassigned"}
                <ChevronDownIcon className="size-4 text-text-secondary" />
              </AssignMenu>
            </div>
          </Section>
        </div>

        <Section title="Lead quality">
          <RatingInput
            label="Lead quality"
            rating={rating}
            onChange={(value) => changeProspect(id, { rating: value })}
          />
        </Section>

        <Section title="What they need">
          <p className="type-base mt-1.5 break-words">{need}</p>
        </Section>

        <Section title="Next step">
          <p className="type-base mt-1.5 break-words">{nextStepOf(prospect)}</p>
        </Section>

        {contact && (
          <Section title="Contact">
            <p className="type-base mt-1.5 break-words">
              {contact.name}, {contact.role}
            </p>
            <p className="type-sm break-words text-text-secondary">
              {contact.email}
            </p>
          </Section>
        )}

        <NoteField
          note={note}
          onChange={(value) => changeProspect(id, { note: value })}
        />
      </div>
    </Modal>
  );
}
