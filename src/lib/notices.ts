import { useSyncExternalStore } from "react";
import type { Project } from "@/data/projects";
import { currentUserId } from "@/data/team";
import { useCurrentProject } from "./project-store";
import { byUrgency } from "./my-day";
import { formatAgo } from "./project-text";
import { hasWorkspace, workspaceScope } from "./account-store";
import { createTabStore } from "./tab-store";
import { useNow } from "./use-now";
import { useToday } from "./use-today";
import { formatNear } from "./work-dates";

export interface Notice {
  id: string;
  kind: "overdue" | "today" | "blocked" | "comment" | "done";
  /** Who did it. Null when it is about a date. */
  memberId: string | null;
  taskId: string;
  taskTitle: string;
  /** What was said, or why it is blocked. */
  quote?: string;
  /** When it happened, or when it is due. */
  time?: string;
}

/** The ids of what was opened or marked as read. */
const readStore = createTabStore<string[]>("colony-notices-read", {
  scope: workspaceScope,
  isKept: hasWorkspace,
  read: (stored) =>
    Array.isArray(stored) && stored.every((id) => typeof id === "string")
      ? stored
      : null,
});
const none: string[] = [];

export function markAsRead(ids: string[]) {
  readStore.set([...new Set([...(readStore.get() ?? none), ...ids])]);
}

/**
 * What the user should know: their own tasks that are late or due today, then
 * what is blocked, then what the others did, the latest first. What the user
 * did is not news to them.
 */
function noticesFor(
  { id: projectId, tasks }: Project,
  today: string,
  now: number,
): Notice[] {
  const dates: Notice[] = [];
  const blocked: Notice[] = [];
  const news: (Notice & { moment: string })[] = [];

  for (const task of tasks.toSorted(byUrgency)) {
    const { status, dueDate, blocker, finished } = task;
    const isOpen = status !== "Done";
    const about = { taskId: task.id, taskTitle: task.title };
    const id = `${projectId}-${task.id}`;

    if (isOpen && task.assigneeId === currentUserId && dueDate <= today) {
      const kind = dueDate < today ? "overdue" : "today";
      dates.push({
        ...about,
        id: `${id}-${kind}-${dueDate}`,
        kind,
        memberId: null,
        time: kind === "overdue" ? `Due ${formatNear(dueDate, today)}` : undefined,
      });
    }
    if (blocker && blocker.memberId !== currentUserId) {
      blocked.push({
        ...about,
        id: `${id}-blocked`,
        kind: "blocked",
        memberId: blocker.memberId,
        quote: blocker.reason,
      });
    }
    task.comments?.forEach(({ memberId, text, postedAt }, index) => {
      if (memberId === currentUserId) return;
      news.push({
        ...about,
        id: `${id}-comment-${index}`,
        kind: "comment",
        memberId,
        quote: text,
        time: formatAgo(postedAt, today, now),
        moment: postedAt,
      });
    });
    if (!isOpen && finished?.memberId && finished.memberId !== currentUserId) {
      news.push({
        ...about,
        id: `${id}-done`,
        kind: "done",
        memberId: finished.memberId,
        time: formatAgo(finished.at, today, now),
        moment: finished.at,
      });
    }
  }

  news.sort((a, b) => Date.parse(b.moment) - Date.parse(a.moment));
  return [...dates, ...blocked, ...news];
}

/** Undefined until the browser knows the project and the date. */
export function useNotices() {
  const project = useCurrentProject();
  const today = useToday();
  const now = useNow();
  const read = useSyncExternalStore(
    readStore.subscribe,
    () => readStore.get() ?? none,
    () => none,
  );
  if (!project || !today) return undefined;
  return {
    projectId: project.id,
    notices: noticesFor(project, today, now).map((notice) => ({
      ...notice,
      isNew: !read.includes(notice.id),
    })),
  };
}
