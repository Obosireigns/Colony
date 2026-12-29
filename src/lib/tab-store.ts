/**
 * One value that the user changed, kept for as long as the browser tab is open,
 * or longer with isKept.
 * It lives outside the components: every page can read it, and it tells them
 * when it changes. sessionStorage keeps it after a refresh.
 */
export function createTabStore<T>(
  key: string,
  {
    read,
    write = (value) => value,
    isKept = () => false,
    scope = () => "",
  }: {
    /** Checks what was stored. It can be old, cut off or changed by hand. */
    read: (stored: unknown) => T | null;
    /** What to store, when that is less than the whole value. */
    write?: (value: T) => unknown;
    /** Also after the tab is closed, and in every tab: localStorage. */
    isKept?: () => boolean;
    /** Added to the key. When it changes, the store holds another value. */
    scope?: () => string;
  },
) {
  const listeners = new Set<() => void>();
  /* Undefined until the browser's storage has been read. */
  let saved: T | null | undefined;
  let savedAs = key;

  /* A function, because reading a blocked storage is an error. */
  const storage = () => (isKept() ? localStorage : sessionStorage);
  const fullKey = () => key + scope();

  return {
    /** Null when the user changed nothing yet. */
    get(): T | null {
      const name = fullKey();
      if (saved !== undefined && savedAs === name) return saved;
      savedAs = name;
      saved = null;
      try {
        saved = read(JSON.parse(storage().getItem(name) ?? "null"));
        if (saved === null) storage().removeItem(name);
      } catch {
        /* Unreadable, so carry on as if nothing was saved. */
      }
      return saved;
    },

    /** Null forgets it. */
    set(value: T | null) {
      const name = fullKey();
      saved = value;
      savedAs = name;
      try {
        if (value === null) storage().removeItem(name);
        else storage().setItem(name, JSON.stringify(write(value)));
      } catch {
        /* Storage can be full or switched off. It lasts until a refresh. */
      }
      listeners.forEach((listener) => listener());
    },

    /** For useSyncExternalStore. */
    subscribe(listener: () => void) {
      /* Another tab changed what both of them show. */
      function handleStorage(event: StorageEvent) {
        if (event.storageArea !== localStorage || event.key !== fullKey()) return;
        saved = undefined;
        listener();
      }
      listeners.add(listener);
      window.addEventListener("storage", handleStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
      };
    },
  };
}
