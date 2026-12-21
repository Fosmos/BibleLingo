"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { VerseRef } from "@/types";
import { addRangeToLibrary } from "@/lib/addRange";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

interface AddRangeButtonProps {
  book: string;
  start: VerseRef;
  end: VerseRef;
  label?: string;
  tone?: "green" | "blue" | "white";
}

// Adds a range to My verses, then opens it.
export function AddRangeButton({ book, start, end, label = "Add to my verses", tone = "green" }: AddRangeButtonProps) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "adding" | "error">("idle");
  const add = async () => {
    setState("adding");
    try {
      const id = await addRangeToLibrary(book, start, end);
      router.push(`/passage/${id}`);
    } catch {
      setState("error");
    }
  };
  return (
    <ChunkyButton tone={tone} onClick={add} disabled={state === "adding"}>
      {state === "adding" ? "Adding…" : state === "error" ? "Couldn't load it · try again" : label}
    </ChunkyButton>
  );
}
