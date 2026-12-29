import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { useAuthStage } from "./AuthStage";

/** Any input continues: pressing the button only opens the next page. */
export function useSubmit(href: string, onLeave?: () => void) {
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

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    if (isBusy) return;
    setIsBusy(true);
    void go(href);
  }

  return { isBusy, handleSubmit };
}
