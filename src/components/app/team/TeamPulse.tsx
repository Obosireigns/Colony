"use client";

import { useSearchParams } from "next/navigation";
import {
  startTransition,
  useEffect,
  useId,
  useOptimistic,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { Tabs } from "@/components/ui/Tabs";
import { sampleProjectHref } from "@/data/projects";
import { useCurrentProject } from "@/lib/project-store";
import { inState, orphanedTasks, teamLoad } from "@/lib/team-load";
import type { CheckKind } from "@/lib/team-report";
import { useToday } from "@/lib/use-today";
import { AiReport } from "./AiReport";
import { CheckPanel } from "./CheckPanel";
import { MemberList } from "./MemberList";
import { WorkloadCard } from "./WorkloadCard";

const REPORTS = "reports";
const WORKLOAD = "workload";

const appear =
  "motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0";

/**
 * Who has how much work, counted from the same project as the board. The open
 * tab is in the address, so a refresh or a shared link shows the same one.
 */
export function TeamPulse() {
  const project = useCurrentProject();
  const today = useToday();
  /* The address reaches this component a moment after a click. Until then this
     state shows the choice itself. */
  const [tab, showTab] = useOptimistic(
    useSearchParams().get("tab") === REPORTS ? REPORTS : WORKLOAD,
  );
  /* A new visit number starts a check afresh, also when it is open already. */
  const [check, setCheck] = useState<{ kind: CheckKind; visit: number } | null>(
    null,
  );
  const [status, setStatus] = useState("");
  const buttonsRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  /* Next keeps this page in memory when you leave it. The tasks can change
     meanwhile, so an open check would be out of date. */
  useEffect(() => () => setCheck(null), []);

  function openCheck(kind: CheckKind) {
    setCheck((current) => ({ kind, visit: (current?.visit ?? 0) + 1 }));
  }

  function changeTab(next: string, kind?: CheckKind) {
    startTransition(() => {
      showTab(next);
      rememberTab(next);
      if (kind) openCheck(kind);
    });
  }

  function closeCheck(kind: CheckKind) {
    flushSync(() => setCheck(null));
    buttonsRef.current
      ?.querySelector<HTMLElement>(`[data-check="${kind}"]`)
      ?.focus();
  }

  if (!project || !today) return <TeamPulseLoading tab={tab} />;

  const load = teamLoad(project, today);

  return (
    <>
      <Tabs
        label="Team Pulse views"
        activeTab={tab}
        onTabChange={(next) => changeTab(next)}
        items={[
          {
            id: WORKLOAD,
            label: "Workload",
            content: (
              <div className="flex flex-col gap-4 md:gap-7.5 md:pt-1.5">
                <WorkloadCard
                  numbers={{
                    overloaded: inState(load, "Overloaded").length,
                    available: inState(load, "Available").length,
                    orphaned: orphanedTasks(project).length,
                  }}
                  source={`Counted from the open tasks in ${project.name}.`}
                  openCheck={check?.kind}
                  panelId={panelId}
                  buttonsRef={buttonsRef}
                  onToggle={(kind) =>
                    check?.kind === kind ? setCheck(null) : openCheck(kind)
                  }
                />
                {check && (
                  <CheckPanel
                    key={check.visit}
                    id={panelId}
                    kind={check.kind}
                    project={project}
                    today={today}
                    onClose={() => closeCheck(check.kind)}
                    onStatus={setStatus}
                  />
                )}
                <hr className="border-surface-3 max-md:hidden" />
                <MemberList
                  load={load}
                  projectHref={`/app/projects/${project.id}`}
                  today={today}
                />
              </div>
            ),
          },
          {
            id: REPORTS,
            label: "AI Reports",
            content: (
              <div className={`md:pt-1.5 ${appear}`}>
                <AiReport
                  project={project}
                  load={load}
                  today={today}
                  onOpenCheck={(kind) => changeTab(WORKLOAD, kind)}
                />
              </div>
            ),
          },
        ]}
      />
      <p role="status" className="sr-only">
        {status}
      </p>
    </>
  );
}

/** The same boxes in the same places, until the browser knows the project. */
export function TeamPulseLoading({ tab = WORKLOAD }: { tab?: string }) {
  return (
    <Tabs
      label="Team Pulse views"
      activeTab={tab}
      items={[
        {
          id: WORKLOAD,
          label: "Workload",
          content: (
            <div className="flex flex-col gap-4 md:gap-7.5 md:pt-1.5">
              <WorkloadCard />
              <hr className="border-surface-3 max-md:hidden" />
              <MemberList projectHref={sampleProjectHref} today="" />
            </div>
          ),
        },
        { id: REPORTS, label: "AI Reports", content: null },
      ]}
    />
  );
}

/** Replaces the address, so Back leaves the page and doesn't step through tabs. */
function rememberTab(tab: string) {
  const params = new URLSearchParams(window.location.search);
  if (tab === WORKLOAD) params.delete("tab");
  else params.set("tab", tab);
  const query = params.toString();
  window.history.replaceState(
    null,
    "",
    query ? `?${query}` : window.location.pathname,
  );
}
