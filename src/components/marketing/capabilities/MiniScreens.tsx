import type { ReactNode } from "react";
import { AppIcon } from "@/components/app/icons";
import { Avatar } from "@/components/ui/Avatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { clients, plan, projects, team } from "@/data/capabilities";
import { workspace } from "@/data/dashboard";
import { cn } from "@/lib/cn";

/** Looks like the app's tabs, but is only a picture of them. */
function PictureTabs({ labels, active }: { labels: string[]; active: string }) {
  return (
    <div className="flex shrink-0 rounded-md bg-surface-2 p-1">
      {labels.map((label) => (
        <span
          key={label}
          className={cn(
            "type-xs rounded-sm px-2.5 py-1",
            label === active
              ? "bg-surface-3 text-text-primary"
              : "text-text-secondary",
          )}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function Tile({ children }: { children: ReactNode }) {
  return (
    <span className="type-xs-semibold flex size-8 shrink-0 items-center justify-center rounded-md border border-border-default bg-surface-2 text-primary-300">
      {children}
    </span>
  );
}

function ScreenHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 border-b border-border-subtle px-4 py-2">
      {children}
    </div>
  );
}

/** Rows share the free height, up to a comfortable size. */
const rowLayout = "flex flex-1 items-center gap-3 px-4 py-2";
const row = cn(rowLayout, "max-h-24 min-h-14");
const tallRow = cn(rowLayout, "max-h-32 min-h-20");

export function PlanScreen() {
  return (
    <>
      <div className="flex min-h-14 items-center gap-3 border-b border-border-default bg-surface-2 px-4 py-2">
        <AppIcon name="napkin" className="size-5 shrink-0 text-primary-400" />
        <p className="type-sm min-w-0 flex-1 text-text-primary">
          “{plan.brief}”
        </p>
        <span className="type-xs text-text-secondary">Napkin</span>
      </div>
      <ScreenHeader>
        <p className="type-sm-semibold">{plan.project}</p>
        <PictureTabs labels={["Plan", "Review"]} active="Plan" />
      </ScreenHeader>
      <div className="flex flex-1 flex-col divide-y divide-border-default">
        {plan.phases.map(({ name, detail, tasks }) => (
          <div key={name} className={row}>
            <span className="size-3 shrink-0 rounded-full border border-border-strong" />
            <div className="min-w-0 flex-1">
              <p className="type-sm-semibold">{name}</p>
              <p className="type-xs text-text-secondary">{detail}</p>
            </div>
            <span className="type-xs shrink-0 text-text-secondary">
              {tasks} tasks
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

const projectTones = ["brand", "success", "progress"] as const;

export function ProjectsScreen() {
  return (
    <>
      <ScreenHeader>
        <p className="type-sm-semibold">{workspace.name}</p>
        <PictureTabs labels={["Projects", "Board", "Gantt"]} active="Projects" />
      </ScreenHeader>
      <div className="flex flex-1 flex-col divide-y divide-border-default">
        {projects.map(({ name, client, done, total }, index) => (
          <div key={name} className={tallRow}>
            <Tile>{name[0]}</Tile>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className="type-sm-semibold">{name}</p>
                <p className="type-xs shrink-0 text-text-secondary">{client}</p>
              </div>
              <ProgressBar
                value={done}
                max={total}
                tone={projectTones[index]}
                className="my-1.5"
              />
              <p className="type-xs text-text-secondary">
                {done} of {total} tasks complete
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function TeamScreen() {
  const { capacity, people, suggestion } = team;
  const freeHours =
    capacity -
    (people.find(({ name }) => name === suggestion.person)?.hours ?? 0);

  return (
    <>
      <ScreenHeader>
        <p className="type-sm-semibold">This week</p>
        <p className="type-xs text-text-secondary">{capacity}h capacity</p>
      </ScreenHeader>
      <div className="flex flex-1 flex-col divide-y divide-border-default">
        {people.map(({ name, hours }) => (
          <div key={name} className={row}>
            <Avatar name={name} decorative />
            <p className="type-sm-semibold w-12">{name}</p>
            <ProgressBar
              value={hours}
              max={capacity}
              tone={hours > capacity ? "danger" : "progress"}
              className="flex-1"
            />
            <span className="type-sm w-9 text-right text-text-secondary">
              {hours}h
            </span>
          </div>
        ))}
        <div className={cn(row, "bg-surface-1")}>
          <div>
            <p className="type-sm-semibold">
              Move “{suggestion.task}” to {suggestion.person}
            </p>
            <p className="type-xs text-text-secondary">
              {freeHours} hours free this week
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export function ClientsScreen() {
  const { stages, lead, others } = clients;

  return (
    <>
      <div className="flex border-b border-border-subtle p-2">
        {stages.map(({ name, count }) => (
          <p
            key={name}
            className={cn(
              "type-sm flex-1 rounded-sm py-2 text-center",
              name === "Active"
                ? "bg-surface-3 text-text-primary"
                : "text-text-secondary",
            )}
          >
            {name} <span className="type-xs text-text-secondary">{count}</span>
          </p>
        ))}
      </div>
      <div className="m-3 rounded-lg border border-border-default bg-surface-1 p-4">
        <div className="flex items-center gap-3 border-b border-border-default pb-3">
          <Tile>{lead.name[0]}</Tile>
          <div className="flex-1">
            <p className="type-sm-semibold">{lead.name}</p>
            <p className="type-xs text-text-secondary">Active project</p>
          </div>
          <span className="size-2 rounded-full bg-success-400" />
        </div>
        <p className="type-xs pt-3 text-text-secondary">Next step</p>
        <p className="type-sm-semibold">{lead.nextStep}</p>
        <p className="type-xs text-text-secondary">{lead.when}</p>
      </div>
      <div className="flex flex-1 flex-col divide-y divide-border-default border-t border-border-subtle">
        {others.map(({ name, project }) => (
          <div key={name} className={row}>
            <Tile>{name[0]}</Tile>
            <p className="type-sm-semibold flex-1">{name}</p>
            <p className="type-xs text-text-secondary">{project}</p>
          </div>
        ))}
      </div>
    </>
  );
}
