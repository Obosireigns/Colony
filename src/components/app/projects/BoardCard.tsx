import { memo } from "react";
import { PriorityBadge } from "@/components/app/PriorityBadge";
import { Card } from "@/components/ui/Card";
import type { ProjectTask } from "@/data/projects";
import { cn } from "@/lib/cn";
import {
  Assignee,
  BlockedMark,
  doneText,
  DuePill,
  SubtaskRing,
  TaskButton,
} from "./task-parts";

/**
 * A task on the board. It only draws: the list item around it can be moved.
 * Without onOpen it is a picture of the card, for while it is dragged.
 */
export const BoardCard = memo(function BoardCard({
  task,
  today,
  onOpen,
  describedBy,
  isArriving = false,
}: {
  task: ProjectTask;
  today: string;
  onOpen?: (id: string) => void;
  /** The id of the text that explains how to move it. */
  describedBy?: string;
  /** It was finished in its window, and now settles in Done (gather.css). */
  isArriving?: boolean;
}) {
  const isDone = task.status === "Done";

  return (
    <Card data-arriving={isArriving || undefined}>
      <div className="flex items-start justify-between gap-3">
        <h4
          className={cn(
            "type-link-base flex min-h-[31px] min-w-0 items-center",
            isDone && doneText,
          )}
        >
          {onOpen ? (
            <TaskButton task={task} onOpen={onOpen} describedBy={describedBy} />
          ) : (
            <span className="min-w-0 break-words">{task.title}</span>
          )}
        </h4>
        <PriorityBadge priority={task.priority} />
      </div>
      {task.blocker && <BlockedMark className="mt-2" />}
      {task.description && (
        <p
          className={cn(
            "type-sm break-words",
            task.blocker ? "mt-3" : "mt-6",
            isDone ? doneText : "text-text-secondary",
          )}
        >
          Description: {task.description}
        </p>
      )}
      <div className="mt-5 flex min-h-12 items-center justify-between gap-2 border-t border-surface-3 pt-3">
        <Assignee memberId={task.assigneeId} isShort />
        <div className="flex shrink-0 items-center gap-2">
          <DuePill task={task} today={today} isShort />
          {task.subtasks.length > 0 && <SubtaskRing subtasks={task.subtasks} />}
        </div>
      </div>
    </Card>
  );
});
