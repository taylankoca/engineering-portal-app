import { Suspense } from "react";
import { LoadingText } from "@/components/shared/loading-text";
import { SearchClient } from "./search-client";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  return (
    <Suspense fallback={<LoadingText />}>
      <SearchClient initialQuery={q} />
    </Suspense>
  );
}
