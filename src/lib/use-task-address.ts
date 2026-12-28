import { useCallback, useEffect, useState } from "react";

/* Marks the entries in the browser's history that opening a task added. */
const MARK = "colonyTaskWindow";

/** Takes the open window out of the address. Back still leaves the page. */
function removeFromAddress(name: string) {
  const search = new URLSearchParams(window.location.search);
  search.delete(name);
  window.history.replaceState(
    null,
    "",
    search.size > 0 ? `?${search}` : window.location.pathname,
  );
}

/**
 * Which task is open, kept in the address as ?task=id. A refresh or a shared
 * link opens the same task, and Back closes it. The ids are undefined until the
 * project is known. An id that isn't one of them is taken out of the address.
 * Other things that open in a window can use it with a name of their own.
 */
export function useTaskAddress(
  params: Pick<URLSearchParams, "get">,
  knownIds: string[] | undefined,
  name = "task",
) {
  const inAddress = params.get(name);
  /* The address reaches this hook a moment after a click, so the window follows
     this state. "seen" is the address it last looked at. While the address is
     behind, older addresses that still arrive are left alone. */
  const [state, setState] = useState({
    id: inAddress,
    seen: inAddress,
    isAhead: false,
  });
  if (inAddress !== state.seen) {
    const isAhead = state.isAhead && inAddress !== state.id;
    setState({ id: isAhead ? state.id : inAddress, seen: inAddress, isAhead });
  }
  const { id } = state;

  const isUnknown = id !== null && knownIds !== undefined && !knownIds.includes(id);
  useEffect(() => {
    if (isUnknown) removeFromAddress(name);
  }, [isUnknown, name]);

  const openTask = useCallback(
    (taskId: string) => {
      setState((current) => ({ ...current, id: taskId, isAhead: true }));
      const search = new URLSearchParams(window.location.search);
      search.set(name, taskId);
      window.history.pushState({ [MARK]: true }, "", `?${search}`);
    },
    [name],
  );

  function closeTask() {
    const search = new URLSearchParams(window.location.search);
    /* The dialog reports every close, also one that began here, and one that
       comes from leaving the page. Neither may change the address. */
    if (id === null || !search.has(name)) return;
    setState((current) => ({ ...current, id: null, isAhead: true }));
    if (window.history.state?.[MARK]) return window.history.back();
    /* It was open from the start, so there is nothing to go back to. */
    removeFromAddress(name);
  }

  return [id, openTask, closeTask] as const;
}
