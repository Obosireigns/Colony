"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { PlusIcon } from "./icons";

interface AccordionItem {
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItem[];
  /** Which item starts open. Leave out to start with all closed. */
  defaultOpen?: number;
}

export function Accordion({ items, defaultOpen }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(
    defaultOpen ?? null,
  );
  const baseId = useId();

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, index) => {
        const isOpen = index === openIndex;
        const buttonId = `${baseId}-${index}-button`;
        const panelId = `${baseId}-${index}-panel`;
        return (
          <div
            key={item.question}
            className="rounded-xl border border-border-default bg-surface-1"
          >
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className={cn(
                  "type-button-secondary flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl px-6 pt-6 text-left transition-[padding,color] duration-300 ease-out hover:text-primary-300 motion-reduce:transition-none",
                  isOpen ? "pb-5" : "pb-6",
                )}
              >
                {item.question}
                {/* The plus turns into a cross while the answer is open. */}
                <PlusIcon
                  className={cn(
                    "size-5 shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none",
                    isOpen && "rotate-45",
                  )}
                />
              </button>
            </h3>
            {/* A grid row can animate from 0 to the answer's own height. */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <p className="type-base px-6 pb-6 text-text-secondary">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
