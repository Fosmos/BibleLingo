"use client";

import { useSyncExternalStore } from "react";
import { onSyncStatus, syncStatus, type SyncStatus } from "@/lib/progressSync";

const LINES: Record<SyncStatus, { text: string; tone: string }> = {
  saved: {
    text: "Everything is saved to your account.",
    tone: "text-lb-green",
  },
  saving: { text: "Saving…", tone: "text-lb-muted" },
  failing: {
    text: "Not saved to your account yet. Still trying; keep the app open.",
    tone: "text-lb-orange",
  },
};

// Whether the latest changes have reached the account.
export function SyncStatusLine() {
  const status = useSyncExternalStore(onSyncStatus, syncStatus, () => "saved");
  const line = LINES[status as SyncStatus];
  return (
    <p role="status" className={`text-sm font-extrabold ${line.tone}`}>
      {line.text}
    </p>
  );
}
