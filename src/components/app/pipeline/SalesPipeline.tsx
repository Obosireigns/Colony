"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { KanbanBoard } from "@/components/app/board/KanbanBoard";
import { AppIcon } from "@/components/app/icons";
import { stages, type Stage } from "@/data/prospects";
import {
  addProspect,
  moveProspect,
  useProspects,
  type NewProspect,
} from "@/lib/prospect-store";
import { useTaskAddress } from "@/lib/use-task-address";
import { countProspects } from "./count-prospects";
import { NewProspectWindow } from "./NewProspectWindow";
import { ProspectCard } from "./ProspectCard";
import { ProspectWindow } from "./ProspectWindow";
import { scrollSideways } from "./scroll-sideways";
import { StageButtons } from "./StageButtons";

/** How long a stage or a card stays marked. */
const MARK_TIME = 2500;

const emptyText: Record<Stage, string> = {
  "New Lead": "No new leads",
  Contacted: "Nobody contacted yet",
  "Follow-Up": "Nobody to follow up with",
  Responded: "No replies waiting",
  Discovery: "Nobody in discovery",
  "Proposal Sent": "No open proposals",
  Negotiation: "Nothing being negotiated",
  Won: "Nothing won yet",
};

/**
 * Every prospect in the stage it has reached. The buttons above the board go to
 * a stage. The open prospect is in the address, so a refresh keeps it open.
 */
export function SalesPipeline() {
  const prospects = useProspects();
  const [openId, openProspect, closeProspect] = useTaskAddress(
    useSearchParams(),
    prospects?.map(({ id }) => id),
    "prospect",
  );
  const rootRef = useRef<HTMLDivElement>(null);
  /* An object, so a second click on the same stage starts the time again. */
  const [marked, setMarked] = useState<{ stage: Stage } | null>(null);
  /* A card that was just added, or moved in its window. */
  const [card, setCard] = useState<{ id: string; isMoved?: boolean } | null>(
    null,
  );
  /* Moved in the window that is open now. Its moment comes after closing. */
  const [movedId, setMovedId] = useState<string | null>(null);
  /* What was typed stays until a prospect is added. After that, opening gives
     the form a new number, which makes it a fresh one. */
  const [form, setForm] = useState({ isOpen: false, isUsed: false, number: 0 });

  useEffect(() => {
    if (!marked) return;
    const timer = setTimeout(() => setMarked(null), MARK_TIME);
    return () => clearTimeout(timer);
  }, [marked]);

  useEffect(() => {
    if (!card) return;
    const timer = setTimeout(() => setCard(null), MARK_TIME);
    return () => clearTimeout(timer);
  }, [card]);

  function goTo(stage: Stage) {
    const column = rootRef.current?.querySelector(`[data-column="${stage}"]`);
    if (!column) return;
    setMarked({ stage });
    scrollSideways(column, "start");
    /* From here, Tab goes on to the cards of this stage. */
    column.querySelector("h2")?.focus({ preventScroll: true });
  }

  const findCard = (id: string) =>
    rootRef.current?.querySelector<HTMLElement>(
      `[data-prospect="${CSS.escape(id)}"]`,
    );

  function create(prospect: NewProspect) {
    setCard({ id: addProspect(prospect) });
    setForm((current) => ({ ...current, isOpen: false, isUsed: true }));
  }

  /* Only the browser knows what was changed. Until then the numbers and the
     board are left out, and their place is kept. */
  if (!prospects) return <StageButtons />;

  return (
    <div ref={rootRef} className="flex flex-col gap-4 md:gap-8 short:gap-6">
      <KanbanBoard
        label="Sales pipeline"
        noun="prospect"
        statuses={stages}
        items={prospects}
        nameOf={(prospect) => prospect.name}
        onMove={moveProspect}
        renderCard={(prospect, describedBy) => (
          <ProspectCard
            prospect={prospect}
            onOpen={describedBy ? openProspect : undefined}
            describedBy={describedBy}
            isArriving={card?.isMoved && card.id === prospect.id}
          />
        )}
        heading="h2"
        headingAside={(stage) =>
          stage === stages[0] && (
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setCard(null);
                setForm(({ isUsed, number }) => ({
                  isOpen: true,
                  isUsed: false,
                  number: isUsed ? number + 1 : number,
                }));
              }}
              className="type-label-action -mr-2.5 ml-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-text-secondary transition-colors duration-200 ease-out hover:bg-surface-2 hover:text-text-primary focus-visible:-outline-offset-2 active:bg-surface-3"
            >
              <AppIcon name="plus" className="size-5" />
              Add prospect
            </button>
          )
        }
        markedId={card?.id}
        isCountAtEnd
        countText={countProspects}
        emptyText={emptyText}
        renderAbove={(shown) => (
          <StageButtons
            prospects={shown}
            marked={marked?.stage}
            onChoose={goTo}
          />
        )}
        /* Twice as many columns as a project, so it scrolls a little faster. */
        scrollSpeed={4}
        markedStatus={marked?.stage ?? null}
        className="motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-out motion-safe:starting:opacity-0 h-[max(24rem,calc(100svh-18.25rem))] md:-mb-10 md:h-[max(24rem,calc(100svh-15rem))] short:h-[max(24rem,calc(100svh-14.5rem))]"
      />
      {/* The mark is only for the eye and soon gone. This is said once. */}
      <p role="status" className="sr-only">
        {marked && `Showing ${marked.stage}.`}
        {card && !card.isMoved && "Added to New Lead."}
      </p>
      <ProspectWindow
        open={prospects.find(({ id }) => id === openId)}
        onClose={() => {
          closeProspect();
          if (!movedId) return;
          setCard({ id: movedId, isMoved: true });
          setMovedId(null);
        }}
        onMoved={setMovedId}
        returnFocusTo={findCard}
      />
      <NewProspectWindow
        key={form.number}
        isOpen={form.isOpen}
        onClose={() => setForm((current) => ({ ...current, isOpen: false }))}
        onCreate={create}
        returnFocusTo={() => card && findCard(card.id)}
      />
    </div>
  );
}
