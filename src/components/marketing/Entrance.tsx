"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** The motions are in src/styles/entrances.css, one for each kind of heading. */
export type EntranceName =
  | "words"
  | "rise"
  | "fill"
  | "type"
  | "travel"
  | "gather"
  | "grow"
  | "unfold"
  | "letters";

interface EntranceProps {
  name: EntranceName;
  className?: string;
  children: ReactNode;
}

/**
 * Starts the entrance of the heading inside, once, when it scrolls into view.
 * Give the text under the heading data-entrance-text, and it follows.
 */
export function Entrance({ name, className, children }: EntranceProps) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!box.dataset.state) {
          /* The first report comes right away. What somebody can already see,
             or has passed, stays as it is. */
          if (entry.boundingClientRect.top < window.innerHeight) {
            observer.disconnect();
          } else box.dataset.state = "waiting";
          return;
        }
        if (!entry.isIntersecting) return;
        box.dataset.state = "shown";
        observer.disconnect();
      },
      /* A fifth of the way up the screen. */
      { rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(box);

    return () => {
      observer.disconnect();
      delete box.dataset.state;
    };
  }, []);

  return (
    <div ref={boxRef} data-entrance={name} className={className}>
      {children}
    </div>
  );
}

interface PiecesProps {
  children: string;
  /** How many pieces came before, so the order carries on. */
  start?: number;
}

const place = (index: number, count = 1) =>
  ({
    "--index": index,
    "--from-centre": index - (count - 1) / 2,
  }) as CSSProperties;

const countWords = (text: string) => text.split(" ").length;
const countLetters = (text: string) => text.replaceAll(" ", "").length;

/** Each word is its own box, so they can come in one by one. */
export function Words({
  children,
  start = 0,
  count,
}: PiecesProps & { count?: number }) {
  return children.split(" ").map((word, index) => (
    <span key={index}>
      <span
        data-word
        className="inline-block"
        style={place(start + index, count)}
      >
        <span className="inline-block">{word}</span>
      </span>{" "}
    </span>
  ));
}

/** Each letter by itself. Lines still only break between words. */
function Letters({ children, start = 0, isEnd }: PiecesProps & { isEnd?: boolean }) {
  const words = children.split(" ");
  const total = countLetters(children);
  return words.map((word, wordIndex) => {
    const before = countLetters(words.slice(0, wordIndex).join(""));
    return (
      <span key={wordIndex}>
        <span className="whitespace-nowrap">
          {[...word].map((letter, index) => (
            <span
              key={index}
              data-letter={
                isEnd && before + index === total - 1 ? "last" : ""
              }
              style={place(start + before + index)}
            >
              {letter}
            </span>
          ))}
        </span>{" "}
      </span>
    );
  });
}

interface EntranceHeadingProps {
  name: EntranceName;
  className?: string;
  /** The start of the heading, in the regular weight. */
  children: string;
  /** The end of the heading, in bold. */
  strong: string;
}

/** A section heading, cut into the pieces its entrance needs. */
export function EntranceHeading({
  name,
  className,
  children,
  strong,
}: EntranceHeadingProps) {
  const bold = "font-bold md:tracking-[-0.02em]";

  if (name === "type" || name === "letters") {
    return (
      <h2 className={className}>
        {/* Screen readers get whole words. */}
        <span className="sr-only">{`${children} ${strong}`}</span>
        <span aria-hidden>
          <Letters>{children}</Letters>
          <span className={bold}>
            <Letters start={countLetters(children)} isEnd>
              {strong}
            </Letters>
          </span>
        </span>
      </h2>
    );
  }

  const start = countWords(children);
  const count = start + countWords(strong);
  return (
    <h2 className={className}>
      <Words count={count}>{children}</Words>
      <span className={bold}>
        <Words start={start} count={count}>
          {strong}
        </Words>
      </span>
    </h2>
  );
}
