"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";

/* Each link scrolls to the home page section with the same id. */
const links = [
  { label: "Explore", href: "/#explore" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
];

const SOLID_AFTER_PX = 24;

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function useIsScrolled() {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > SOLID_AFTER_PX,
    () => false,
  );
}

export function SiteNav() {
  const isScrolled = useIsScrolled();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const isSolid = isScrolled || isMenuOpen;

  useEffect(() => {
    if (!isMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    }
    function handlePointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <a
        href="#main"
        className="type-link-base fixed top-2 left-4 z-50 -translate-y-20 rounded-lg bg-primary-400 px-6 py-3 text-text-on-brand focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        ref={headerRef}
        data-intro-nav
        className="fixed inset-x-4 top-4 z-40 mx-auto max-w-[1280px] lg:inset-x-10 lg:top-8"
      >
        <nav aria-label="Main">
          <div
            className={cn(
              "flex h-16 items-center justify-between rounded-xl border pr-2 pl-5 transition-colors duration-250 ease-out lg:pl-9 xl:grid xl:grid-cols-[1fr_auto_1fr]",
              isSolid
                ? "border-border-strong bg-surface-1"
                : "border-transparent bg-transparent",
            )}
          >
            <Link
              href="/"
              aria-label="Colony home"
              onClick={closeMenu}
              className="justify-self-start rounded-sm"
            >
              <Logo />
            </Link>

            <ul className="hidden items-center gap-2 lg:flex">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="type-link-base block rounded-sm px-3 py-2 text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="hidden items-center justify-self-end whitespace-nowrap lg:flex">
              <ButtonLink href="/signin" variant="text">
                Sign in
              </ButtonLink>
              <ButtonLink href="/signup">
                Start a workspace
                <ArrowRightIcon />
              </ButtonLink>
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="site-menu"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex size-12 cursor-pointer items-center justify-center rounded-lg text-text-primary lg:hidden"
            >
              {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>

          {/* Phone and tablet menu. "inert" keeps it out of reach while closed. */}
          <div
            id="site-menu"
            inert={!isMenuOpen}
            className={cn(
              "absolute inset-x-0 top-[72px] max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-xl border border-surface-3 bg-surface-1 p-4 transition-[opacity,translate] duration-250 ease-out motion-reduce:transition-none lg:hidden",
              isMenuOpen
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-2 opacity-0",
            )}
          >
            <ul className="flex flex-col">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={closeMenu}
                    className="type-lg block rounded-sm px-3 py-3 text-text-primary"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-3 border-t border-surface-3 pt-4">
              <ButtonLink href="/signin" variant="outline" onClick={closeMenu}>
                Sign in
              </ButtonLink>
              <ButtonLink href="/signup" onClick={closeMenu}>
                Start a workspace
                <ArrowRightIcon />
              </ButtonLink>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
