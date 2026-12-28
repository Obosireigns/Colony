"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  /** Names the group for screen readers, e.g. "Project views". */
  label: string;
  defaultTab?: string;
  /** Set both when the page keeps the open tab itself, e.g. in the address. */
  activeTab?: string;
  onTabChange?: (id: string) => void;
  /** Sits at the other end of the row of tabs. */
  aside?: ReactNode;
  /**
   * "fill" centres the tabs and lets the panel take the free height. On
   * phones its tabs sit two by two, so none are hidden.
   */
  layout?: "start" | "fill";
}

export function Tabs({
  items,
  label,
  defaultTab,
  activeTab,
  onTabChange,
  aside,
  layout = "start",
}: TabsProps) {
  const [ownActiveId, setOwnActiveId] = useState(defaultTab ?? items[0]?.id);
  const activeId = activeTab ?? ownActiveId;
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduceMotion = useReducedMotion();

  function select(index: number) {
    setOwnActiveId(items[index].id);
    onTabChange?.(items[index].id);
    /* When the tabs scroll sideways, bring the whole chosen tab into view. */
    const tab = tabRefs.current[index];
    tab?.parentElement?.scrollTo({ left: tab.offsetLeft - 48 });
  }

  function handleKeyDown(event: KeyboardEvent, index: number) {
    const last = items.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const next = targets[event.key];
    if (next === undefined) return;

    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div
      className={cn(
        "flex flex-col",
        layout === "fill"
          ? "min-h-0 w-full flex-1 items-center gap-4"
          : "items-start gap-6",
      )}
    >
      {/* Always here, so the tabs stay the same when the aside comes and goes. */}
      <div
        className={
          aside
            ? "flex w-full shrink-0 flex-wrap items-center justify-between gap-2"
            : "contents"
        }
      >
        <div
          role="tablist"
          aria-label={label}
          className={cn(
            "relative flex max-w-full shrink-0 gap-1.5 overflow-x-auto [scrollbar-width:none] rounded-lg border-[1.5px] border-surface-3 bg-surface-1 p-[4.5px]",
            layout === "fill" && "max-md:grid max-md:w-full max-md:grid-cols-2",
          )}
        >
          {items.map((item, index) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-${item.id}-tab`}
                aria-selected={isActive}
                aria-controls={`${baseId}-${item.id}-panel`}
                /* Tab key enters the group once; arrow keys move inside it. */
                tabIndex={isActive ? 0 : -1}
                onClick={() => select(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={cn(
                  "type-sm relative flex h-[37px] shrink-0 cursor-pointer items-center justify-center rounded-sm whitespace-nowrap transition-colors duration-200 ease-out focus-visible:-outline-offset-2",
                  isActive
                    ? "text-primary-400"
                    : "text-text-secondary hover:text-text-primary",
                  /* Reaches over the padding of the row, for fingers. */
                  layout === "start"
                    ? "px-2.5 after:absolute after:inset-x-0 after:-inset-y-1 sm:px-3"
                    : "px-3",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${baseId}-highlight`}
                    className="absolute inset-0 rounded-sm bg-primary-400/10"
                    transition={{
                      duration: reduceMotion ? 0 : 0.25,
                      ease: "easeOut",
                    }}
                  />
                )}
                <span className="relative inline-flex items-center gap-1.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
        {aside}
      </div>

      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-${item.id}-panel`}
          aria-labelledby={`${baseId}-${item.id}-tab`}
          hidden={item.id !== activeId}
          tabIndex={0}
          className={cn(
            "w-full rounded-sm motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0",
            layout === "fill" && "min-h-0 flex-1",
          )}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
