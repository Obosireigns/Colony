import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AssignMenu } from "@/components/app/AssignMenu";
import { AppIcon } from "@/components/app/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { ChevronDownIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import type { Project, ProjectTask } from "@/data/projects";
import { currentUserId, findMember } from "@/data/team";
import type { TaskChanges } from "@/lib/task-changes";
import { BlockerSection } from "./BlockerSection";
import { CommentBox, CommentList } from "./Comments";
import { DeleteTask } from "./DeleteTask";
import { DetailsForm } from "./DetailsForm";
import { PriorityMenu } from "./PriorityMenu";
import { Section } from "./Section";
import { StatusButtons } from "./StatusButtons";
import { SubtaskSection } from "./SubtaskSection";
import { TaskDates } from "./TaskDates";

/** Everything about one task. Each change is saved at once. */
export function TaskWindow({
  project,
  taskId,
  today,
  onClose,
  onChange,
  onDelete,
  returnFocusTo,
}: {
  project: Project;
  /** Null while no task is open. */
  taskId: string | null;
  today: string;
  onClose: () => void;
  onChange: (id: string, changes: TaskChanges) => void;
  onDelete: (id: string) => void;
  returnFocusTo: (id: string) => HTMLElement | null | undefined;
}) {
  const open = project.tasks.find(({ id }) => id === taskId);
  const commentsId = useId();
  /* The window fades out with the last task still in it. "visit" counts the
     times it opened: each time starts without half-finished input. */
  const [last, setLast] = useState<{
    task?: ProjectTask;
    visit: number;
    isOpen: boolean;
  }>({ visit: 0, isOpen: false });
  const isNewVisit = open !== undefined && !last.isOpen;
  if (last.isOpen !== Boolean(open) || (open && open !== last.task)) {
    setLast({
      task: open ?? last.task,
      visit: last.visit + (isNewVisit ? 1 : 0),
      isOpen: Boolean(open),
    });
  }

  /* The visit in which the title and description are being changed. */
  const [editedVisit, setEditedVisit] = useState<number | null>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const isEditing = editedVisit === last.visit;

  function stopEditing() {
    setEditedVisit(null);
    editRef.current?.focus();
  }

  const task = open ?? last.task;
  if (!task) return null;

  const change = (changes: TaskChanges) => onChange(task.id, changes);
  const deliverable = project.deliverables.find(
    ({ id }) => id === task.deliverableId,
  );
  const member = findMember(task.assigneeId);
  const comments = task.comments ?? [];

  function post(text: string) {
    /* Draws the comment at once, so the window can scroll to it. */
    flushSync(() =>
      change({
        comments: [
          ...comments,
          {
            memberId: currentUserId,
            text,
            postedAt: new Date().toISOString(),
          },
        ],
      }),
    );
    document
      .getElementById(commentsId)
      ?.querySelector("li:last-child")
      ?.scrollIntoView({ block: "nearest" });
  }

  return (
    <Modal
      open={Boolean(open)}
      onClose={onClose}
      eyebrow={project.name}
      title={task.title}
      badge={task.blocker && <Badge tone="danger">Blocked</Badge>}
      action={
        <button
          ref={editRef}
          type="button"
          aria-label="Edit title and description"
          aria-expanded={isEditing}
          onClick={() =>
            isEditing ? stopEditing() : setEditedVisit(last.visit)
          }
          className="flex size-11 cursor-pointer items-center justify-center rounded-sm text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary focus-visible:-outline-offset-2"
        >
          <AppIcon name="edit" className="size-5" />
        </button>
      }
      returnFocusTo={() => returnFocusTo(task.id)}
      /* Like the form for a new task, an unposted comment stays when the window
         closes, until another task is opened. */
      footer={<CommentBox key={task.id} onPost={post} />}
    >
      <div key={last.visit} className="flex flex-col gap-8">
        {isEditing && (
          <DetailsForm
            task={task}
            onSave={(details) => {
              change(details);
              stopEditing();
            }}
            onCancel={stopEditing}
          />
        )}

        {/* On phones the priority gets a row of its own. */}
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-0">
          <TaskDates task={task} project={project} onChange={change} />
          <PriorityMenu
            priority={task.priority}
            onChange={(priority) => change({ priority })}
          />
        </div>

        {task.description && !isEditing && (
          <Section title="Description">
            <p className="type-base mt-1.5 break-words whitespace-pre-line">
              {task.description}
            </p>
          </Section>
        )}

        <Section title="Status">
          <StatusButtons
            status={task.status}
            onChange={(status) => change({ status })}
          />
        </Section>

        <Section title="Assigned to">
          <div className="mt-1.5 flex">
            <AssignMenu
              task={task}
              assigneeId={task.assigneeId}
              onAssign={(assigneeId) => change({ assigneeId })}
              buttonClassName="type-sm flex min-h-11 items-center gap-1.5 rounded-full bg-surface-2 py-[3px] pr-3 pl-1.5 transition-colors duration-200 ease-out hover:bg-surface-3 sm:min-h-[38px] sm:pl-[3px]"
            >
              {member ? (
                <Avatar name={member.name} decorative />
              ) : (
                <AppIcon name="alert" className="ml-1.5 size-5 text-warning-400" />
              )}
              {member?.name ?? "Unassigned"}
              <ChevronDownIcon className="size-4 text-text-secondary" />
            </AssignMenu>
          </div>
        </Section>

        {deliverable && (
          <Section title="Deliverable">
            <p className="type-base mt-1.5 flex gap-3 rounded-lg bg-success-500/15 p-5">
              <AppIcon name="brief" className="size-6 shrink-0" />
              {deliverable.title}
            </p>
          </Section>
        )}

        {/* Finished work can't be blocked. */}
        {task.status !== "Done" && (
          <BlockerSection
            blocker={task.blocker}
            onChange={(blocker) => change({ blocker })}
          />
        )}

        <div className="border-t border-surface-3 pt-8">
          <SubtaskSection
            subtasks={task.subtasks}
            onChange={(subtasks) => change({ subtasks })}
          />
        </div>

        {/* Without this wrapper an empty list would leave a gap. */}
        <div className="not-has-[li]:-mt-8">
          <CommentList id={commentsId} comments={comments} today={today} />
        </div>

        {task.isAdded && (
          <div className="border-t border-surface-3 pt-8">
            <DeleteTask onDelete={() => onDelete(task.id)} />
          </div>
        )}
      </div>
    </Modal>
  );
}
