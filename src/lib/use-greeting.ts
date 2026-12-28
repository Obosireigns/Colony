import { useSyncExternalStore } from "react";

const MINUTE = 60 * 1000;

/* Looks again every minute, and when somebody comes back to the tab. */
function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, MINUTE);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

function readGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

/**
 * The greeting for the visitor's own time of day. Undefined on the server and
 * for the first moment in the browser, because only the browser knows the time.
 */
export function useGreeting() {
  return useSyncExternalStore(subscribe, readGreeting, () => undefined);
}
