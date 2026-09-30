import { ProjectsClient } from "./projects-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import {
  isAuthExpiredError,
  logoutAndRedirect,
} from "@/lib/server-errors";
import type { Project } from "@/types";

export default async function ProjectsPage() {
  const token = await getAuthToken();
  let projects: Project[] = [];
  let loadError: string | null = null;

  try {
    projects = await dataService.getProjectsOrThrow(token);
  } catch (error) {
    if (isAuthExpiredError(error)) logoutAndRedirect();
    loadError =
      error instanceof Error ? error.message : "Projeler yüklenemedi";
  }

  return <ProjectsClient projects={projects} loadError={loadError} />;
}
