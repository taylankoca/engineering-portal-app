import { FilesClient } from "./files-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function FilesPage() {
  const token = await getAuthToken();
  const [files, projects] = await Promise.all([
    dataService.getFiles(token),
    dataService.getProjects(token),
  ]);
  return <FilesClient files={files} projects={projects} />;
}
