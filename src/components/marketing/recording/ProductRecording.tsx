"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import desktopStill from "./desktop.webp";
import phoneStill from "./phone.webp";

const WIDE = "(min-width: 768px)";

/* Written out in full, so the build finds the files. */
const desktopVideo = new URL("./desktop.mp4", import.meta.url).href;
const phoneVideo = new URL("./phone.mp4", import.meta.url).href;

const alt =
  "Colony product video. Big ideas get lost in small messages. Someone opening a coffee shop writes the idea down, Colony AI asks who will design the space, then writes a plan with milestones, tasks and dates. The plan becomes a project board, the team page shows who has too much and who has room, and the dashboard shows what needs doing today.";

/** Reduced motion and data saving start with the picture, not the video. */
function prefersStill() {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    Boolean(connection?.saveData)
  );
}

/**
 * The silent demo video, made with the real app screens. It plays while it is on screen, and
 * nothing is downloaded before that. The button always works, also for people
 * who start with the picture. Phones get a recording made on a phone screen.
 */
export function ProductRecording() {
  const videoRef = useRef<HTMLVideoElement>(null);
  /* What the visitor chose with the button, if anything. */
  const choice = useRef<"play" | "pause" | null>(null);
  const isOnScreen = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  function play() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.src) {
      video.src = matchMedia(WIDE).matches ? desktopVideo : phoneVideo;
    }
    /* A browser can refuse, to save power for example. The picture stays. */
    video.play().catch(() => {});
  }

  function toggle() {
    choice.current = isPlaying ? "pause" : "play";
    if (isPlaying) videoRef.current?.pause();
    /* Out of sight, for example by keyboard: it starts once it is back. */
    else if (isOnScreen.current) play();
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      (entries) => {
        /* A quick swipe can report twice at once. The last one counts. */
        isOnScreen.current = entries[entries.length - 1].isIntersecting;
        if (!isOnScreen.current) video.pause();
        else if (choice.current ? choice.current === "play" : !prefersStill()) {
          play();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const shared = { alt, loading: "lazy", quality: 75 } as const;
  const { props: wide } = getImageProps({
    ...shared,
    src: desktopStill,
    sizes: "89vw",
  });
  const { props: narrow } = getImageProps({
    ...shared,
    src: phoneStill,
    sizes: "(min-width: 26rem) 24rem, 92vw",
  });

  return (
    <div className="relative w-full max-w-[24rem] deck:h-[min(100%,calc((100vw-2rem)*70/39))] deck:max-w-none md:w-(--window) md:max-w-none md:[--window:min(calc(100vw-2rem),calc(200svh-20rem),96rem)] lg:[--window:min(calc(100vw-10rem),calc(200svh-20rem),96rem)]">
      {/* will-change: draw it once, then only move the drawing. */}
      <div
        data-product-window
        className="relative aspect-[39/70] overflow-hidden rounded-lg border-[1.5px] border-border-default bg-background will-change-transform deck:aspect-auto deck:h-full md:aspect-[2/1]"
      >
        <picture>
          <source media={WIDE} srcSet={wide.srcSet} sizes={wide.sizes} />
          <img
            {...narrow}
            alt={alt}
            className="absolute inset-0 size-full object-cover deck:object-top"
          />
        </picture>
        {/* The picture already says what happens, so this one stays silent. */}
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          disablePictureInPicture
          preload="none"
          aria-hidden
          tabIndex={-1}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onPlaying={() => setHasStarted(true)}
          className={cn(
            "absolute inset-0 size-full object-cover deck:object-top transition-opacity duration-500 ease-out",
            !hasStarted && "opacity-0",
          )}
        />
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={isPlaying ? "Pause the recording" : "Play the recording"}
        className="absolute top-full right-0 mt-2.5 deck:top-auto deck:right-3 deck:bottom-3 deck:mt-0 lg:top-auto lg:right-5 lg:bottom-5 lg:mt-0 flex size-11 cursor-pointer items-center justify-center rounded-full border border-border-default bg-surface-1 text-text-secondary transition-[color,border-color,scale] duration-200 ease-out hover:border-border-strong hover:text-text-primary motion-safe:active:scale-[0.96]"
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>
    </div>
  );
}
