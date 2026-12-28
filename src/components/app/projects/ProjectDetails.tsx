"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AppIcon } from "@/components/app/icons";
import { Note } from "@/components/app/Note";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import type { ProjectTask } from "@/data/projects";
import { currentUserId } from "@/data/team";
import { newId } from "@/lib/new-id";
import { newProjectStore } from "@/lib/new-project-store";
import { updateProject, useCurrentProject } from "@/lib/project-store";
import { countTasks } from "@/lib/project-text";
import {
  addTask,
  changeTask,
  moveTask,
  removeTask,
  type NewTask,
  type Place,
} from "@/lib/task-changes";
import { useTaskAddress } from "@/lib/use-task-address";
import { useToday } from "@/lib/use-today";
import { formatRange } from "@/lib/work-dates";
import { Board } from "./Board";
import { MineToggle } from "./MineToggle";
import { NewTaskWindow } from "./NewTaskWindow";
import { PhaseList } from "./PhaseList";
import { ProjectCalendar } from "./ProjectCalendar";
import { ProjectHeader } from "./ProjectHeader";
import { ProjectStats } from "./ProjectStats";
import { findTaskButton } from "./task-parts";
import { TaskWindow } from "./task-window/TaskWindow";
import { TaskList } from "./TaskList";
import { ViewToggle, type TaskView } from "./ViewToggle";

const tabIds = ["phases", "calendar", "tasks"];
/** How long the cards of a new project take to gather, with a little extra. */
const GATHER_TIME = 1500;
/** How long a new or finished task stays marked. */
const MARK_TIME = 2500;
const usual: Shown = { tab: "tasks", view: "kanban", owner: "all" };

const isMine = (task: ProjectTask) => task.assigneeId === currentUserId;

interface Shown {
  tab: string;
  view: TaskView;
  /** Whose tasks the board and the list show. */
  owner: "all" | "me";
}

interface Marked {
  id: string;
  isArriving?: boolean;
}

/**
 * A project with its numbers and its three tabs. The open tab and view are in
 * the address, so a refresh or a shared link shows the same thing. So is the
 * open task.
 */
export function ProjectDetails({ id, name }: { id: string; name: string }) {
  const current = useCurrentProject();
  /* The workspace has one project at a time. */
  const project = current?.id === id ? current : undefined;
  const otherId = current && current.id !== id ? current.id : null;
  const router = useRouter();
  const news = useSyncExternalStore(
    newProjectStore.subscribe,
    newProjectStore.get,
    () => null,
  );
  const today = useToday();
  const params = useSearchParams();
  const tab = params.get("tab") ?? "";
  /* The address reaches this component a moment after a click. Until then this
     state shows the choice itself. After that the address decides again, so
     Back, Forward and links always work. */
  const [shown, show] = useOptimistic<Shown>({
    tab: tabIds.includes(tab) ? tab : usual.tab,
    view: params.get("view") === "list" ? "list" : usual.view,
    owner: params.get("owner") === "me" ? "me" : usual.owner,
  });
  const isOnlyMine = shown.owner === "me";

  const rootRef = useRef<HTMLDivElement>(null);
  const [taskId, openTask, closeTask] = useTaskAddress(
    params,
    project?.tasks.map((task) => task.id),
  );
  /* What was typed stays until a task is made. Otherwise the next number makes a
     fresh form on opening, with the dates and the phase of that moment. */
  const [form, setForm] = useState({ isOpen: false, isKept: false, number: 0 });
  /* The task that was just made or finished: marked for a moment. One that was
     finished in its window also settles into its new place. */
  const [marked, setMarked] = useState<Marked | null>(null);
  const markedId = marked?.id ?? null;
  /* Finished in the window that is open now. Its moment comes after closing. */
  const [finishedId, setFinishedId] = useState<string | null>(null);
  /* For the same reason the numbers wait until the window is closed. */
  const [counted, setCounted] = useState(project);
  if (counted !== project && (!taskId || counted?.id !== project?.id)) {
    setCounted(project);
  }

  useEffect(() => {
    if (!marked) return;
    const timer = setTimeout(() => setMarked(null), MARK_TIME);
    return () => clearTimeout(timer);
  }, [marked]);

  /* An old address, of a project that was replaced since. */
  useEffect(() => {
    if (otherId) router.replace(`/app/projects/${otherId}`);
  }, [otherId, router]);

  const isGathering = news === "gathering" && Boolean(project && today);
  useEffect(() => {
    if (!isGathering) return;
    const timer = setTimeout(() => newProjectStore.set("ready"), GATHER_TIME);
    return () => clearTimeout(timer);
  }, [isGathering]);

  /* These stay the same, so the tabs are only drawn again when a task changes. */
  const move = useCallback(
    (movedId: string, place: Place, isFinished: boolean) => {
      updateProject(id, (current) =>
        moveTask(current, movedId, place, isOnlyMine ? isMine : undefined),
      );
      if (isFinished) setMarked({ id: movedId });
    },
    [id, isOnlyMine],
  );
  const allTasks = project?.tasks;
  const tasks = useMemo(
    () => (isOnlyMine ? allTasks?.filter(isMine) : allTasks) ?? [],
    [allTasks, isOnlyMine],
  );
  const openForm = useCallback(() => {
    setMarked(null);
    setForm(({ isKept, number }) => ({
      isOpen: true,
      isKept: true,
      number: isKept ? number : number + 1,
    }));
  }, []);

  function create(task: NewTask) {
    const taskId = `added-${newId()}`;
    updateProject(id, (current) => addTask(current, taskId, task));
    setMarked({ id: taskId });
    /* Otherwise the new task would be hidden at once. */
    if (task.assigneeId !== currentUserId) change({ owner: "all" });
    setForm((current) => ({ ...current, isOpen: false, isKept: false }));
  }

  function change(choice: Partial<Shown>) {
    startTransition(() => {
      show((current) => ({ ...current, ...choice }));
      remember(choice);
    });
  }

  /* The browser knows both a moment later. Until then only the name is there,
     in its final place. */
  if (!project || !today) return <ProjectHeader name={name} />;
  /* The note is about a fresh start, so it goes once any work has begun. */
  const isFresh =
    news !== null && project.tasks.every(({ status }) => status === "To do");

  return (
    <div
      ref={rootRef}
      data-gathering={isGathering || undefined}
      className="flex flex-col gap-5 short:gap-4"
    >
      <div role="status" className="empty:hidden short:mb-4">
        {isFresh && (
          <Note
            title="Your project is ready."
            onClose={() => newProjectStore.set(null)}
          >
            {countTasks(project.tasks.length)} are on the board, planned for{" "}
            {formatRange(project.startDate, project.endDate)}.
          </Note>
        )}
      </div>
      <ProjectHeader name={project.name} project={project} />
      <div className="flex flex-col gap-5 short:gap-4 motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0">
        <ProjectStats project={counted ?? project} today={today} />
        <Tabs
          label="Project views"
          activeTab={shown.tab}
          onTabChange={(tab) => change({ tab })}
          aside={
            shown.tab === "tasks" && (
              /* Beside the tabs, or on phones and tablets in a row below. */
              <div className="flex w-full items-center gap-2 sm:gap-3 lg:w-auto">
                <ViewToggle
                  view={shown.view}
                  onChange={(view) => change({ view })}
                />
                <MineToggle
                  isOn={isOnlyMine}
                  onChange={(isOn) => change({ owner: isOn ? "me" : "all" })}
                />
                <Button
                  aria-haspopup="dialog"
                  onClick={openForm}
                  className="ml-auto max-sm:px-3"
                >
                  <AppIcon name="plus" />
                  New Task
                </Button>
              </div>
            )
          }
          items={[
            {
              id: "phases",
              label: "Phases",
              content: (
                <PhaseList project={project} today={today} onOpen={openTask} />
              ),
            },
            {
              id: "calendar",
              label: "Calendar",
              content: (
                <ProjectCalendar
                  project={project}
                  today={today}
                  onOpen={openTask}
                />
              ),
            },
            {
              id: "tasks",
              label: "Tasks",
              content:
                shown.view === "list" ? (
                  <TaskList
                    tasks={tasks}
                    today={today}
                    markedId={markedId}
                    emptyText={
                      isOnlyMine
                        ? "No tasks are assigned to you."
                        : "There are no tasks yet."
                    }
                    onOpen={openTask}
                  />
                ) : (
                  <Board
                    tasks={tasks}
                    today={today}
                    markedId={markedId}
                    arrivingId={marked?.isArriving ? marked.id : null}
                    onOpen={openTask}
                    onMove={move}
                    onAdd={openForm}
                  />
                ),
            },
          ]}
        />
      </div>
      <TaskWindow
        project={project}
        taskId={taskId}
        today={today}
        onClose={() => {
          closeTask();
          if (!finishedId) return;
          setMarked({ id: finishedId, isArriving: true });
          setFinishedId(null);
        }}
        onChange={(changedId, changes) => {
          updateProject(id, (current) => changeTask(current, changedId, changes));
          if (changes.status) {
            setFinishedId(changes.status === "Done" ? changedId : null);
          }
        }}
        onDelete={(deletedId) => {
          closeTask();
          setFinishedId(null);
          updateProject(id, (current) => removeTask(current, deletedId));
        }}
        returnFocusTo={(closedId) =>
          findTaskButton(rootRef.current, closedId) ??
          /* In the list, finished tasks are folded away. */
          (markedId === closedId
            ? rootRef.current?.querySelector<HTMLElement>("[data-group=Done]")
            : null) ??
          /* It can be gone, or in another month of the calendar. */
          rootRef.current?.querySelector<HTMLElement>(
            "[role=tabpanel]:not([hidden])",
          )
        }
      />
      <NewTaskWindow
        key={form.number}
        project={project}
        today={today}
        isOpen={form.isOpen}
        onClose={(isTouched) =>
          setForm((current) =>
            current.isOpen
              ? { ...current, isOpen: false, isKept: isTouched }
              : current,
          )
        }
        onCreate={create}
        returnFocusTo={() =>
          markedId ? findTaskButton(rootRef.current, markedId) : null
        }
      />
    </div>
  );
}

/**
 * Puts a choice in the address. It replaces the address instead of adding one,
 * so Back leaves the project and doesn't step through the tabs.
 */
function remember(choice: Partial<Shown>) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(choice)) {
    if (value === usual[key as keyof Shown]) params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  window.history.replaceState(
    null,
    "",
    query ? `?${query}` : window.location.pathname,
  );
}
