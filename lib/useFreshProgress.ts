"use client";

import { useEffect } from "react";
import { fetchServerProgress } from "@/lib/accountApiClient";
import { LOCAL_USER_ID } from "@/lib/authConfig";
import { changeCount, hasUnsyncedProgress } from "@/lib/progressSync";
import { getDefaultProgress, saveProgress } from "@/lib/storage";
import { useAuthStore } from "@/store/useAuthStore";
import { useProgressStore } from "@/store/useProgressStore";

// Coming back to an app left open: load what's been saved since (say, on another device), so this
// page's older copy isn't saved over it. Skipped while this device has changes of its own to send.
export function useFreshProgress(): void {
  useEffect(() => {
    const refresh = async () => {
      const userId = useAuthStore.getState().currentUserId;
      if (document.visibilityState !== "visible" || !userId || userId === LOCAL_USER_ID || hasUnsyncedProgress(userId)) return;
      const before = changeCount();
      const latest = await fetchServerProgress(userId).catch(() => null);
      if (!latest || changeCount() !== before || useAuthStore.getState().currentUserId !== userId) return;
      useProgressStore.setState({ ...getDefaultProgress(), ...latest });
      saveProgress(userId, latest);
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);
}
