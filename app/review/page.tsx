import { ReviewSession } from "@/components/lingo/ReviewSession";

// /review reviews every due passage; /review?id=… (or ?ids=a,b) reviews just those, due or not.
export default async function ReviewPage({
  searchParams,
}: PageProps<"/review">) {
  const { id, ids } = await searchParams;
  const list = [id, ids]
    .flatMap((value) => (typeof value === "string" ? value.split(",") : []))
    .filter(Boolean);
  return <ReviewSession passageIds={list.length ? list : undefined} />;
}
