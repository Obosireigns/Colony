import { useSyncExternalStore } from "react";

const MINUTE = 60 * 1000;

/* Every minute, when somebody comes back to the tab, and on arrival. */
function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, MINUTE / 4);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/** The start of this minute, as a number. It only changes once a minute. */
const readMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;

/** For times like "35 mins ago", which have to keep up. 0 on the server. */
export function useNow() {
  return useSyncExternalStore(subscribe, readMinute, () => 0);
}
