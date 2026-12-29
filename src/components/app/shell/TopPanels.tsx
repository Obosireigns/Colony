"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { markAppOpened } from "@/lib/account-store";
import { cn } from "@/lib/cn";
import {
  closeTopPanel,
  openTopPanel,
  useTopPanel,
  type TopPanelName,
} from "@/lib/top-panel-store";
import { AccountPanel } from "./AccountPanel";
import { NotificationsPanel } from "./NotificationsPanel";
import { SearchPanel } from "./SearchPanel";

/** Search, notifications and the account: one of each for the whole app. */
export function TopPanels() {
  const { open, visit } = useTopPanel();

  useEffect(() => {
    markAppOpened();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || event.altKey || event.shiftKey) return;
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      /* Never on top of another window. */
      if (!document.querySelector("dialog[open]")) openTopPanel("search");
    }
    window.addEventListener("keydown", handleKeyDown);
    /* Back leaves the page behind the panel, so the panel goes too. */
    window.addEventListener("popstate", closeTopPanel);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", closeTopPanel);
      closeTopPanel();
    };
  }, []);

  return (
    <>
      <TopPanel
        name="search"
        open={open}
        visit={visit}
        className="mx-auto max-w-[640px] md:mt-24"
      >
        {(titleId) => <SearchPanel titleId={titleId} />}
      </TopPanel>
      <TopPanel
        name="notifications"
        open={open}
        visit={visit}
        className="mx-auto max-w-[440px] md:mt-28 md:mr-10"
      >
        {(titleId) => <NotificationsPanel titleId={titleId} />}
      </TopPanel>
      <TopPanel
        name="account"
        open={open}
        visit={visit}
        className="mx-auto max-w-[440px] md:mt-24"
      >
        {(titleId) => <AccountPanel titleId={titleId} />}
      </TopPanel>
    </>
  );
}

/** A window that hangs from the top bar. The rest is as in Modal. */
function TopPanel({
  name,
  open,
  visit,
  className,
  children,
}: {
  name: TopPanelName;
  open: TopPanelName | null;
  visit: number;
  className?: string;
  children: (titleId: string) => ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isOpen = open === name;
  /* The content stays while the panel fades out, and is new on opening. */
  const [shownVisit, setShownVisit] = useState(0);
  if (isOpen && shownVisit !== visit) setShownVisit(visit);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    /* A page without a scrollbar must not make room for one (globals.css). */
    dialog.toggleAttribute(
      "data-no-scrollbar",
      window.innerWidth === document.documentElement.clientWidth,
    );
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={(event) => {
        /* This event comes a moment late, and the panel can be open again. */
        if (!event.currentTarget.open && isOpen) closeTopPanel();
      }}
      onMouseDown={(event) => {
        /* Only the dimmed area outside the panel targets the dialog itself. */
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        closeTopPanel();
      }}
      className={cn(
        "mt-4 mb-auto w-[calc(100%-2rem)] -translate-y-3 overflow-hidden rounded-lg border border-surface-3 bg-surface-1 text-text-primary opacity-0 transition-[opacity,translate,overlay,display] transition-discrete duration-250 ease-out backdrop:bg-background/70 open:translate-y-0 open:opacity-100 motion-reduce:transition-none starting:open:-translate-y-3 starting:open:opacity-0",
        className,
      )}
    >
      {shownVisit > 0 && (
        <div
          key={shownVisit}
          className="flex max-h-[calc(100dvh-2rem)] flex-col md:max-h-[min(calc(100dvh-9rem),40rem)]"
        >
          {children(titleId)}
        </div>
      )}
    </dialog>
  );
}
