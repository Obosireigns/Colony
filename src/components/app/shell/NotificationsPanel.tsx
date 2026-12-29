"use client";

import Link from "next/link";
import { useRef } from "react";
import { AppIcon } from "@/components/app/icons";
import { Avatar } from "@/components/ui/Avatar";
import { CloseIcon } from "@/components/ui/icons";
import { findMember } from "@/data/team";
import { cn } from "@/lib/cn";
import { markAsRead, useNotices, type Notice } from "@/lib/notices";
import { closeTopPanel } from "@/lib/top-panel-store";

/** The words around the task's title. */
const looks = {
  overdue: { before: "", after: " is overdue" },
  today: { before: "", after: " is due today" },
  blocked: { before: "marked ", after: " as blocked" },
  comment: { before: "commented on ", after: "" },
  done: { before: "completed ", after: "" },
} as const satisfies Record<Notice["kind"], object>;

/** What is new for the user. A row opens its task and counts as read then. */
export function NotificationsPanel({ titleId }: { titleId: string }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const found = useNotices();
  if (!found) return null;
  const { projectId, notices } = found;
  const unread = notices.filter(({ isNew }) => isNew);

  return (
    <>
      <header className="flex min-h-16 shrink-0 items-center gap-2 border-b border-surface-3 pr-2.5 pl-5">
        <h2
          id={titleId}
          data-autofocus
          tabIndex={-1}
          className="type-lg mr-auto outline-none"
        >
          Notifications
        </h2>
        {unread.length > 0 && (
          <button
            type="button"
            onClick={() => {
              markAsRead(unread.map(({ id }) => id));
              /* This button is gone now, so the keyboard moves on. */
              closeRef.current?.focus();
            }}
            className="type-sm h-11 cursor-pointer rounded-md px-2.5 text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
          >
            Mark all as read
          </button>
        )}
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={closeTopPanel}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
        >
          <CloseIcon />
        </button>
      </header>
      {notices.length > 0 ? (
        <ul className="min-h-0 overflow-y-auto overscroll-contain p-2.5">
          {notices.map((notice) => (
            <NoticeRow
              key={notice.id}
              {...notice}
              href={`/app/projects/${projectId}?task=${encodeURIComponent(notice.taskId)}`}
            />
          ))}
        </ul>
      ) : (
        <p className="type-base p-5 text-text-secondary">
          You’re all caught up. Comments, blockers and due dates show up here.
        </p>
      )}
    </>
  );
}

function NoticeRow({
  id,
  kind,
  memberId,
  taskTitle,
  quote,
  time,
  isNew,
  href,
}: Notice & { isNew: boolean; href: string }) {
  const { before, after } = looks[kind];
  const member = findMember(memberId);

  return (
    <li>
      <Link
        href={href}
        onClick={() => {
          markAsRead([id]);
          closeTopPanel();
        }}
        className="flex items-start gap-3 rounded-md px-2.5 py-3 transition-colors duration-150 ease-out hover:bg-surface-2 focus-visible:-outline-offset-2"
      >
        {member ? (
          <Avatar name={member.name} size="md" decorative />
        ) : (
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full",
              kind === "overdue"
                ? "bg-danger-500/20 text-danger-300"
                : "bg-surface-3 text-text-primary",
            )}
          >
            <AppIcon
              name={kind === "overdue" ? "alert" : "timeline"}
              className="size-4.5"
            />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="type-sm block break-words">
            {isNew && <span className="sr-only">New: </span>}
            {member && <span className="font-semibold">{member.name} </span>}
            {before}“{taskTitle}”{after}
          </span>
          {quote && (
            <span className="type-sm mt-0.5 line-clamp-2 break-words text-text-secondary">
              {quote}
            </span>
          )}
          {time && (
            <span className="type-xs mt-1 block text-text-secondary">{time}</span>
          )}
        </span>
        {/* It keeps its room, so the words don't move when it goes. */}
        <span
          aria-hidden
          className={cn(
            "mt-1.5 size-2 shrink-0 rounded-full bg-primary-400 transition-opacity duration-250 ease-out",
            !isNew && "opacity-0",
          )}
        />
      </Link>
    </li>
  );
}
