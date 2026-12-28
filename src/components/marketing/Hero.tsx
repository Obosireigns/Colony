import type { CSSProperties } from "react";

/** Its place in the word, for the entrance in src/styles/intro.css. */
const at = (index: number) => ({ "--index": index }) as CSSProperties;

/** The first screen. The orb behind it belongs to OrbStage. */
export function Hero() {
  return (
    <section
      data-orb-section
      aria-label="Colony"
      className="relative h-svh min-h-[560px] text-center"
    >
      {/* Sized to the screen so the wordmark fills about two-thirds of it, as in design A. */}
      <h1 className="absolute inset-x-0 top-[52%] -translate-y-1/2 font-display text-[min(16.3vw,31svh)] leading-none font-semibold">
        <span className="sr-only">Colony</span>
        {/* One box per letter, so they can leave one after another. The inner
            box is for coming in, so the two never fight over a letter. */}
        <span aria-hidden>
          {[..."COLONY"].map((letter, index) => (
            <span key={index} data-hero-letter className="inline-block">
              <span
                data-intro-letter
                className="inline-block"
                style={at(index)}
              >
                {letter}
              </span>
            </span>
          ))}
        </span>
      </h1>
      <p
        data-hero-copy
        className="type-lg absolute inset-x-0 top-[calc(52%+var(--orb)*0.5+1rem)] text-text-secondary md:top-[calc(52%+var(--orb)*0.34)] md:-translate-y-1/2"
      >
        <span data-intro-copy className="block">
          Project Intelligence.
          <br />
          For real teams.
        </span>
      </p>
      <div
        data-hero-copy
        aria-hidden
        className="type-xs-caps absolute inset-x-0 bottom-4 flex justify-center pb-6 text-text-secondary"
      >
        <span className="relative">
          {[..."Scroll"].map((letter, index) => (
            <span key={index} data-intro-type style={at(index)}>
              {letter}
            </span>
          ))}
          {/* As wide as the word, so the cursor at its start can follow the
              typing. It rests below the middle of the word. */}
          <span
            data-intro-caret
            className="absolute inset-0 translate-x-1/2 translate-y-[calc(100%+0.375rem)]"
          >
            <span
              data-blink
              className="absolute inset-y-0.5 left-0 w-0.5 -translate-x-1/2 bg-primary-400"
            />
          </span>
        </span>
      </div>
    </section>
  );
}
