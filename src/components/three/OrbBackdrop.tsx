"use client";

import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import {
  useEffect,
  useState,
  type ComponentProps,
  type RefObject,
} from "react";
import { cn } from "@/lib/cn";
import { waitForIntro } from "@/lib/intro";
import { useCanShow3D } from "@/lib/use-can-show-3d";
import orbStillPhone from "./orb-still-phone.webp";
import orbStill from "./orb-still.webp";

/* The 3D code is large, so it loads by itself after the text is on screen. */
const OrbScene = dynamic(
  () => import("./OrbScene").then((module) => module.OrbScene),
  { ssr: false },
);

/* Phones get a smaller file, as sharp as the 3D scene that replaces it. */
const PHONE = "(max-width: 47.99rem)";

const { props: still } = getImageProps({
  src: orbStill,
  alt: "",
  sizes: "73vw",
  loading: "eager",
  fetchPriority: "high",
});

function OrbStill({ className, ...marks }: ComponentProps<"img">) {
  return (
    <picture>
      <source media={PHONE} srcSet={orbStillPhone.src} />
      <img
        {...still}
        {...marks}
        alt=""
        className={cn("absolute inset-0 size-full", className)}
      />
    </picture>
  );
}

interface OrbBackdropProps {
  /** The sections that slide over the orb. */
  trackRef: RefObject<HTMLElement | null>;
}

/** The orb itself: a still image first, then the 3D scene where it is used. */
export function OrbBackdrop({ trackRef }: OrbBackdropProps) {
  const [isOnScreen, setIsOnScreen] = useState(true);
  const [isIntroOver, setIsIntroOver] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const canShow3D = useCanShow3D(isIntroOver);
  const isSceneShown = canShow3D && isReady;

  /* Loading 3D is heavy work, so it waits until the entrance has played. */
  useEffect(() => {
    let isGone = false;
    void waitForIntro().then(() => {
      if (!isGone) setIsIntroOver(true);
    });
    return () => {
      isGone = true;
    };
  }, []);

  /* Once every orb section has scrolled past, the scene stops drawing. */
  useEffect(() => {
    if (!trackRef.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setIsOnScreen(entry.isIntersecting),
    );
    observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, [trackRef]);

  return (
    <div
      data-intro-orb
      className="absolute top-[52%] left-1/2 size-[calc(var(--orb)*1.3)] -translate-x-1/2 -translate-y-1/2"
    >
      <OrbStill
        data-intro-ball
        className={cn(
          "transition-opacity duration-500 ease-out",
          isSceneShown && "opacity-0",
        )}
      />
      {/* The same file again, only seen during the entrance (intro.css). */}
      <OrbStill data-intro-ring />
      {canShow3D && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-500 ease-out",
            !isReady && "opacity-0",
          )}
        >
          <OrbScene
            isActive={isOnScreen}
            onReady={() => setIsReady(true)}
            trackRef={trackRef}
          />
        </div>
      )}
    </div>
  );
}
