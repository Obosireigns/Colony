type CleanUp = (() => void) | void;

const waiting: (() => void)[] = [];
let isBusy = false;

function runNext() {
  const task = waiting.shift();
  isBusy = task !== undefined;
  if (!task) return;
  /* The next one gets a turn even if this one fails. */
  setTimeout(runNext);
  task();
}

/**
 * Sets things up one at a time, instead of all in one go while the page loads.
 * In between, the browser can draw and react to touch. Returns a clean-up
 * function, for useEffect.
 */
export function inTurn(setUp: () => CleanUp) {
  let isGone = false;
  let cleanUp: CleanUp;
  waiting.push(() => {
    if (!isGone) cleanUp = setUp();
  });
  if (!isBusy) {
    isBusy = true;
    setTimeout(runNext);
  }
  return () => {
    isGone = true;
    cleanUp?.();
  };
}
