import type { UserProgress } from "@/types";

const UNSYNCED_PREFIX = "verses:unsynced:";
const RETRY_MS = 5000;

interface Save {
  userId: string;
  progress: UserProgress;
}

export type SyncStatus = "saved" | "saving" | "failing";

let waiting: Save | null = null;
let sending = false;
let status: SyncStatus = "saved";
let changes = 0;
const listeners = new Set<() => void>();

function setStatus(next: SyncStatus): void {
  if (next === status) return;
  status = next;
  listeners.forEach((listener) => listener());
}

export const syncStatus = (): SyncStatus => status;

export function onSyncStatus(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Goes up with every change made here, to tell whether one happened during a load.
export const changeCount = (): number => changes;

// Whether this device holds changes to the account that the server hasn't confirmed saving.
export function hasUnsyncedProgress(userId: string): boolean {
  return window.localStorage.getItem(UNSYNCED_PREFIX + userId) !== null;
}

async function send({ userId, progress }: Save): Promise<boolean> {
  try {
    const response = await fetch("/api/account/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, progress }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function flush(): Promise<void> {
  if (sending) return;
  sending = true;
  while (waiting) {
    const save: Save = waiting;
    waiting = null;
    const saved = await send(save);
    if (saved) {
      // A newer change may have arrived meanwhile; it's still unsaved.
      if ((waiting as Save | null)?.userId !== save.userId) window.localStorage.removeItem(UNSYNCED_PREFIX + save.userId);
    } else {
      setStatus("failing");
      waiting = waiting ?? save;
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
    }
  }
  sending = false;
  setStatus("saved");
}

// Saves progress to the server, one save at a time so an older one can't land last, retrying
// until it's confirmed. The account stays marked unsynced until then: if the page closes first,
// the next sign-in here keeps this device's copy instead of the server's older one.
export function syncProgressToServer(userId: string, progress: UserProgress): void {
  changes++;
  if (status === "saved") setStatus("saving");
  try {
    window.localStorage.setItem(UNSYNCED_PREFIX + userId, "1");
  } catch {
    // Storage full: the save below still goes to the server.
  }
  waiting = { userId, progress };
  void flush();
}
