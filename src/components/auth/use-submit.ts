import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { useAuthStage } from "./AuthStage";

/** Does the work of a form, and then opens the next page. */
export function useSubmit(onLeave?: () => void) {
  const { go } = useAuthStage();
  const [isBusy, setIsBusy] = useState(false);
  const leaveRef = useRef(onLeave);

  useEffect(() => {
    leaveRef.current = onLeave;
  });

  /* The page is kept for the Back button, so leave it ready to use again. */
  useEffect(
    () => () => {
      setIsBusy(false);
      leaveRef.current?.();
    },
    [],
  );

  /** "work" gives back the next page, or null to stay on this one. */
  async function handleSubmit(
    event: SyntheticEvent,
    work: () => string | null | Promise<string | null>,
  ) {
    event.preventDefault();
    if (isBusy) return;
    setIsBusy(true);
    const href = await work();
    if (href) await go(href);
    else setIsBusy(false);
  }

  return { isBusy, handleSubmit };
}
