import { AppIcon } from "@/components/app/icons";
import {
  BlockedSymbol,
  CommentSymbol,
  DoneSymbol,
} from "@/components/app/task-symbols";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import type { Project } from "@/data/projects";
import { currentUserId, findMember } from "@/data/team";
import { recentActivity, type Activity } from "@/lib/recent-activity";
import { useNow } from "@/lib/use-now";

/** The words around the task's title. */
const looks = {
  done: { before: "completed", after: "" },
  comment: { before: "commented on", after: "" },
  blocked: { before: "marked", after: " as blocked" },
} as const satisfies Record<Activity["kind"], object>;

/** What happened in the project, by everybody. Each task has one row. */
export function ActivityFeed({
  project,
  today,
}: {
  project: Project;
  today: string;
}) {
  const events = recentActivity(project, today, useNow());
  return (
    <Card className="flex flex-col gap-3 @3xl:p-6">
      <h2 className="type-lg">Activity Feed</h2>
      {events.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {events.map((event) => (
            <ActivityRow key={event.id} {...event} />
          ))}
        </ul>
      ) : (
        <p className="type-base text-text-secondary">
          Nothing has happened yet. Finished tasks, comments and blockers show up
          here.
        </p>
      )}
    </Card>
  );
}

function ActivityRow({
  kind,
  memberId,
  taskTitle,
  detail,
  comments,
  isBlocked,
  isDone,
}: Activity) {
  const { before, after } = looks[kind];
  const member = findMember(memberId);

  return (
    <li className="flex items-start gap-3 rounded-lg bg-surface-2 px-3.5 py-3.5 @xl:items-center">
      {member ? (
        <Avatar name={member.name} size="lg" decorative />
      ) : (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-border-strong text-text-primary">
          <AppIcon name="tasks" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="type-base break-words">
          {member ? (
            <>
              <span className="font-semibold">
                {member.id === currentUserId ? "You" : member.name}
              </span>{" "}
              {before} “{taskTitle}”{after}
            </>
          ) : (
            /* Only finished work can belong to nobody. */
            `“${taskTitle}” was completed`
          )}
        </p>
        <p className="type-sm mt-1 break-words text-text-secondary">{detail}</p>
      </div>
      {/* How the task is now, which can be more than one thing. */}
      <div className="flex shrink-0 items-center gap-1.5">
        {comments > 0 && <CommentSymbol count={comments} />}
        {isBlocked && <BlockedSymbol />}
        {isDone && <DoneSymbol />}
      </div>
    </li>
  );
}
