import { useSyncExternalStore } from "react";
import { toDateValue } from "./work-dates";

/* Looks again just after every midnight, and when somebody comes back to the
   tab, because a sleeping computer can miss midnight. */
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;

  function waitForMidnight() {
    const now = new Date();
    const midnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    );
    timer = setTimeout(
      () => {
        onChange();
        waitForMidnight();
      },
      midnight.getTime() - now.getTime() + 100,
    );
  }

  waitForMidnight();
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * Today as "yyyy-mm-dd" in the visitor's own time zone. Undefined on the server
 * and for the first moment in the browser, because only the browser knows it.
 */
export function useToday() {
  return useSyncExternalStore(
    subscribe,
    () => toDateValue(new Date()),
    () => undefined,
  );
}
