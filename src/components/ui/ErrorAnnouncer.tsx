"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reads a new field error out loud when focus isn't moving to that field. When
 * focus does move there, the screen reader already reads the message with the
 * field, so this stays quiet and nothing is heard twice.
 */
export function ErrorAnnouncer({
  controlId,
  error = "",
}: {
  controlId: string;
  error?: string;
}) {
  const [message, setMessage] = useState("");
  const lastError = useRef(error);
  const focusedAt = useRef(0);

  useEffect(() => {
    const control = document.getElementById(controlId);
    const noteFocus = () => {
      focusedAt.current = performance.now();
    };
    control?.addEventListener("focus", noteFocus);
    return () => control?.removeEventListener("focus", noteFocus);
  }, [controlId]);

  useEffect(() => {
    if (lastError.current === error) return;
    lastError.current = error;
    const changedAt = performance.now();
    /* A short wait shows whether focus is moving to the field. */
    const speak = setTimeout(() => {
      if (focusedAt.current < changedAt) setMessage(error);
    }, 150);
    /* Emptied again, so it can't be found as a second copy of the message. */
    const clear = setTimeout(() => setMessage(""), 3000);
    return () => {
      clearTimeout(speak);
      clearTimeout(clear);
    };
  }, [error]);

  /* Always on the page: a screen reader only reads out later changes. */
  return (
    <span role="status" className="sr-only">
      {message}
    </span>
  );
}
