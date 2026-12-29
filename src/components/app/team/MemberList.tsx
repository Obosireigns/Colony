import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useId, useState } from "react";
import { CountUp } from "@/components/app/dashboard/CountUp";
import { DuePill, StatusBadge } from "@/components/app/projects/task-parts";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ChevronDownIcon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { members, type Member } from "@/data/team";
import { cn } from "@/lib/cn";
import {
  AVAILABLE_UP_TO,
  OVERLOADED_FROM,
  type LoadState,
  type MemberLoad,
} from "@/lib/team-load";

const accessTones = {
  Owner: "brand",
  Admin: "success",
  Member: "neutral",
} as const satisfies Record<Member["access"], string>;

const stateTones = {
  Overloaded: "danger",
  Balanced: "neutral",
  Available: "success",
} as const satisfies Record<LoadState, string>;

/* Before the browser knows the project, these keep the room for the list. */
const placeholder: MemberLoad[] = members.map((member) => ({
  /* Only the browser knows the user's own name. */
  member: { ...member, name: "Member" },
  open: [],
  overdue: 0,
  state: "Balanced",
}));

/** Everybody with their open work. A row opens to show the tasks. */
export function MemberList({
  load,
  projectHref,
  today,
}: {
  load?: MemberLoad[];
  projectHref: string;
  today: string;
}) {
  const rows = load ?? placeholder;
  /* The bars share one scale: a full one is the most anybody has. */
  const most = Math.max(OVERLOADED_FROM, ...rows.map(({ open }) => open.length));

  return (
    <Card size="lg" className="@container max-md:p-4 md:px-[29px] md:pt-[29px] md:pb-3">
      <h2 className="type-lg">Team Workload</h2>
      <p className="type-sm text-text-secondary">
        Sorted by active tasks. {OVERLOADED_FROM} or more is overloaded,{" "}
        {AVAILABLE_UP_TO} or none is available.
      </p>
      <ul
        aria-hidden={load ? undefined : true}
        className={cn(
          "mt-3 divide-y divide-surface-3",
          !load && "invisible",
        )}
      >
        {rows.map((item, index) => (
          <MemberRow
            key={item.member.id}
            load={item}
            index={index}
            most={most}
            projectHref={projectHref}
            today={today}
          />
        ))}
      </ul>
    </Card>
  );
}

function MemberRow({
  load: { member, open, overdue, state },
  index,
  most,
  projectHref,
  today,
}: {
  load: MemberLoad;
  index: number;
  /** How many tasks fill the bar. */
  most: number;
  projectHref: string;
  today: string;
}) {
  const [isChosen, setIsChosen] = useState(false);
  const listId = useId();
  const reduceMotion = useReducedMotion();
  const hasTasks = open.length > 0;
  const isOpen = isChosen && hasTasks;

  const content = (
    <>
      <Avatar name={member.name} size="xl" decorative />
      <span className="flex min-w-0 flex-1 flex-col gap-1 @3xl:flex-row @3xl:items-center">
        <span className="min-w-0 @3xl:w-1/2">
          {/* In narrow rows the badge stands beside the department, where it
              always fits, so every row is equally tall. */}
          <span className="flex flex-wrap items-center gap-x-2.5">
            <span className="type-base w-full min-w-0 pr-7 break-words @3xl:w-auto @3xl:pr-0">
              {member.name}
            </span>
            <Badge
              tone={accessTones[member.access]}
              className="order-last @3xl:order-none"
            >
              {member.access}
            </Badge>
            <span className="type-sm text-text-secondary @3xl:w-full">
              {member.department}
            </span>
          </span>
        </span>
        <span className="flex flex-1 flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="flex flex-col gap-1.5">
            <span className="type-sm text-text-secondary tabular-nums">
              <CountUp value={open.length} /> open
              {" · "}
              <span className={cn(overdue > 0 && "text-danger-300")}>
                {overdue} overdue
              </span>
            </span>
            <ProgressBar
              value={open.length}
              max={most}
              tone={state === "Overloaded" ? "danger" : "brand"}
              className="w-32"
            />
          </span>
          <Badge tone={stateTones[state]}>{state}</Badge>
        </span>
      </span>
      {/* In narrow rows it stands in the top corner. In wide ones it always takes
          its room, so the badges line up. */}
      <ChevronDownIcon
        className={cn(
          "absolute top-5 right-0 size-5 shrink-0 text-text-secondary transition-[rotate,color] duration-250 ease-out group-hover:text-text-primary @3xl:static motion-reduce:transition-none",
          isOpen && "rotate-180",
          !hasTasks && "invisible",
        )}
      />
    </>
  );
  const row = "relative flex w-full items-center gap-3 py-[15px] text-left";

  return (
    /* Who gets more or less work glides to a new place in the list. The index
       keeps it still when only something above the list changes. */
    <motion.li
      id={`member-${member.id}`}
      className="scroll-mt-40"
      layout="position"
      layoutDependency={index}
      transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeOut" }}
    >
      {hasTasks ? (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={listId}
          onClick={() => setIsChosen(!isOpen)}
          className={cn(row, "group cursor-pointer rounded-lg focus-visible:-outline-offset-2")}
        >
          {content}
        </button>
      ) : (
        <div className={row}>{content}</div>
      )}
      {/* A grid row can animate from 0 to the list's own height. */}
      <div
        id={listId}
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <ul
            aria-label={`Open tasks of ${member.name}`}
            className="mb-4 flex flex-col gap-2 @3xl:ml-17"
          >
            {open.map((task) => (
              <li
                key={task.id}
                className="relative flex flex-col gap-x-6 gap-y-2 rounded-lg border border-surface-3 bg-background px-4 py-3 transition-colors duration-200 ease-out hover:border-border-strong @xl:flex-row @xl:items-center"
              >
                <Link
                  href={`${projectHref}?task=${encodeURIComponent(task.id)}`}
                  className="type-sm min-w-0 flex-1 break-words outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary-400"
                >
                  {task.title}
                </Link>
                <span className="flex flex-wrap items-center gap-2 @xl:grid @xl:grid-cols-[6.5rem_7.5rem] @xl:justify-items-start">
                  <StatusBadge status={task.status} />
                  <DuePill task={task} today={today} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.li>
  );
}
