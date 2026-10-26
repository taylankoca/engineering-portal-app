import { ProjectsClient } from "./projects-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import {
  isAuthExpiredError,
  logoutAndRedirect,
} from "@/lib/server-errors";
import type { Project, User } from "@/types";

export default async function ProjectsPage() {
  const token = await getAuthToken();
  let projects: Project[] = [];
  let users: User[] = [];
  let loadError: string | null = null;

  try {
    [projects, users] = await Promise.all([
      dataService.getProjectsOrThrow(token),
      dataService.getUsers(token),
    ]);
  } catch (error) {
    if (isAuthExpiredError(error)) logoutAndRedirect();
    loadError =
      error instanceof Error ? error.message : "PROJECTS_LOAD_FAILED";
  }

  return <ProjectsClient projects={projects} users={users} loadError={loadError} />;
}
