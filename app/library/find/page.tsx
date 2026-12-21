import { FindScreen } from "@/components/lingo/FindScreen";

// /library/find — search for verses to memorize; ?known=1 adds verses already memorized;
// ?q=Hebrews starts with a search typed in.
export default async function FindPage({
  searchParams,
}: PageProps<"/library/find">) {
  const params = await searchParams;
  return (
    <FindScreen
      known={params.known === "1"}
      initialQuery={typeof params.q === "string" ? params.q : ""}
    />
  );
}
