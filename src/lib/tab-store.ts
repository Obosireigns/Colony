/**
 * One value that the user changed, kept for as long as the browser tab is open.
 * It lives outside the components: every page can read it, and it tells them
 * when it changes. sessionStorage keeps it after a refresh.
 */
export function createTabStore<T>(
  key: string,
  {
    read,
    write = (value) => value,
  }: {
    /** Checks what was stored. It can be old, cut off or changed by hand. */
    read: (stored: unknown) => T | null;
    /** What to store, when that is less than the whole value. */
    write?: (value: T) => unknown;
  },
) {
  const listeners = new Set<() => void>();
  /* Undefined until sessionStorage has been read. */
  let saved: T | null | undefined;

  return {
    /** Null when the user changed nothing yet. */
    get(): T | null {
      if (saved !== undefined) return saved;
      saved = null;
      try {
        saved = read(JSON.parse(sessionStorage.getItem(key) ?? "null"));
        if (saved === null) sessionStorage.removeItem(key);
      } catch {
        /* Unreadable, so carry on as if nothing was saved. */
      }
      return saved;
    },

    /** Null forgets it. */
    set(value: T | null) {
      saved = value;
      try {
        if (value === null) sessionStorage.removeItem(key);
        else sessionStorage.setItem(key, JSON.stringify(write(value)));
      } catch {
        /* Storage can be full or switched off. It lasts until a refresh. */
      }
      listeners.forEach((listener) => listener());
    },

    /** For useSyncExternalStore. */
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
