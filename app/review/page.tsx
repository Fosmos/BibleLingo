import { ReviewSession } from "@/components/lingo/ReviewSession";

// /review reviews every due passage; /review?id=… reviews one passage, due or not.
export default async function ReviewPage({ searchParams }: PageProps<"/review">) {
  const { id } = await searchParams;
  return <ReviewSession passageId={typeof id === "string" ? id : undefined} />;
}
