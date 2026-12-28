import type { ReactNode } from "react";
import { AppIcon } from "@/components/app/icons";
import { Avatar } from "@/components/ui/Avatar";
import { LogoMark } from "@/components/ui/Logo";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { brief, planPhases, workload } from "@/data/demo";

function PhoneHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border-default px-5 py-4">
      <p className="type-lg">{title}</p>
      <LogoMark className="size-7" />
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-lg border border-border-default bg-surface-1 p-4">
      {children}
    </li>
  );
}

export function PlanPhone() {
  return (
    <>
      <PhoneHeader title="Napkin" />
      <div className="flex flex-col gap-3 p-4">
        <p className="type-sm flex gap-2 rounded-lg bg-surface-2 p-4 text-text-secondary">
          <AppIcon name="napkin" className="size-5 shrink-0 text-primary-400" />
          {brief}
        </p>
        <ul className="flex flex-col gap-3">
          {planPhases.map(({ name, tasks }) => (
            <Row key={name}>
              <p className="type-base-semibold">{name}</p>
              <p className="type-sm mt-1 text-text-secondary">
                {tasks.slice(0, 3).join(", ")}
              </p>
              <p className="type-xs mt-3 text-text-secondary">
                {tasks.length} tasks
              </p>
            </Row>
          ))}
        </ul>
      </div>
    </>
  );
}

export function TeamPhone() {
  const { capacity, people } = workload;
  return (
    <>
      <PhoneHeader title="This week" />
      <ul className="flex flex-col gap-3 p-4">
        {people.map(({ name, role, hours }) => (
          <Row key={name}>
            <div className="flex items-center gap-3">
              <Avatar name={name} decorative />
              <div className="flex-1">
                <p className="type-base-semibold">{name}</p>
                <p className="type-xs text-text-secondary">{role}</p>
              </div>
              <p className="type-sm">{hours}h</p>
            </div>
            <ProgressBar
              value={hours}
              max={capacity * 1.2}
              tone={hours > capacity ? "danger" : "progress"}
              className="mt-4"
            />
          </Row>
        ))}
      </ul>
    </>
  );
}
