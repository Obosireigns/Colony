"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import orbStill from "@/components/three/orb-still.webp";
import { wasAppOpened } from "@/lib/account-store";
import { cn } from "@/lib/cn";
import { welcomeStore } from "@/lib/welcome-store";

/* The form changes when the ring is side-on, halfway through its flip. */
const FORM_LEAVES = 450;
const PAGE_CHANGES = 650;

/* The same distance as the camera of the 3D scene on the home page. */
const ringTurn = (halfTurns: number) =>
  `perspective(calc(var(--orb) * 2.06)) rotateY(${halfTurns * 180}deg)`;

const canMove = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time));

interface Stage {
  /** Flips the ring, then opens the next page. */
  go: (href: string) => Promise<void>;
  /** Only flips the ring. For links, which open their page themselves. */
  flip: () => void;
  /** False on the first form somebody sees. */
  hasFlipped: () => boolean;
}

const StageContext = createContext<Stage | null>(null);

export function useAuthStage() {
  const stage = useContext(StageContext);
  if (!stage) throw new Error("useAuthStage needs an AuthStage around it");
  return stage;
}

/**
 * The dimmed gold ring with a pane of glass over it. Both stay while the forms
 * change, so the ring can flip behind the glass from one form to the next. It
 * is the still picture of the orb, not the 3D scene, so phones see it flip too.
 */
export function AuthStage({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const ringRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const halfTurns = useRef(0);
  const lastHeight = useRef<number | null>(null);
  const isFlipped = useRef(false);
  const [leaving, setLeaving] = useState<"form" | "all" | null>(null);

  function turnRing() {
    if (!ringRef.current || !canMove()) return;
    halfTurns.current += 1;
    ringRef.current.style.transform = ringTurn(halfTurns.current);
  }

  function flip() {
    isFlipped.current = true;
    lastHeight.current = panelRef.current?.offsetHeight ?? null;
    turnRing();
  }

  async function go(href: string) {
    const isEntering = href.startsWith("/app");
    router.prefetch(href);
    flip();
    if (canMove()) {
      await wait(FORM_LEAVES);
      setLeaving(isEntering ? "all" : "form");
      await wait(PAGE_CHANGES - FORM_LEAVES);
    }
    if (isEntering) {
      welcomeStore.set(pathname === "/signup/workspace" ? "new" : "back");
      if (wasAppOpened()) return window.location.assign(href);
    }
    router.push(href);
  }

  /* One flip as the page opens. */
  useEffect(() => {
    turnRing();
  }, []);

  /* Next.js keeps a page it has left, ready for the Back button. So the form
     is made visible again on the way out. */
  useEffect(() => () => setLeaving(null), [pathname]);

  /* The forms differ in height. The glass grows or shrinks to the new one. */
  useLayoutEffect(() => {
    const from = lastHeight.current;
    const to = panelRef.current?.offsetHeight;
    lastHeight.current = null;
    if (!from || !to || from === to || !canMove()) return;
    glassRef.current?.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [pathname]);

  return (
    <main className="relative isolate flex min-h-svh flex-1 items-center justify-center overflow-clip px-4 py-6">
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 -z-10 size-[calc(var(--orb)*1.3)] -translate-x-1/2 -translate-y-1/2 opacity-70 [--orb:max(100svh,34rem)]"
      >
        {/* One picture, used twice: the ball, and the ring that flips. The
            empty space between them runs from 48% to 64% of the picture. */}
        <div className="absolute inset-0 mask-[radial-gradient(closest-side,black_56%,transparent_56%)]">
          <Image src={orbStill} alt="" fill preload sizes="130vh" />
        </div>
        <div
          ref={ringRef}
          style={{ transform: ringTurn(0) }}
          className="absolute inset-0 mask-[radial-gradient(closest-side,transparent_56%,black_56%)] ease-[cubic-bezier(0.6,0,0.3,1)] motion-safe:transition-transform motion-safe:duration-1300"
        >
          <Image src={orbStill} alt="" fill loading="eager" sizes="130vh" />
        </div>
      </div>
      <div ref={panelRef} className="relative w-full max-w-[35rem]">
        {/* The glass is a layer of its own. Fading the box around it would
            switch the blur off for as long as the fade lasts. */}
        <div
          ref={glassRef}
          aria-hidden
          className={cn(
            "absolute inset-x-0 top-1/2 h-full -translate-y-1/2 rounded-xl border border-border-strong/70 bg-surface-1/40 backdrop-blur-[2px] [@media(prefers-reduced-transparency:reduce)]:bg-surface-1",
            "ease-out motion-safe:transition-opacity motion-safe:duration-500 motion-safe:starting:opacity-0",
            leaving === "all" && "opacity-0",
          )}
        />
        <div
          className={cn(
            "relative ease-out motion-safe:transition-opacity motion-safe:duration-200",
            leaving && "opacity-0",
          )}
        >
          <StageContext value={{ go, flip, hasFlipped: () => isFlipped.current }}>
            {children}
          </StageContext>
        </div>
      </div>
    </main>
  );
}
