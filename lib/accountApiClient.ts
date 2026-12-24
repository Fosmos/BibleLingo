import type { UserProgress } from "@/types";

export class AccountApiError extends Error {}

export interface PublicAccount {
  id: string;
  username: string;
  createdAt: string;
}

async function parseOrThrow(response: Response): Promise<unknown> {
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AccountApiError(json?.error ?? "Something went wrong talking to the server.");
  }
  return json;
}

export async function signUpRequest(username: string, password: string, seedProgress?: UserProgress): Promise<PublicAccount> {
  const response = await fetch("/api/account/sign-up", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, seedProgress }),
  });
  return (await parseOrThrow(response)) as PublicAccount;
}

export async function signInRequest(username: string, password: string): Promise<PublicAccount> {
  const response = await fetch("/api/account/sign-in", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return (await parseOrThrow(response)) as PublicAccount;
}

// Null means nothing is saved for this account. A failed load throws, and must never be treated
// as "nothing saved": the app would start empty and its next save would replace the real progress.
export async function fetchServerProgress(userId: string): Promise<UserProgress | null> {
  const response = await fetch(`/api/account/progress?userId=${encodeURIComponent(userId)}`, { cache: "no-store" }).catch(() => {
    throw new AccountApiError("Couldn't reach the server. Check your connection and try again.");
  });
  const json = (await parseOrThrow(response)) as { progress?: UserProgress | null } | null;
  if (!json) throw new AccountApiError("Couldn't load your progress. Try again in a moment.");
  return json.progress ?? null;
}
