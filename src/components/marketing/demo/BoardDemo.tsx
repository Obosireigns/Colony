"use client";

import { LayoutGroup, motion } from "framer-motion";
import { useId, useState } from "react";
import { PriorityBadge } from "@/components/app/PriorityBadge";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { boardColumns, boardTasks, type BoardTask } from "@/data/demo";
import { cn } from "@/lib/cn";
import { DemoPanel, ScreenBar } from "./DemoPanel";

const views = ["List", "Kanban"] as const;
type View = (typeof views)[number];

const glide = { duration: 0.45, ease: [0.22, 1, 0.36, 1] } as const;

/** One set of tasks shown as a board or as a list. */
export function BoardDemo() {
  const [view, setView] = useState<View>("Kanban");
  const groupId = useId();
  const other = view === "Kanban" ? "List" : "Kanban";

  return (
    <DemoPanel
      title="One set of tasks, your choice of view."
      text="See the same work as a board or as a list. Nothing gets copied and nothing gets lost."
      status={`Showing the ${view} view`}
      action={
        <Button onClick={() => setView(other)}>
          {other === "List" ? "Show as a list" : "Show as a board"}
        </Button>
      }
    >
      <ScreenBar title="Design & build">
        <div
          role="group"
          aria-label="View"
          className="flex rounded-md border border-border-default bg-surface-1 p-1"
        >
          {views.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === view}
              onClick={() => setView(name)}
              className={cn(
                "type-sm cursor-pointer rounded-sm px-3 py-1 transition-colors duration-200 ease-out",
                name === view
                  ? "bg-primary-400/10 text-primary-400"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </ScreenBar>
      <LayoutGroup id={groupId}>
        {view === "Kanban" ? (
          <div
            /* On a phone the columns scroll sideways. */
            tabIndex={0}
            role="group"
            aria-label="Board"
            className="grid flex-1 auto-cols-[11.5rem] grid-flow-col gap-3 overflow-x-auto p-3 [scrollbar-width:none] focus-visible:-outline-offset-2 md:auto-cols-fr md:overflow-hidden"
          >
            {boardColumns.map((column) => {
              const tasks = boardTasks.filter((task) => task.column === column);
              return (
                <div key={column} className="flex min-w-0 flex-col gap-2">
                  <p className="type-sm rounded-md border border-border-default bg-surface-1 px-3 py-1.5 text-text-secondary">
                    {column} <span className="type-xs">{tasks.length}</span>
                  </p>
                  <ul className="flex flex-col gap-2">
                    {tasks.map((task) => (
                      <motion.li
                        key={task.title}
                        layout="position"
                        layoutId={task.title}
                        transition={glide}
                        className="rounded-md border border-border-default bg-surface-1 p-3 stack:[@media(max-height:47rem)]:py-2"
                      >
                        <p className="type-sm-semibold">{task.title}</p>
                        <div className="mt-2 stack:[@media(max-height:47rem)]:mt-1">
                          <Priority task={task} />
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 stack:[@media(max-height:47rem)]:mt-1">
                          <Person name={task.person} />
                          <span className="type-xs text-text-secondary">
                            {task.due}
                          </span>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : (
          <ul className="flex flex-1 flex-col gap-1.5 p-3">
            {boardTasks.map((task) => (
              <motion.li
                key={task.title}
                layout="position"
                layoutId={task.title}
                transition={glide}
                className="flex max-h-14 flex-1 items-center gap-3 rounded-md border border-border-default bg-surface-1 px-3 py-1"
              >
                <p className="type-sm-semibold min-w-0 flex-1">{task.title}</p>
                <span className="type-sm w-20 text-text-secondary">
                  {task.column}
                </span>
                <span className="hidden w-20 md:block">
                  <Priority task={task} />
                </span>
                <span className="hidden w-20 md:block">
                  <Person name={task.person} />
                </span>
                <span className="type-xs w-10 text-right text-text-secondary">
                  {task.due}
                </span>
              </motion.li>
            ))}
          </ul>
        )}
      </LayoutGroup>
    </DemoPanel>
  );
}

function Priority({ task }: { task: BoardTask }) {
  return <PriorityBadge priority={task.priority} />;
}

function Person({ name }: { name: string }) {
  return (
    <span className="type-sm flex items-center gap-2 text-text-secondary">
      <Avatar name={name} size="sm" decorative />
      {name}
    </span>
  );
}
