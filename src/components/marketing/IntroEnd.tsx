"use client";

import { useEffect } from "react";
import { endIntro, introState, skipIntro, waitForIntro } from "@/lib/intro";

const signs = ["wheel", "touchmove", "keydown", "scroll"] as const;

/** Hurries the entrance along once somebody scrolls, and tidies up after it. */
export function IntroEnd() {
  useEffect(() => {
    if (!introState()) return;

    const listening = new AbortController();
    const { signal } = listening;
    signs.forEach((sign) =>
      window.addEventListener(sign, skipIntro, { passive: true, signal }),
    );
    /* Somebody can be quicker than this code. */
    if (window.scrollY > 0) skipIntro();
    void waitForIntro().then(() => {
      if (signal.aborted) return;
      listening.abort();
      endIntro();
    });

    return () => listening.abort();
  }, []);

  return null;
}
