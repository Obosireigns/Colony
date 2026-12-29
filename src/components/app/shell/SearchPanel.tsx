"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AppIcon, type AppIconName } from "@/components/app/icons";
import { Avatar } from "@/components/ui/Avatar";
import { CloseIcon } from "@/components/ui/icons";
import type { ProjectTask } from "@/data/projects";
import { currentUserId, findMember } from "@/data/team";
import { myDay } from "@/lib/my-day";
import { useCurrentProject } from "@/lib/project-store";
import { countTasks } from "@/lib/project-text";
import { useProspects } from "@/lib/prospect-store";
import { search, type SearchGroup } from "@/lib/search";
import { closeTopPanel } from "@/lib/top-panel-store";
import { useToday } from "@/lib/use-today";
import { formatNear } from "@/lib/work-dates";

const groupNames = {
  tasks: "Tasks",
  projects: "Projects",
  people: "People",
  clients: "Clients",
} as const satisfies Record<SearchGroup["kind"], string>;

/**
 * Finds while you type. The arrow keys move between the field and the results,
 * and Enter in the field opens the first one.
 */
export function SearchPanel({ titleId }: { titleId: string }) {
  const [typed, setTyped] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const project = useCurrentProject();
  const prospects = useProspects();
  const today = useToday();
  if (!project || !prospects || !today) return null;

  const isEmpty = typed.trim() === "";
  const groups = search(typed, project, prospects, today);
  const count = groups.reduce((sum, { items }) => sum + items.length, 0);
  const mine = myDay(project, today).open.slice(0, 5);
  const projectHref = `/app/projects/${project.id}`;

  function handleKeyDown(event: KeyboardEvent) {
    const links = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>("[data-result]") ?? [],
    );
    const current = links.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Enter" && event.target === inputRef.current) {
      event.preventDefault();
      /* While a word is still being put together, Enter belongs to it. */
      if (!isEmpty && !event.nativeEvent.isComposing) links[0]?.click();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const next = current + (event.key === "ArrowDown" ? 1 : -1);
    if (next < 0) inputRef.current?.focus();
    else links[next]?.focus();
  }

  const taskRow = (task: ProjectTask) => (
    <Result
      key={task.id}
      href={`${projectHref}?task=${encodeURIComponent(task.id)}`}
      icon="tasks"
      title={task.title}
      about={aboutTask(task, today)}
    />
  );

  return (
    <div
      ref={rootRef}
      role="search"
      onKeyDown={handleKeyDown}
      className="flex min-h-0 flex-col"
    >
      <h2 id={titleId} className="sr-only">
        Search
      </h2>
      <div className="flex shrink-0 items-center gap-3 border-b border-surface-3 pr-2.5 pl-5 text-text-secondary has-[input:focus-visible]:border-primary-400">
        <AppIcon name="search" className="size-6 shrink-0" />
        {/* The line under it shows the focus. */}
        <input
          ref={inputRef}
          data-autofocus
          type="search"
          aria-label="Search tasks, projects, people and clients"
          placeholder="Search tasks, projects, owner…"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          maxLength={80}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          className="type-base h-16 min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-secondary [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="button"
          aria-label="Close"
          onClick={closeTopPanel}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 ease-out hover:text-text-primary"
        >
          <CloseIcon />
        </button>
      </div>
      <p role="status" className="sr-only">
        {!isEmpty && (count === 1 ? "1 result" : `${count} results`)}
      </p>
      <div className="min-h-0 overflow-y-auto overscroll-contain px-2.5 py-4">
        {isEmpty ? (
          mine.length > 0 ? (
            <Group title="Your open tasks">{mine.map(taskRow)}</Group>
          ) : (
            <p className="type-base px-2.5 text-text-secondary">
              Type the name of a task, a person or a client.
            </p>
          )
        ) : count === 0 ? (
          <p className="type-base px-2.5 break-words text-text-secondary">
            Nothing found for “{typed.trim()}”. Try the name of a task, a person
            or a client.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {groups.map((group) => (
              <Group key={group.kind} title={groupNames[group.kind]}>
                {group.kind === "tasks" && group.items.map(taskRow)}
                {group.kind === "projects" &&
                  group.items.map(({ id, name, tasks }) => (
                    <Result
                      key={id}
                      href={projectHref}
                      icon="projects"
                      title={name}
                      about={countTasks(tasks.length)}
                    />
                  ))}
                {group.kind === "people" &&
                  group.items.map(({ id, name, role }) => (
                    <Result
                      key={id}
                      href={`/app/team/pulse#member-${id}`}
                      picture={<Avatar name={name} size="md" decorative />}
                      title={name}
                      about={role}
                    />
                  ))}
                {group.kind === "clients" &&
                  group.items.map(({ id, name, status }) => (
                    <Result
                      key={id}
                      href={`/app/clients/pipeline?prospect=${encodeURIComponent(id)}`}
                      icon="client"
                      title={name}
                      about={status}
                    />
                  ))}
              </Group>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function aboutTask({ assigneeId, status, dueDate }: ProjectTask, today: string) {
  const who =
    assigneeId === currentUserId
      ? "You"
      : (findMember(assigneeId)?.name ?? "Unassigned");
  if (status === "Done") return `${who} · Done`;
  const due =
    dueDate < today ? "Overdue" : `Due ${formatNear(dueDate, today)}`;
  return `${who} · ${status} · ${due}`;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="type-sm px-2.5 pb-1.5 text-text-secondary">{title}</h3>
      <ul>{children}</ul>
    </section>
  );
}

function Result({
  href,
  icon,
  picture,
  title,
  about,
}: {
  href: string;
  icon?: AppIconName;
  picture?: ReactNode;
  title: string;
  about: string;
}) {
  return (
    <li>
      <Link
        href={href}
        data-result
        onClick={closeTopPanel}
        className="flex min-h-11 items-center gap-3 rounded-md px-2.5 py-2 transition-colors duration-150 ease-out hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:-outline-offset-2"
      >
        {picture ?? (
          <span className="flex size-8 shrink-0 items-center justify-center text-text-secondary">
            {icon && <AppIcon name={icon} />}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="type-base block break-words">{title}</span>
          <span className="type-sm block text-text-secondary">{about}</span>
        </span>
      </Link>
    </li>
  );
}
