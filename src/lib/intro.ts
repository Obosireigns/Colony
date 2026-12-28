/* The entrance of the home page, see src/styles/intro.css. */

const SEEN = "colony-intro-seen";

/**
 * Runs in the page before anything is painted, so nothing jumps. It is text, not
 * a function, because the rest of the code has not loaded at that moment. Not
 * for links to a section, reduced motion, or a second look in the same tab.
 */
export const introScript = `try{if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("${SEEN}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.setItem("${SEEN}","1");document.documentElement.dataset.intro="play"}}catch{}`;

/** "skip" means that it plays on, but much faster. */
export function introState() {
  return document.documentElement.dataset.intro as "play" | "skip" | undefined;
}

const SKIP_SPEED = 7;

function introAnimations() {
  return document
    .getAnimations()
    .filter(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName.startsWith("intro-"),
    );
}

/** Hurries to the end instead of jumping there. */
export function skipIntro() {
  if (introState() !== "play") return;
  document.documentElement.dataset.intro = "skip";
  introAnimations().forEach((animation) =>
    animation.updatePlaybackRate(SKIP_SPEED),
  );
}

/** Settles when every part has arrived. */
export function waitForIntro() {
  return Promise.allSettled(
    introAnimations().map((animation) => animation.finished),
  );
}

export function endIntro() {
  delete document.documentElement.dataset.intro;
}
