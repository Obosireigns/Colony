"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: no-preference)";

let isCapable: boolean | undefined;

/** Checks once whether this device has the graphics and power for 3D. */
function checkDevice() {
  if (isCapable === undefined) {
    const { hardwareConcurrency, deviceMemory, connection } =
      navigator as Navigator & {
        deviceMemory?: number;
        connection?: { saveData?: boolean };
      };
    const context = document.createElement("canvas").getContext("webgl2");
    isCapable =
      context !== null &&
      !connection?.saveData &&
      (hardwareConcurrency ?? 4) >= 4 &&
      (deviceMemory ?? 4) >= 4;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return isCapable;
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * False on slower devices, and when reduced motion or data saving is on. The
 * check takes a moment, so it waits until isNeeded.
 */
export function useCanShow3D(isNeeded: boolean) {
  return useSyncExternalStore(
    subscribe,
    () => isNeeded && window.matchMedia(QUERY).matches && checkDevice(),
    () => false,
  );
}
