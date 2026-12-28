/** For each scroller, stops the release that is still on its way. */
const stopRelease = new WeakMap<HTMLElement, () => void>();

/**
 * Stops a sideways scroller from snapping, so it can follow a drag. Call the
 * result to turn snapping on again: it waits until the card has settled, then
 * glides to where snapping would jump to.
 */
export function holdSnap(scroller: HTMLElement) {
  /* The card before this one can still be settling. Without this, its release
     turns snapping on during this drag, and every step jumps a whole column. */
  stopRelease.get(scroller)?.();
  scroller.style.scrollSnapType = "none";

  return function release(target: Element | null | undefined, delay: number) {
    const done = () => {
      stop();
      scroller.style.scrollSnapType = "";
    };
    const stop = () => {
      clearTimeout(timer);
      scroller.removeEventListener("scrollend", done);
      stopRelease.delete(scroller);
    };
    let timer = setTimeout(() => {
      scroller.style.scrollSnapType = "";
      /* Wide screens don't snap, so they have nothing to line up. */
      if (getComputedStyle(scroller).scrollSnapType === "none" || !target) {
        return stop();
      }

      scroller.style.scrollSnapType = "none";
      /* No "scrollend" comes when it is in the right place already. */
      timer = setTimeout(done, 700);
      scroller.addEventListener("scrollend", done);

      const { left } = scroller.getBoundingClientRect();
      const padding = parseFloat(getComputedStyle(scroller).scrollPaddingLeft);
      scroller.scrollBy({
        left: target.getBoundingClientRect().left - left - (padding || 0),
        behavior: delay > 0 ? "smooth" : "instant",
      });
    }, delay);
    stopRelease.set(scroller, stop);
  };
}
