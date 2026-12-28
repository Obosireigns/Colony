"use client";

import { useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type Dispatch,
} from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { ProjectTask } from "@/data/projects";
import { findMember } from "@/data/team";
import {
  assignByRole,
  buildProject,
  type PlanInput,
} from "@/lib/build-project";
import { askForPlan } from "@/lib/napkin-ai/client";
import { newProjectStore } from "@/lib/new-project-store";
import { saveProject } from "@/lib/project-store";
import { countTasks } from "@/lib/project-text";
import { matchPlan } from "@/data/plans";
import { ActionBar, lastStepsButton } from "./ActionBar";
import { AskColony } from "./AskColony";
import {
  planInput,
  planKey,
  planNotes,
  planRequest,
  projectName,
  type PlanAction,
  type PlanState,
} from "./plan-state";
import { MilestoneList } from "./review/MilestoneList";
import { PhaseSection } from "./review/PhaseSection";
import { PlanFacts } from "./review/PlanFacts";
import { PlanStats } from "./review/PlanStats";
import { ReviewHeader } from "./review/ReviewHeader";
import {
  planFacts,
  planThinkingLines,
  unassignedLabel,
} from "./review/review-text";
import { assignButtonId, TaskCard } from "./review/TaskCard";
import { useFollowScroll } from "./review/use-follow-scroll";
import { useReveal } from "./review/use-reveal";
import { StepHeading, type StepProps } from "./StepHeading";
import { Thinking } from "./Thinking";

type ReviewProps = {
  state: PlanState;
  dispatch: Dispatch<PlanAction>;
  /** Passes on a short message for screen readers. */
  onStatus: (message: string) => void;
} & StepProps;

/** Waits for the plan when Colony AI still has to write it, then shows it. */
export function ReviewStep(props: ReviewProps) {
  const { state, dispatch, headingRef, onCancel, onStatus } = props;
  const [hasWaited, setHasWaited] = useState(false);
  const { reading } = state;
  /* Remembered, because a plan that is new each time would never settle. */
  const input = useMemo(() => planInput(state), [state]);

  useEffect(() => {
    if (!input) onStatus("Thinking…");
  }, [input, onStatus]);

  if (input || !reading)
    return <PlanReview {...props} input={input!} hasWaited={hasWaited} />;

  const request = planRequest(reading, state);
  return (
    <div className="flex flex-1 flex-col gap-(--flow-gap)">
      <StepHeading ref={headingRef} className="sr-only">
        {projectName(state)}
      </StepHeading>
      <AskColony
        lines={planThinkingLines(state)}
        ask={() => askForPlan(request)}
        onAnswer={(plan) => {
          setHasWaited(true);
          dispatch({
            type: "finishWriting",
            key: JSON.stringify(request),
            plan,
          });
        }}
        onEdit={() => dispatch({ type: "editBrief" })}
        readyPlan={{
          kind: matchPlan(state.brief).plan.kind,
          onUse: () => dispatch({ type: "useReadyPlan" }),
        }}
      />
      <ActionBar
        isSticky
        onBack={() => dispatch({ type: "goTo", step: "timeline" })}
        onCancel={onCancel}
      >
        <Button disabled className={lastStepsButton}>
          Create project
          <ArrowRightIcon />
        </Button>
      </ActionBar>
    </div>
  );
}

/**
 * Colony AI writes the plan line by line and assigns the tasks by role. After
 * that everything can be changed, and "Create project" keeps it.
 */
function PlanReview({
  state,
  dispatch,
  headingRef,
  onCancel,
  onStatus,
  input,
  hasWaited,
}: ReviewProps & {
  input: PlanInput;
  /** Colony AI has thought already, so it starts writing at once. */
  hasWaited: boolean;
}) {
  const { answers } = state;
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [isCreating, startCreating] = useTransition();
  const [isFiltered, setIsFiltered] = useState(false);
  const planRef = useRef<HTMLDivElement>(null);
  /* False from the moment the user scrolls while the plan is written. */
  const isFollowingRef = useRef(true);
  const skipRef = useRef<HTMLButtonElement>(null);

  /* A plan made from the same answers is shown as it was left. */
  const key = planKey(state);
  const finished = state.plan?.key === key ? state.plan.project : null;
  const name = projectName(state);
  const draft = useMemo(
    () => ({
      ...assignByRole(buildProject(input)),
      name,
    }),
    [input, name],
  );
  const project = finished ?? draft;
  const { milestones, phases, tasks, deliverables } = project;
  const isReady = finished !== null;

  /* A finished plan shows its phases as closed rows, with the first one open. */
  const firstPhase = phases[0].id;
  const [openPhases, setOpenPhases] = useState([firstPhase]);

  /* During the pass, the first few of these already have their person. */
  const assignable = tasks.filter(({ assigneeId }) => assigneeId !== null);

  const { stage, start, shownLines, assignedCount } = useReveal({
    lineCount: milestones.length + phases.length + tasks.length,
    assignCount: assignable.length,
    lineDelay: answers.depth === "quick" ? 120 : 140,
    isReady,
    startsWriting: hasWaited,
    onReady: finish,
  });
  useFollowScroll(isFollowingRef, planRef, stage, shownLines);

  /* The heading of the waiting page went away together with the focus. */
  useEffect(() => {
    if (hasWaited && document.activeElement === document.body)
      headingRef.current?.focus({ preventScroll: true });
  }, [hasWaited, headingRef]);

  function finish() {
    /* Somebody who scrolled is reading, so only close what is further down:
       then nothing on the screen moves. */
    if (!isFollowingRef.current)
      setOpenPhases([firstPhase, ...phasesReached()]);
    /* The Skip button goes away, so its focus needs a new place. */
    if (document.activeElement === skipRef.current) {
      headingRef.current?.focus({ preventScroll: true });
    }
    dispatch({ type: "finishPlan", key, project: draft });
  }

  /** The phases that are on the screen, or above it. */
  function phasesReached() {
    const sections =
      planRef.current?.querySelectorAll<HTMLElement>("[data-phase]") ?? [];
    return Array.from(sections)
      .filter((item) => item.getBoundingClientRect().top < window.innerHeight)
      .map((item) => item.dataset.phase!);
  }

  function skip() {
    isFollowingRef.current = true;
    finish();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* Every line has a number: the milestones, then each phase and its tasks. */
  let line = milestones.length;
  const lines = phases.map((phase) => {
    const headingLine = ++line;
    return {
      phase,
      headingLine,
      tasks: tasks
        .filter(({ phaseId }) => phaseId === phase.id)
        .map((task) => ({ task, line: ++line })),
    };
  });

  const hasPersonNow = (task: ProjectTask) =>
    task.assigneeId !== null &&
    (isReady || assignable.indexOf(task) < assignedCount);
  const shownPhases = lines.filter(
    ({ headingLine }) => headingLine <= shownLines,
  );
  const shownTasks = lines
    .flatMap((phase) => phase.tasks)
    .filter((item) => item.line <= shownLines)
    .map(({ task }) => task);
  const unassigned = shownTasks.filter((task) => !hasPersonNow(task)).length;

  const totals = [
    { label: "Milestones", value: Math.min(shownLines, milestones.length) },
    { label: "Phases", value: shownPhases.length },
    {
      label: "Deliverables",
      value: new Set(shownTasks.map(({ deliverableId }) => deliverableId)).size,
    },
    { label: "Tasks", value: shownTasks.length },
  ];

  /* Only the start of each stage is announced, not every line. */
  const stageMessage = {
    thinking: "Thinking…",
    writing: "Writing your plan.",
    assigning: "Assigning the tasks by role.",
    ready: `Your project plan is ready: ${phases.length} phases and ${countTasks(tasks.length)}.`,
  }[stage];
  useEffect(() => onStatus(stageMessage), [onStatus, stageMessage]);

  const handleAssign = useCallback(
    (task: ProjectTask, memberId: string | null) => {
      const open = tasks.filter(
        ({ id, assigneeId }) => assigneeId === null && id !== task.id,
      );
      const left = open.length + (memberId === null ? 1 : 0);
      const place = tasks.indexOf(task);
      const next = open.find((item) => tasks.indexOf(item) > place) ?? open[0];
      const goesOn = isFiltered && memberId !== null;
      flushSync(() => {
        dispatch({ type: "assign", taskId: task.id, memberId });
        if (goesOn && next) {
          setOpenPhases((ids) => [...ids, next.phaseId]);
        } else if (goesOn) {
          setIsFiltered(false);
          setOpenPhases([firstPhase, task.phaseId]);
        }
      });
      onStatus(
        `${task.title}: ${findMember(memberId)?.name ?? "nobody"}. ${unassignedLabel(left)}.`,
      );
      if (!goesOn) return;
      /* In the filtered list the task is gone now, so go on to the next one.
         After the last one all tasks are back, and this one has moved down. */
      const button = document.getElementById(assignButtonId((next ?? task).id));
      button?.focus({ preventScroll: true });
      button?.scrollIntoView({ block: "nearest", behavior: "instant" });
    },
    [dispatch, firstPhase, isFiltered, onStatus, tasks],
  );

  function create() {
    saveProject({ ...project, notes: planNotes(state) });
    newProjectStore.set("gathering");
    /* Together in one transition, so the empty brief never flashes by. */
    startCreating(() => {
      router.push(`/app/projects/${project.id}`);
      dispatch({ type: "startOver" });
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-(--flow-gap)">
      <ReviewHeader
        name={project.name}
        stage={stage}
        headingRef={headingRef}
        skipRef={skipRef}
        onSkip={skip}
        thinking={
          <Thinking
            lines={planThinkingLines(state)}
            duration={2000}
            onDone={reduceMotion ? finish : start}
          />
        }
      />

      {stage !== "thinking" && (
        <div
          ref={planRef}
          inert={!isReady}
          /* A control reached with Tab stops clear of the bars at the bottom. */
          className="flex flex-col gap-(--flow-gap) motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0 [&_button]:scroll-mb-32"
        >
          <PlanStats
            totals={totals}
            unassigned={unassigned}
            isReady={isReady}
            isFiltered={isFiltered}
            onToggleFilter={() => {
              setIsFiltered(!isFiltered);
              setOpenPhases(
                isFiltered
                  ? [firstPhase]
                  : tasks
                      .filter(({ assigneeId }) => !assigneeId)
                      .map(({ phaseId }) => phaseId),
              );
              onStatus(
                isFiltered
                  ? "Showing all tasks."
                  : `Showing only what is unassigned: ${countTasks(unassigned)}.`,
              );
            }}
          />
          <PlanFacts facts={planFacts(state, project)} />
          <MilestoneList milestones={milestones} shownLines={shownLines} />
          <div className="border-b border-surface-3">
            {lines.map(({ phase, headingLine, tasks: phaseTasks }, index) => {
              const visible = isFiltered
                ? phaseTasks.filter(({ task }) => task.assigneeId === null)
                : phaseTasks;
              if (visible.length === 0) return null;
              return (
                <PhaseSection
                  key={phase.id}
                  phase={phase}
                  number={index + 1}
                  taskCount={
                    phaseTasks.filter((item) => item.line <= shownLines).length
                  }
                  unassigned={
                    isReady
                      ? phaseTasks.filter(({ task }) => !task.assigneeId).length
                      : 0
                  }
                  line={headingLine}
                  isShown={headingLine <= shownLines}
                  isOpen={!isReady || openPhases.includes(phase.id)}
                  onToggle={() =>
                    setOpenPhases(
                      openPhases.includes(phase.id)
                        ? openPhases.filter((id) => id !== phase.id)
                        : [...openPhases, phase.id],
                    )
                  }
                >
                  {visible.map(({ task, line: taskLine }) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      deliverable={
                        deliverables.find(({ id }) => id === task.deliverableId)
                          ?.title ?? ""
                      }
                      assigneeId={hasPersonNow(task) ? task.assigneeId : null}
                      line={taskLine}
                      isShown={taskLine <= shownLines}
                      onAssign={handleAssign}
                    />
                  ))}
                </PhaseSection>
              );
            })}
          </div>
        </div>
      )}

      <ActionBar
        isSticky
        onBack={() => dispatch({ type: "goTo", step: "timeline" })}
        onCancel={onCancel}
      >
        <Button
          disabled={!isReady || isCreating}
          onClick={create}
          className={lastStepsButton}
        >
          Create project
          <ArrowRightIcon />
        </Button>
      </ActionBar>
    </div>
  );
}
