"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { findArea } from "@/data/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { openTopPanel } from "@/lib/top-panel-store";
import { useAccount } from "@/lib/use-workspace";
import { SubNav } from "./SubNav";
import { WorkspacePill } from "./WorkspacePill";

/**
 * Below 1152px the side menu doesn't fit, so this button slides it in from
 * the left. The browser's own <dialog> keeps keyboard focus inside, closes on
 * Esc and returns focus to the button.
 */
export function AreaMenu() {
  const pathname = usePathname();
  const area = findArea(pathname);
  const account = useAccount();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const close = () => dialogRef.current?.close();

  function open() {
    dialogRef.current?.showModal();
    /* Some browsers would start on the scrolling area, which has no name. */
    closeButtonRef.current?.focus();
  }

  /* An open menu blocks the page behind it, so it must never stay open while
     it is out of sight: when the window grows wide enough for the side menu,
     or when you leave the page (Next keeps that page in memory). */
  useEffect(() => {
    const dialog = dialogRef.current;
    const wide = window.matchMedia("(min-width: 72rem)");
    function handleChange() {
      if (wide.matches) dialog?.close();
    }

    wide.addEventListener("change", handleChange);
    return () => {
      wide.removeEventListener("change", handleChange);
      dialog?.close();
    };
  }, []);

  if (!area) return null;

  return (
    <div className="shrink-0 min-[72rem]:hidden">
      <button
        type="button"
        aria-label={`Open the ${area.label} menu`}
        aria-haspopup="dialog"
        onClick={open}
        className="flex size-11 cursor-pointer items-center justify-center rounded-lg border border-surface-3 bg-surface-1 transition-colors duration-200 ease-out hover:bg-surface-2"
      >
        <MenuIcon />
      </button>
      <dialog
        ref={dialogRef}
        aria-label={`${area.label} menu`}
        onMouseDown={(event) => {
          /* Only the dimmed area outside the panel targets the dialog itself. */
          if (event.target !== event.currentTarget) return;
          /* Otherwise the click takes focus away from the menu button again. */
          event.preventDefault();
          close();
        }}
        className="h-dvh max-h-none w-80 max-w-[calc(100%-3rem)] -translate-x-full overflow-hidden border-r border-surface-3 bg-background text-text-primary transition-[translate,overlay,display] transition-discrete duration-250 ease-out backdrop:bg-background/70 open:translate-x-0 motion-reduce:transition-none starting:open:-translate-x-full"
      >
        <div className="flex h-full flex-col overflow-y-auto pt-4 pb-6">
          <div className="flex items-center justify-between pr-4 pl-[23px]">
            <Link href="/" aria-label="Colony website" className="rounded-sm">
              <Logo />
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close the menu"
              onClick={close}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
            >
              <CloseIcon />
            </button>
          </div>
          <WorkspacePill className="mx-4 mt-5" />
          <SubNav
            area={area}
            pathname={pathname}
            onNavigate={close}
            className="mt-5"
          />
          {/* The rail has this on wider screens. */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => {
              close();
              openTopPanel("account");
            }}
            className="type-base mx-4 mt-auto flex min-h-14 shrink-0 cursor-pointer items-center gap-3 rounded-lg px-1.5 text-left text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary md:hidden"
          >
            <Avatar name={account?.name ?? ""} size="lg" decorative />
            <span className="min-w-0 truncate">{account?.name}</span>
          </button>
        </div>
      </dialog>
    </div>
  );
}
