import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Project } from "@/data/projects";
import type { MemberLoad } from "@/lib/team-load";
import { teamReport, type CheckKind } from "@/lib/team-report";
import { formatDate } from "@/lib/work-dates";

/** The state of the team in words, written from the numbers of this moment. */
export function AiReport({
  project,
  load,
  today,
  onOpenCheck,
}: {
  project: Project;
  load: MemberLoad[];
  today: string;
  onOpenCheck: (kind: CheckKind) => void;
}) {
  const { summary, findings, steps, leftOver, departments, open } = teamReport(
    project,
    load,
    today,
  );

  return (
    <Card size="lg" className="@container max-md:p-4 md:p-[29px]">
      <h2 className="type-lg flex items-center gap-2.5">
        <AppIcon name="napkin" className="size-6 shrink-0 text-primary-400" />
        Colony AI’s team summary
      </h2>
      <p className="type-sm mt-1 max-w-[75ch] text-text-secondary">
        Based on the tasks in {project.name} today, {formatDate(today)}. It
        changes as soon as the tasks do.
      </p>

      <p className="type-xl mt-7 max-w-[60ch]">{summary}</p>

      {open > 0 && (
        <div className="mt-7 grid gap-8 border-t border-surface-3 pt-7 @4xl:grid-cols-[3fr_2fr] @4xl:gap-12">
          <section>
            <h3 className="type-base-semibold">What stands out</h3>
            <ul className="mt-3 flex flex-col gap-3">
              {findings.map(({ start, rest }) => (
                <li key={start} className="type-base max-w-[65ch] text-text-secondary">
                  <strong className="font-semibold text-text-primary">
                    {start}
                  </strong>{" "}
                  {rest}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="type-base-semibold">Open tasks by department</h3>
            <dl className="mt-3 flex flex-col gap-4">
              {departments.map(({ name, open: count }) => (
                <div key={name} className="grid grid-cols-[1fr_auto] gap-y-2">
                  <dt className="type-sm text-text-secondary">{name}</dt>
                  <dd className="type-sm-semibold">{count}</dd>
                  <dd className="col-span-2">
                    <ProgressBar value={count} max={open} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}

      {open > 0 && (
        <section className="mt-7 border-t border-surface-3 pt-7">
          <h3 className="type-base-semibold">What you can do now</h3>
          {steps.length > 0 ? (
            <div className="mt-3 flex flex-col gap-3 @2xl:flex-row @2xl:flex-wrap">
              {steps.map(({ check, label }) => (
                <Button
                  key={check}
                  variant="outline"
                  onClick={() => onOpenCheck(check)}
                >
                  {label}
                </Button>
              ))}
            </div>
          ) : (
            <div className="type-base mt-3 flex max-w-[65ch] flex-col gap-1.5 text-text-secondary">
              <p>
                {leftOver.length > 0
                  ? "Colony AI has no good suggestion right now, for these reasons:"
                  : "No task needs to change hands right now."}
              </p>
              {leftOver.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </section>
      )}
    </Card>
  );
}
