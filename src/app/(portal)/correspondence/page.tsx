import { Suspense } from "react";
import { LoadingText } from "@/components/shared/loading-text";
import { CorrespondenceClient } from "./correspondence-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function CorrespondencePage() {
  const token = await getAuthToken();
  const [communications, projects] = await Promise.all([
    dataService.getCommunications(token),
    dataService.getProjects(token),
  ]);
  return (
    <Suspense fallback={<LoadingText />}>
      <CorrespondenceClient communications={communications} projects={projects} />
    </Suspense>
  );
}
