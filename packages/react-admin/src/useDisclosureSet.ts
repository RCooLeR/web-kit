// Which of many rows are open, with "expand all" and "collapse all", optionally remembered in the
// browser. It stores a default and the rows that differ from it, so a row added later follows the
// last "all".
import { useState } from "react";

export interface DisclosureSet {
  isOpen: (key: string) => boolean;
  setOpen: (key: string, open: boolean) => void;
  toggle: (key: string) => void;
  openAll: () => void;
  closeAll: () => void;
  /** Whether every one of the keys is open, for disabling "expand all". */
  allOpen: boolean;
  allClosed: boolean;
}

export interface DisclosureOptions {
  /** Whether rows start open; closed when omitted. */
  defaultOpen?: boolean | undefined;
  /** Remembers the state in localStorage under this key. */
  storageKey?: string | undefined;
}

interface Stored {
  all: boolean;
  except: readonly string[];
}

function read(storageKey: string | undefined, fallback: boolean): Stored {
  const initial: Stored = { all: fallback, except: [] };
  if (!storageKey) return initial;
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "null");
    if (typeof stored !== "object" || stored === null) return initial;
    const { all, except } = stored as Record<string, unknown>;
    return typeof all === "boolean" &&
      Array.isArray(except) &&
      except.every((key) => typeof key === "string")
      ? { all, except }
      : initial;
  } catch {
    return initial;
  }
}

function write(storageKey: string | undefined, state: Stored): void {
  if (!storageKey) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // The state still applies to this page when the browser refuses storage.
  }
}

export function useDisclosureSet(
  keys: readonly string[],
  { defaultOpen = false, storageKey }: DisclosureOptions = {},
): DisclosureSet {
  const [held, setHeld] = useState(() => ({ storageKey, state: read(storageKey, defaultOpen) }));
  if (held.storageKey !== storageKey) {
    setHeld({ storageKey, state: read(storageKey, defaultOpen) });
  }
  const update = (change: (previous: Stored) => Stored) =>
    setHeld((previous) => {
      const state = change(previous.state);
      write(previous.storageKey, state);
      return { ...previous, state };
    });
  const { all, except } = held.state;
  const isOpen = (key: string) => all !== except.includes(key);
  const differing = (previous: Stored, key: string, open: boolean): Stored => {
    const others = previous.except.filter((other) => other !== key);
    return { all: previous.all, except: open === previous.all ? others : [...others, key] };
  };
  return {
    isOpen,
    setOpen: (key, open) => update((previous) => differing(previous, key, open)),
    toggle: (key) =>
      update((previous) =>
        differing(previous, key, previous.all === previous.except.includes(key)),
      ),
    openAll: () => update(() => ({ all: true, except: [] })),
    closeAll: () => update(() => ({ all: false, except: [] })),
    allOpen: keys.every(isOpen),
    allClosed: keys.every((key) => !isOpen(key)),
  };
}
