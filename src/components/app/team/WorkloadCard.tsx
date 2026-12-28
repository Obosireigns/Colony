import { useId, type ReactNode, type Ref } from "react";
import { CountUp } from "@/components/app/dashboard/CountUp";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { members } from "@/data/team";
import { cn } from "@/lib/cn";
import type { CheckKind } from "@/lib/team-report";

/* The note says in plain words what the check looks for. */
const checks: { kind: CheckKind; label: string; note: string }[] = [
  {
    kind: "unroutable",
    label: "Diagnose Unroutable",
    note: "Work nobody here has the role for",
  },
  {
    kind: "mismatched",
    label: "Audit Mismatched",
    note: "Work outside somebody’s role",
  },
  {
    kind: "suggestions",
    label: "Suggest Reassignment",
    note: "Who could take over what",
  },
];

export interface TeamNumbers {
  overloaded: number;
  available: number;
  orphaned: number;
}

/**
 * The team in four numbers, and the three checks. Without numbers everything is
 * already in its place, but the buttons can't be seen yet.
 */
export function WorkloadCard({
  numbers,
  source,
  openCheck,
  panelId,
  onToggle,
  buttonsRef,
}: {
  numbers?: TeamNumbers;
  /** Where the numbers come from. */
  source?: string;
  openCheck?: CheckKind;
  panelId?: string;
  onToggle?: (kind: CheckKind) => void;
  buttonsRef?: Ref<HTMLDivElement>;
}) {
  const baseId = useId();
  return (
    <Card size="lg" className="@container max-md:p-4 md:p-[29px]">
      <h2 className="type-lg">Workload Management</h2>
      <p className="type-sm mt-1 text-text-secondary">
        Spot overloaded and available members, and find somebody for orphaned
        tasks, which nobody has yet.
      </p>
      <dl className="mt-7 grid grid-cols-2 gap-3 @3xl:grid-cols-4 @5xl:gap-6">
        <Stat label="Total members">{members.length}</Stat>
        <Stat
          label="Overloaded"
          mark={
            numbers !== undefined &&
            numbers.overloaded > 0 && (
              <>
                <AppIcon name="alert" className="size-5" />
                Attention
              </>
            )
          }
        >
          {numbers && <CountUp value={numbers.overloaded} />}
        </Stat>
        <Stat label="Available">{numbers && <CountUp value={numbers.available} />}</Stat>
        <Stat label="Orphaned tasks">
          {numbers && <CountUp value={numbers.orphaned} />}
        </Stat>
      </dl>
      <div className="mt-7.5 flex flex-col gap-x-6 gap-y-4 @5xl:flex-row @5xl:items-end @5xl:justify-between">
        <p className="type-xs min-h-[1lh] text-text-secondary">{source}</p>
        <div
          ref={buttonsRef}
          className="flex flex-col gap-3 @2xl:flex-row @2xl:justify-end @5xl:gap-6"
        >
          {checks.map(({ kind, label, note }) => (
            <div
              key={kind}
              className={cn("flex flex-col gap-1.5", !numbers && "invisible")}
            >
              <Button
                data-check={kind}
                variant={kind === "suggestions" ? "solid" : "outline"}
                aria-expanded={openCheck === kind}
                aria-controls={openCheck === kind ? panelId : undefined}
                aria-describedby={`${baseId}-${kind}`}
                onClick={() => onToggle?.(kind)}
                /* While its result is open it looks like a chosen tab. */
                className="aria-expanded:border-primary-400! aria-expanded:bg-primary-400/10! aria-expanded:text-primary-400!"
              >
                {label}
              </Button>
              <p
                id={`${baseId}-${kind}`}
                className="type-xs text-center text-text-secondary"
              >
                {note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function Stat({
  label,
  mark,
  children,
}: {
  label: string;
  mark?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="relative flex flex-col gap-3 rounded-lg border-[1.5px] border-surface-3 bg-surface-2 p-3.5">
      <dt className="type-xs-caps @3xl:type-label-action">{label}</dt>
      <dd className="type-3xl">{children ?? "\u00a0"}</dd>
      {mark && (
        /* Beside the label, or in narrow boxes beside the number. */
        <dd className="type-xs-semibold absolute right-3.5 bottom-4 flex items-center gap-1.5 text-danger-300 @5xl:top-3.5 @5xl:bottom-auto">
          {mark}
        </dd>
      )}
    </div>
  );
}
