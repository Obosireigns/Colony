import { memo } from "react";
import { KanbanBoard } from "@/components/app/board/KanbanBoard";
import { AppIcon } from "@/components/app/icons";
import { taskStatuses, type ProjectTask, type TaskStatus } from "@/data/projects";
import { countTasks } from "@/lib/project-text";
import type { Place } from "@/lib/task-changes";
import { BoardCard } from "./BoardCard";

const emptyText: Record<TaskStatus, string> = {
  "To do": "Nothing waiting to start",
  "In progress": "Nothing in progress",
  "In review": "Nothing in review",
  Done: "Nothing done yet",
};

/**
 * The tasks of a project in their four columns.
 * Memo: switching tabs doesn't draw it again.
 */
export const Board = memo(function Board({
  tasks,
  today,
  markedId,
  arrivingId,
  onOpen,
  onMove,
  onAdd,
}: {
  tasks: ProjectTask[];
  today: string;
  /** A task that was just added or finished. It is marked for a moment. */
  markedId: string | null;
  /** A task that was just finished in its window. */
  arrivingId: string | null;
  onOpen: (id: string) => void;
  onMove: (id: string, place: Place, isFinished: boolean) => void;
  onAdd: () => void;
}) {
  return (
    <KanbanBoard
      label="Kanban board"
      noun="task"
      statuses={taskStatuses}
      items={tasks}
      nameOf={(task) => task.title}
      onMove={(id, place) =>
        onMove(
          id,
          place,
          place.status === "Done" &&
            tasks.find((task) => task.id === id)?.status !== "Done",
        )
      }
      dropNote={(task, status) =>
        status === "Done" && task.subtasks.length > 0
          ? "All its subtasks are ticked."
          : undefined
      }
      isFitted
      heading="h3"
      headingAside={(status) =>
        status === "To do" && (
          <button
            type="button"
            aria-label={`New task in ${status}`}
            aria-haspopup="dialog"
            onClick={onAdd}
            className="-mr-2.5 flex size-11 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors duration-200 ease-out hover:bg-surface-2 hover:text-text-primary active:bg-surface-3 focus-visible:-outline-offset-2"
          >
            <AppIcon name="plus" />
          </button>
        )
      }
      countText={countTasks}
      emptyText={emptyText}
      markedId={markedId}
      renderCard={(task, describedBy) => (
        <BoardCard
          task={task}
          today={today}
          onOpen={describedBy ? onOpen : undefined}
          describedBy={describedBy}
          isArriving={task.id === arrivingId}
        />
      )}
      className="h-[max(26rem,calc(100svh-12rem))] md:-mb-6 md:h-[max(30rem,calc(100svh-29rem))] short:h-[max(20rem,calc(100svh-23rem))]"
    />
  );
});
