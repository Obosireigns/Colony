import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { AssignMenu } from "@/components/app/AssignMenu";
import { AppIcon } from "@/components/app/icons";
import { DuePill } from "@/components/app/projects/task-parts";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CloseIcon } from "@/components/ui/icons";
import type { Project, ProjectTask } from "@/data/projects";
import { findMember } from "@/data/team";
import { cn } from "@/lib/cn";
import { updateProject } from "@/lib/project-store";
import { countTasks } from "@/lib/project-text";
import {
  chooseMember,
  forgetKept,
  isKept,
  mismatchedTasks,
  remember,
  restore,
  unroutableTasks,
  type Before,
} from "@/lib/team-checks";
import { loadState, openCountOf } from "@/lib/team-load";
import type { CheckKind } from "@/lib/team-report";
import {
  reasonFor,
  routableOrphans,
  suggestReassignments,
  warningFor,
  type LeftOver,
  type Suggestion,
} from "@/lib/team-suggestions";
import { countOpen, withArticle } from "@/lib/team-text";
import { LoadChanges } from "./LoadChanges";

/** One task in a check, as it was when the check began. */
interface Entry extends Before {
  /** Only suggestions say who should get it. */
  toId?: string;
}

interface Findings {
  entries: Entry[];
  leftOver: LeftOver[];
  /** What it says at the top. That line keeps its height when it changes. */
  intro: string;
  /** Who is part of a suggestion, with their open tasks at that moment. */
  people: { id: string; count: number }[];
}

function look(kind: CheckKind, project: Project): Findings {
  const { list, leftOver } =
    kind === "suggestions"
      ? suggestReassignments(project)
      : { list: [], leftOver: [] };
  const tasks =
    kind === "unroutable"
      ? unroutableTasks(project)
      : kind === "mismatched"
        ? mismatchedTasks(project).open
        : list.flatMap(({ taskId }) =>
            project.tasks.filter(({ id }) => id === taskId),
          );
  const ids = new Set(list.flatMap(({ fromId, toId }) => [fromId, toId]));
  return {
    people: [...ids].flatMap((id) =>
      id ? { id, count: openCountOf(project, id) } : [],
    ),
    entries: tasks.map((task) => ({
      ...remember(project, task),
      toId: list.find(({ taskId }) => taskId === task.id)?.toId,
    })),
    leftOver,
    intro: introFor(kind, project, tasks.length, tasks.length),
  };
}

const titles: Record<CheckKind, string> = {
  unroutable: "Unroutable Tasks",
  mismatched: "Mismatched Tasks",
  suggestions: "Suggested Reassignments",
};

/**
 * The result of one check. It lists what it found when it opened, and every
 * row stays until it closes, so a change can be undone in the same place.
 */
export function CheckPanel({
  kind,
  project,
  today,
  id,
  onClose,
  onStatus,
}: {
  kind: CheckKind;
  project: Project;
  today: string;
  id: string;
  onClose: () => void;
  /** Passes on a short message for screen readers. */
  onStatus: (message: string) => void;
}) {
  const [findings, setFindings] = useState(() => look(kind, project));
  const { entries, leftOver } = findings;
  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const baseId = useId();
  const buttonId = (taskId: string) => `${baseId}-${taskId}`;

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
    /* A phone has no room for more, so the result starts at the top there. On
       other screens only as far as needed to see the first two rows. */
    const isPhone = window.matchMedia("(width < 48rem)").matches;
    const rows = panelRef.current?.querySelectorAll("[data-row]");
    const target = isPhone ? headerRef.current : (rows?.[1] ?? headerRef.current);
    target?.scrollIntoView({ block: isPhone ? "start" : "nearest" });
  }, []);

  const rows = entries.flatMap((entry) => {
    const task = project.tasks.find((item) => item.id === entry.taskId);
    if (!task) return [];
    const isDecided =
      task.assigneeId !== entry.fromId ||
      (kind === "mismatched" && isKept(project, task));
    return [{ entry, task, isDecided }];
  });
  const waiting = rows.filter(({ isDecided }) => !isDecided);
  const { kept } = mismatchedTasks(project);
  const keptBefore = kept.filter(
    (task) => !entries.some(({ taskId }) => taskId === task.id),
  );

  /** Saves a change. Its button turns into another one, which gets the focus. */
  function change(
    taskId: string,
    message: string,
    update: (current: Project) => Project,
  ) {
    flushSync(() => updateProject(project.id, update));
    onStatus(message);
    document.getElementById(buttonId(taskId))?.focus({ preventScroll: true });
  }

  const assign = (task: ProjectTask, assigneeId: string | null) =>
    change(
      task.id,
      `${task.title}: ${findMember(assigneeId)?.name ?? "nobody"}.`,
      (current) => chooseMember(current, task, assigneeId),
    );

  const undo = (task: ProjectTask, entry: Entry) =>
    change(task.id, `${task.title}: undone.`, (current) =>
      restore(current, entry),
    );

  /** Puts the tasks that were kept earlier in the list, below the others. */
  function checkKeptAgain() {
    const ids = keptBefore.map(({ id: taskId }) => taskId);
    const next = forgetKept(project, ids);
    const added = keptBefore.map((task) => remember(next, task));
    flushSync(() => {
      updateProject(project.id, () => next);
      setFindings({ ...findings, entries: [...entries, ...added] });
    });
    onStatus(`${countTasks(ids.length)} back in the list.`);
    document.getElementById(buttonId(ids[0]))?.focus();
  }

  function decideAll() {
    const isUndo = waiting.length === 0;
    updateProject(project.id, (current) =>
      (isUndo ? rows : waiting).reduce(
        (changed, { entry, task }) =>
          isUndo
            ? restore(changed, entry)
            : chooseMember(changed, task, entry.toId ?? null),
        current,
      ),
    );
    onStatus(
      isUndo
        ? "All suggestions are undone."
        : `${countTasks(waiting.length)} reassigned.`,
    );
  }

  return (
    <Card
      ref={panelRef}
      id={id}
      size="lg"
      role="region"
      aria-labelledby={titleId}
      tabIndex={-1}
      /* A button that gets focus stops clear of the bars at top and bottom. */
      className="@container outline-none max-md:p-4 md:p-[29px] [&_button]:scroll-mt-40 md:[&_button]:scroll-mt-64 [&_button]:scroll-mb-32 motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0"
    >
      <div
        ref={headerRef}
        className="flex scroll-mt-10 scroll-mb-28 items-start justify-between gap-4 md:scroll-mt-44 md:scroll-mb-10"
      >
        <div className="min-w-0">
          <h2 id={titleId} className="type-lg">
            {titles[kind]}
          </h2>
          <div className="type-sm mt-1 text-text-secondary">
            <Steady reserve={<p>{findings.intro}</p>}>
              <p>{introFor(kind, project, rows.length, waiting.length)}</p>
            </Steady>
          </div>
        </div>
        <button
          type="button"
          aria-label={`Close ${titles[kind]}`}
          onClick={onClose}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-surface-3 bg-surface-2 text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
        >
          <CloseIcon className="size-5" />
        </button>
      </div>

      {findings.people.length > 0 && (
        /* Stays under the page header while the rows scroll, to show what each
           choice does. */
        <div className="z-1 -mx-1 mt-5 flex flex-col gap-4 border-b border-surface-3 bg-surface-1 px-1 pb-5 md:sticky md:top-31 md:py-3 @4xl:flex-row @4xl:items-center @4xl:justify-between">
          <LoadChanges people={findings.people} project={project} />
          {rows.length > 1 && (
            <Button
              variant={waiting.length === 0 ? "outline" : "solid"}
              onClick={decideAll}
              className="shrink-0 @lg:self-end @4xl:self-auto"
            >
              {waiting.length === 0
                ? "Undo all"
                : waiting.length === rows.length
                  ? "Accept all"
                  : "Accept the rest"}
            </Button>
          )}
        </div>
      )}

      {rows.length > 0 && (
        <ul
          className={cn(
            "divide-y divide-surface-3 border-b border-surface-3",
            findings.people.length === 0 && "mt-5 border-t",
          )}
        >
          {rows.map(({ entry, task, isDecided }) => (
            <CheckRow
              key={task.id}
              task={task}
              today={today}
              projectHref={`/app/projects/${project.id}`}
              action={
                isDecided ? (
                  <>
                    <AppIcon name="check" className="size-5 text-success-400" />
                    <Button
                      id={buttonId(task.id)}
                      size="sm"
                      variant="outline"
                      aria-label={`Undo ${task.title}`}
                      onClick={() => undo(task, entry)}
                    >
                      Undo
                    </Button>
                  </>
                ) : kind === "suggestions" ? (
                  <Button
                    id={buttonId(task.id)}
                    size="sm"
                    variant="outline"
                    aria-label={`Accept: ${task.title}`}
                    onClick={() => assign(task, entry.toId ?? null)}
                  >
                    Accept
                  </Button>
                ) : (
                  <>
                    {kind === "mismatched" && (
                      <Button
                        size="sm"
                        variant="text"
                        aria-label={`Keep ${task.title} with ${findMember(task.assigneeId)?.name}`}
                        onClick={() =>
                          change(
                            task.id,
                            `${task.title}: kept with ${findMember(task.assigneeId)?.name}.`,
                            (current) =>
                              chooseMember(current, task, task.assigneeId),
                          )
                        }
                      >
                        Keep
                      </Button>
                    )}
                    <AssignMenu
                      buttonId={buttonId(task.id)}
                      task={task}
                      assigneeId={task.assigneeId}
                      onAssign={(memberId) => {
                        if (memberId !== task.assigneeId) assign(task, memberId);
                      }}
                      buttonClassName={buttonClasses({ size: "sm", variant: "outline" })}
                    >
                      {task.assigneeId ? "Reassign" : "Assign"}
                    </AssignMenu>
                  </>
                )
              }
            >
              {isDecided ? (
                <Steady
                  reserve={
                    <Finding project={project} task={task} entry={entry} />
                  }
                >
                  <Outcome project={project} task={task} entry={entry} />
                </Steady>
              ) : (
                <Finding project={project} task={task} entry={entry} />
              )}
            </CheckRow>
          ))}
        </ul>
      )}

      {leftOver.length > 0 && (
        <ul className="type-sm mt-5 flex flex-col gap-1.5 text-text-secondary">
          {leftOver.map(({ memberId, text, textAfter }) => (
            <li key={text}>
              {waiting.some(({ entry }) => entry.fromId === memberId)
                ? text
                : textAfter}
            </li>
          ))}
        </ul>
      )}

      {kind === "mismatched" && keptBefore.length > 0 && (
        <p className="type-sm mt-4 text-text-secondary">
          {keptBefore.length === 1
            ? "1 mismatched task is not listed, because you approved it."
            : `${keptBefore.length} mismatched tasks are not listed, because you approved them.`}{" "}
          <button
            type="button"
            onClick={checkKeptAgain}
            className="type-link-sm min-h-6 cursor-pointer rounded-sm text-primary-400 transition-colors duration-200 ease-out hover:text-primary-300"
          >
            Check {keptBefore.length === 1 ? "it" : "them"} again
          </button>
        </p>
      )}
    </Card>
  );
}

/** What the check found, and what is still waiting for a decision. */
function introFor(
  kind: CheckKind,
  project: Project,
  total: number,
  waiting: number,
) {
  const isAllDone = project.tasks.every(({ status }) => status === "Done");
  if (total === 0 && isAllDone) {
    return `Every task in ${project.name} is done, so there is nothing to check.`;
  }

  if (kind === "unroutable") {
    const { total: others, withRoom, withoutRoom } = routableOrphans(project);
    const orphans = (count: number) =>
      count === 1 ? "1 other orphaned task" : `${count} other orphaned tasks`;
    let note = "";
    if (withRoom > 0) {
      note += ` Somebody fitting has room for ${orphans(withRoom)}: see Suggest Reassignment.`;
    }
    if (withoutRoom > 0) {
      note += ` Nobody fitting has room for ${orphans(withoutRoom)} right now.`;
    }
    if (total === 0) {
      return `Nothing is unroutable.${others > 0 ? note : " Every open task has somebody."}`;
    }
    if (waiting === 0) return `Each of these has somebody now.${note}`;
    return `${countOpen(waiting)} ${waiting === 1 ? "needs" : "need"} a role that nobody in the team has. You can still choose somebody.${note}`;
  }

  if (kind === "mismatched") {
    if (total === 0) {
      return mismatchedTasks(project).kept.length > 0
        ? "Nothing new. Every other assigned task is with somebody who has the right role."
        : "Every assigned task is with somebody who has the right role.";
    }
    if (waiting === 0) return "You have decided on each of these.";
    return `${countOpen(waiting)} ${waiting === 1 ? "is" : "are"} with somebody who has a different role than the task needs.`;
  }

  if (total === 0) {
    const hasProblem =
      suggestReassignments(project).leftOver.length > 0;
    return hasProblem
      ? "Colony AI has no good suggestion right now, for these reasons:"
      : "There is nothing to suggest. Every open task has somebody, and nobody is overloaded.";
  }
  const start =
    waiting === 0
      ? "You accepted every suggestion."
      : `Colony AI has ${waiting === 1 ? "1 suggestion" : `${waiting} suggestions`}.`;
  return `${start} They look at who has the role, and who has room.`;
}

/** Shows its children, and is never less tall than "reserve" would be. */
function Steady({
  reserve,
  children,
}: {
  reserve: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid *:[grid-area:1/1]">
      <div aria-hidden className="invisible">
        {reserve}
      </div>
      <div>{children}</div>
    </div>
  );
}

function CheckRow({
  task,
  today,
  projectHref,
  action,
  children,
}: {
  task: ProjectTask;
  today: string;
  projectHref: string;
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <li
      data-row
      className="flex scroll-mb-10 flex-col gap-x-8 gap-y-3 py-4 @2xl:flex-row @2xl:items-center"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h3 className="type-base-semibold min-w-0 break-words">
            <Link
              href={`${projectHref}?task=${encodeURIComponent(task.id)}`}
              className="rounded-sm decoration-text-tertiary underline-offset-4 hover:underline"
            >
              {task.title}
            </Link>
          </h3>
          <DuePill task={task} today={today} />
        </div>
        <div className="type-sm mt-1.5 max-w-[75ch] text-text-secondary">
          {children}
        </div>
      </div>
      {/* One width for every action, so the text never wraps differently. */}
      <div className="flex shrink-0 items-center justify-end gap-3 @2xl:w-52">
        {action}
      </div>
    </li>
  );
}

const strong = "font-semibold text-text-primary";

/** What is wrong with the task, or what Colony AI suggests for it. */
function Finding({
  project,
  task,
  entry,
}: {
  project: Project;
  task: ProjectTask;
  entry: Entry;
}) {
  const { role } = task;
  const from = findMember(entry.fromId);
  const to = findMember(entry.toId ?? null);

  if (to) {
    const suggestion: Suggestion = { ...entry, toId: to.id };
    return (
      <>
        <p>
          {from ? (
            <>
              From <strong className={strong}>{from.name}</strong> to{" "}
            </>
          ) : (
            "Give it to "
          )}
          <strong className={strong}>{to.name}</strong>.{" "}
          {reasonFor(project, task, suggestion)}
        </p>
        <Warning task={task} suggestion={suggestion} />
      </>
    );
  }
  if (!role) return null;
  if (!from) {
    return (
      <p>
        Needs <strong className={strong}>{withArticle(role)}</strong>. Nobody in
        the team has that role, so it can’t be assigned by role.
      </p>
    );
  }
  return (
    <p>
      Needs <strong className={strong}>{withArticle(role)}</strong>, assigned to{" "}
      <strong className={strong}>{from.name}</strong> ({from.role}).
    </p>
  );
}

/** Who has the task now, and what that means for them. */
function Outcome({
  project,
  task,
  entry,
}: {
  project: Project;
  task: ProjectTask;
  entry: Entry;
}) {
  const member = findMember(task.assigneeId);
  if (!member) return <p>Nobody has it now, so it is an orphaned task.</p>;
  const count = openCountOf(project, member.id);
  return (
    <>
      <p>
        {task.assigneeId === entry.fromId ? "Kept with" : "Now with"}{" "}
        <strong className={strong}>{member.name}</strong> ({member.role}), who has{" "}
        {countOpen(count)}
        {loadState(count) === "Overloaded" && " and is overloaded"}.
      </p>
      {/* Accepted, but it is still good to know. */}
      {entry.toId && (
        <Warning task={task} suggestion={{ ...entry, toId: member.id }} />
      )}
    </>
  );
}

function Warning({
  task,
  suggestion,
}: {
  task: ProjectTask;
  suggestion: Suggestion;
}) {
  const warning = warningFor(task, suggestion);
  if (!warning) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-warning-400">
      <AppIcon name="alert" className="size-4 shrink-0" />
      {warning}
    </p>
  );
}
