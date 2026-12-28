import { memo, useState, type ReactNode } from "react";
import { CardMark } from "@/components/app/board/CardButton";
import { PriorityBadge } from "@/components/app/PriorityBadge";
import { ChevronDownIcon } from "@/components/ui/icons";
import { priorities } from "@/data/dashboard";
import {
  taskStatuses,
  type ProjectTask,
  type TaskStatus,
} from "@/data/projects";
import { findMember } from "@/data/team";
import { cn } from "@/lib/cn";
import { progressOf } from "@/lib/project-progress";
import { countTasks } from "@/lib/project-text";
import {
  Assignee,
  BlockedMark,
  doneText,
  DuePill,
  TaskButton,
} from "./task-parts";

/* From narrow to wide the table gains columns. What has no column yet stands
   under the title. */
const fromMedium = "hidden @xl:table-cell";
const fromWide = "hidden @3xl:table-cell";

type Compare = (a: ProjectTask, b: ProjectTask) => number;

const personOf = ({ assigneeId }: ProjectTask) =>
  findMember(assigneeId)?.name ?? "";

const columns: {
  name: string;
  compare: Compare;
  className?: string;
}[] = [
  { name: "Task", compare: (a, b) => a.title.localeCompare(b.title) },
  {
    name: "Priority",
    compare: (a, b) =>
      priorities.indexOf(a.priority) - priorities.indexOf(b.priority),
    className: fromWide,
  },
  {
    name: "Assigned to",
    /* Work that nobody has comes first. */
    compare: (a, b) => personOf(a).localeCompare(personOf(b)),
    className: fromMedium,
  },
  {
    name: "Subtasks",
    compare: (a, b) =>
      progressOf(a.subtasks).percent - progressOf(b.subtasks).percent,
    className: fromWide,
  },
  { name: "Due date", compare: (a, b) => a.dueDate.localeCompare(b.dueDate) },
];

interface Sorting {
  name: string;
  isReversed: boolean;
}

/**
 * The same tasks as the board, one status under the other. Finished work is
 * folded away. A column heading sorts the tasks inside each status, then turns
 * the order round, and then gives back the order of the board.
 * Memo: switching tabs doesn't draw it again.
 */
export const TaskList = memo(function TaskList({
  tasks,
  today,
  markedId,
  emptyText,
  onOpen,
}: {
  tasks: ProjectTask[];
  today: string;
  /** A task that was just added or finished. It is marked for a moment. */
  markedId: string | null;
  emptyText: string;
  onOpen: (id: string) => void;
}) {
  const [sorting, setSorting] = useState<Sorting | null>(null);
  /* Only the groups opened or closed by hand. */
  const [chosen, setChosen] = useState<Partial<Record<TaskStatus, boolean>>>({});

  const compare = columns.find(({ name }) => name === sorting?.name)?.compare;
  const groups = taskStatuses
    .map((status) => {
      const group = tasks.filter((task) => task.status === status);
      if (compare) {
        group.sort((a, b) => compare(a, b) * (sorting?.isReversed ? -1 : 1));
      }
      return { status, group };
    })
    .filter(({ group }) => group.length > 0);

  function sortBy(name: string) {
    if (sorting?.name !== name) return setSorting({ name, isReversed: false });
    setSorting(sorting.isReversed ? null : { name, isReversed: true });
  }

  if (groups.length === 0) {
    return (
      <p className="type-base rounded-lg border-[1.5px] border-dashed border-border-default px-4 py-10 text-center text-text-secondary">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="@container rounded-lg border-[1.5px] border-surface-3 bg-surface-1 px-4 py-1">
      <table className="w-full text-left">
        <caption className="sr-only">All tasks, by status</caption>
        <thead className="type-sm text-text-secondary">
          <tr className="[&>th]:pr-4 [&>th]:font-regular [&>th:last-child]:pr-0">
            {columns.map(({ name, className }) => {
              const isSorted = sorting?.name === name;
              return (
                <th
                  key={name}
                  scope="col"
                  aria-sort={
                    isSorted
                      ? sorting.isReversed
                        ? "descending"
                        : "ascending"
                      : undefined
                  }
                  className={className}
                >
                  <button
                    type="button"
                    onClick={() => sortBy(name)}
                    className={cn(
                      "group/sort flex min-h-11 cursor-pointer items-center gap-1 rounded-sm whitespace-nowrap transition-colors duration-200 ease-out hover:text-text-primary focus-visible:-outline-offset-2",
                      isSorted && "text-text-primary",
                    )}
                  >
                    {name}
                    <ChevronDownIcon
                      className={cn(
                        "size-4 shrink-0 transition-[rotate,opacity] duration-200 ease-out motion-reduce:transition-none",
                        !isSorted &&
                          "opacity-0 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60",
                        isSorted && !sorting.isReversed && "rotate-180",
                      )}
                    />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        {groups.map(({ status, group }) => {
          const isOpen =
            chosen[status] ?? (status !== "Done" || groups.length === 1);
          return (
            <tbody key={status}>
              <GroupRow
                status={status}
                count={group.length}
                isOpen={isOpen}
                isMarked={
                  !isOpen && group.some((task) => task.id === markedId)
                }
                onToggle={() => setChosen({ ...chosen, [status]: !isOpen })}
              />
              {isOpen &&
                group.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    today={today}
                    isMarked={task.id === markedId}
                    onOpen={onOpen}
                  />
                ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
});

function GroupRow({
  status,
  count,
  isOpen,
  isMarked,
  onToggle,
}: {
  status: TaskStatus;
  count: number;
  isOpen: boolean;
  isMarked: boolean;
  onToggle: () => void;
}) {
  return (
    <tr className="border-t border-surface-3">
      <th scope="rowgroup" colSpan={columns.length} className="p-0">
        <button
          type="button"
          data-group={status}
          aria-expanded={isOpen}
          onClick={onToggle}
          className="type-sm-semibold relative flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-sm text-left focus-visible:-outline-offset-2"
        >
          <ChevronDownIcon
            className={cn(
              "size-5 shrink-0 text-text-secondary transition-[rotate] duration-250 ease-out motion-reduce:transition-none",
              !isOpen && "-rotate-90",
            )}
          />
          {status}
          <span className="type-xs flex h-6 min-w-6 items-center justify-center rounded-full bg-surface-2 px-1.5 text-text-secondary">
            <span aria-hidden>{count}</span>
            <span className="sr-only">, {countTasks(count)}</span>
          </span>
          <CardMark isShown={isMarked} isRow />
        </button>
      </th>
    </tr>
  );
}

function TaskRow({
  task,
  today,
  isMarked,
  onOpen,
}: {
  task: ProjectTask;
  today: string;
  isMarked: boolean;
  onOpen: (id: string) => void;
}) {
  const { done, total } = progressOf(task.subtasks);
  const cells: Record<string, ReactNode> = {
    Priority: <PriorityBadge priority={task.priority} />,
    "Assigned to": <Assignee memberId={task.assigneeId} />,
    Subtasks: (
      <span className="type-sm whitespace-nowrap text-text-secondary tabular-nums">
        {total > 0 ? `${done} of ${total}` : "None"}
      </span>
    ),
  };

  return (
    <tr className="relative border-t border-surface-3 [&>*]:py-3 [&>*]:pr-4 [&>*:last-child]:pr-0 motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0">
      <th scope="row" className="type-sm @xl:pl-7">
        <span className={cn(task.status === "Done" && doneText)}>
          <TaskButton task={task} onOpen={onOpen} isRow />
        </span>
        <CardMark isShown={isMarked} isRow />
        {task.blocker && <BlockedMark className="mt-1.5" />}
        <span className="mt-2 flex @xl:hidden">
          <Assignee memberId={task.assigneeId} isShort />
        </span>
      </th>
      {columns.slice(1, -1).map(({ name, className }) => (
        <td key={name} className={className}>
          {cells[name]}
        </td>
      ))}
      <td className="w-px align-top @xl:align-middle">
        <DuePill task={task} today={today} />
      </td>
    </tr>
  );
}
