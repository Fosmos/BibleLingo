"use client";

import { use } from "react";
import { useProgressStore } from "@/store/useProgressStore";
import { PassageScreen } from "@/components/lingo/PassageScreen";
import { LoadingScreen } from "@/components/lingo/LoadingScreen";

export default function PassagePage({ params }: PageProps<"/passage/[id]">) {
  const { id } = use(params);
  const passage = useProgressStore((state) => state.library.passages.find((p) => p.id === id));
  if (!passage) return <LoadingScreen message="This passage isn't in your library." />;
  return <PassageScreen passage={passage} />;
}
