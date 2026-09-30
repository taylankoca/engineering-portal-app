import { CorrespondenceClient } from "./correspondence-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function CorrespondencePage() {
  const token = await getAuthToken();
  const [communications, projects] = await Promise.all([
    dataService.getCommunications(token),
    dataService.getProjects(token),
  ]);
  return <CorrespondenceClient communications={communications} projects={projects} />;
}
