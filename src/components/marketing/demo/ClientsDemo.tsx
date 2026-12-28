"use client";

import { LayoutGroup, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { clientCards, clientStages } from "@/data/demo";
import { DemoPanel, ScreenBar } from "./DemoPanel";

const LAST_STAGE = clientStages.length - 1;
const LEAD = "Rose Apothecary";

/** Clients move from stage to stage, and the counts follow. */
export function ClientsDemo() {
  const [cards, setCards] = useState(clientCards);
  const [status, setStatus] = useState("");
  const groupId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  /* The card moved from inside the board, so the keyboard can follow it. */
  const movedRef = useRef<string | null>(null);

  const lead = cards.find(({ name }) => name === LEAD);
  const isLeadActive = lead?.stage === LAST_STAGE;

  const move = (name: string) => {
    const card = cards.find((item) => item.name === name);
    if (!card || card.stage === LAST_STAGE) return;
    const stage = card.stage + 1;
    /* The moved card goes to the top of its new column. */
    setCards([{ ...card, stage }, ...cards.filter((item) => item !== card)]);
    setStatus(`${name} moved to ${clientStages[stage]}`);
  };

  useEffect(() => {
    if (!movedRef.current) return;
    listRef.current
      ?.querySelector<HTMLElement>(
        `[data-client="${CSS.escape(movedRef.current)}"]`,
      )
      ?.focus({ preventScroll: true });
    movedRef.current = null;
  }, [cards]);

  return (
    <DemoPanel
      title="Keep every client moving."
      text="Follow each client from first message to active project, right next to your team’s work."
      status={status}
      action={
        <Button
          onClick={() => {
            if (isLeadActive) {
              setCards(clientCards);
              setStatus("Clients are back where they started");
            } else move(LEAD);
          }}
        >
          {isLeadActive ? "Start again" : `Win ${LEAD}`}
        </Button>
      }
    >
      <ScreenBar title="Clients">
        <p className="type-sm text-text-secondary">{cards.length} in total</p>
      </ScreenBar>
      <LayoutGroup id={groupId}>
        <div
          ref={listRef}
          className="grid flex-1 content-start gap-3 p-3 md:grid-cols-3"
        >
          {clientStages.map((name, stage) => {
            const here = cards.filter((card) => card.stage === stage);
            return (
              <div key={name} className="flex min-w-0 flex-col gap-2">
                <p className="type-sm flex justify-between rounded-md border border-border-default bg-surface-1 px-3 py-1.5 text-text-secondary">
                  {name}
                  <span className="text-text-primary">{here.length}</span>
                </p>
                <ul className="flex flex-col gap-2">
                  {here.map(({ name: client, work }) => (
                    <motion.li
                      key={client}
                      data-client={client}
                      tabIndex={-1}
                      layout="position"
                      layoutId={client}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="flex items-center justify-between gap-2 rounded-md border border-border-default bg-surface-1 p-3 stack:[@media(max-height:47rem)]:py-1"
                    >
                      <div className="min-w-0">
                        <p className="type-sm-semibold">{client}</p>
                        <p className="type-xs text-text-secondary">{work}</p>
                      </div>
                      {stage < LAST_STAGE && (
                        <button
                          type="button"
                          aria-label={`Move ${client} to ${clientStages[stage + 1]}`}
                          onClick={() => {
                            movedRef.current = client;
                            move(client);
                          }}
                          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-default text-text-secondary transition-colors duration-200 ease-out hover:border-primary-400 hover:text-primary-400"
                        >
                          <ArrowRightIcon className="size-4 max-md:rotate-90" />
                        </button>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </LayoutGroup>
    </DemoPanel>
  );
}
