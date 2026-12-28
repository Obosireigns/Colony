"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { findTaskButton } from "@/components/app/projects/task-parts";
import { TaskWindow } from "@/components/app/projects/task-window/TaskWindow";
import type { Project } from "@/data/projects";
import { myDay } from "@/lib/my-day";
import { countTasks } from "@/lib/project-text";
import { updateProject, useCurrentProject } from "@/lib/project-store";
import { changeTask, removeTask, unfinishTask } from "@/lib/task-changes";
import { useTaskAddress } from "@/lib/use-task-address";
import { useToday } from "@/lib/use-today";
import { ActivityFeed } from "./ActivityFeed";
import { Banner, BannerFrame } from "./Banner";
import { DashboardStats, StatGrid } from "./DashboardStats";
import { FocusCard, FocusList } from "./FocusList";

/**
 * Everything under the top bar of My Dashboard. It reads and changes the same
 * project as the project page, so the two always agree. The open task is in the
 * address, as it is there.
 */
export function MyDashboard() {
  const project = useCurrentProject();
  const today = useToday();
  const rootRef = useRef<HTMLDivElement>(null);
  /* Read out by screen readers after a task is ticked or unticked. */
  const [message, setMessage] = useState("");
  const [taskId, openTask, closeTask] = useTaskAddress(
    useSearchParams(),
    project?.tasks.map(({ id }) => id),
  );

  if (!project || !today) return <DashboardLoading />;

  const { id } = project;
  const day = myDay(project, today);
  const update = (change: (current: Project) => Project) =>
    updateProject(id, change);

  function tick(tickedId: string, isDone: boolean) {
    const title = day.focus.find(({ id }) => id === tickedId)?.title;
    const left = day.open.length + (isDone ? -1 : 1);
    update((current) =>
      isDone
        ? changeTask(current, tickedId, { status: "Done" })
        : unfinishTask(current, tickedId),
    );
    setMessage(
      `${title} is ${isDone ? "done" : "open again"}. ${countTasks(left)} open.`,
    );
  }

  /* The sections adapt to the width of this box, not of the screen. */
  return (
    <div ref={rootRef} tabIndex={-1} className="@container outline-none">
      <div className="flex flex-col gap-4 @3xl:gap-[30px]">
        <Arrive order={0}>
          <Banner day={day} project={project} today={today} onOpen={openTask} />
        </Arrive>
        <Arrive order={1}>
          <DashboardStats day={day} project={project} today={today} />
        </Arrive>
        <Arrive order={2}>
          <FocusList
            day={day}
            projectHref={`/app/projects/${id}`}
            today={today}
            onOpen={openTask}
            onTick={tick}
          />
        </Arrive>
        <Arrive order={3}>
          <ActivityFeed project={project} today={today} />
        </Arrive>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
      <TaskWindow
        project={project}
        taskId={taskId}
        today={today}
        onClose={closeTask}
        onChange={(changedId, changes) =>
          update((current) => changeTask(current, changedId, changes))
        }
        onDelete={(deletedId) => {
          closeTask();
          update((current) => removeTask(current, deletedId));
        }}
        returnFocusTo={(closedId) =>
          /* The browser already went back to the button that opened it, unless
             that is gone or the window was open from the start. */
          document.activeElement === document.body
            ? (findTaskButton(rootRef.current, closedId) ??
              rootRef.current)
            : null
        }
      />
    </div>
  );
}

/** Brings a section in, each one a moment after the one above it. */
function Arrive({ order, children }: { order: number; children: ReactNode }) {
  return (
    <div
      style={{ transitionDelay: `${order * 80}ms` }}
      className="ease-out motion-safe:transition-[opacity,translate] motion-safe:duration-500 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0"
    >
      {children}
    </div>
  );
}

/**
 * The same boxes in the same places, until the browser knows the project. That
 * takes a moment, so they only show up when it takes longer than usual.
 * Otherwise the page would appear, vanish and come in again.
 */
export function DashboardLoading() {
  return (
    <div className="@container motion-safe:animate-[intro-type_0.3s_ease-out_0.8s_backwards]">
      <div className="flex flex-col gap-4 @3xl:gap-[30px]">
        <BannerFrame />
        <StatGrid />
        <FocusCard>
          <div aria-hidden className="flex flex-col gap-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-[86px] rounded-lg bg-surface-2 @xl:h-[54px]"
              />
            ))}
          </div>
        </FocusCard>
      </div>
    </div>
  );
}
