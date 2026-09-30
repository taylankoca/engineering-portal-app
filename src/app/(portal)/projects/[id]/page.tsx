import { notFound } from "next/navigation";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { ProjectDetailClient } from "./project-detail-client";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = await getAuthToken();
  const viewer = await getSessionUser();
  const projectId = Number(id);
  const [{ project, communications, tasks, tasklists }, workPlan, projectFiles, allProjects, projectUsers, allUsers, allSubcontractors] =
    await Promise.all([
      dataService.getProject(projectId, token),
      dataService.getWorkPlan(projectId, token),
      dataService.getProjectFiles(projectId, token),
      dataService.getProjects(token),
      dataService.getUsers(token, projectId),
      dataService.getUsers(token),
      dataService.getSubcontractors(token),
    ]);

  if (!project) notFound();

  return (
    <ProjectDetailClient
      project={project}
      communications={communications}
      tasks={tasks}
      tasklists={tasklists}
      workPlan={workPlan}
      projectFiles={projectFiles}
      projectUsers={projectUsers}
      allProjects={allProjects}
      allUsers={allUsers}
      allSubcontractors={allSubcontractors}
      viewerId={viewer?.id ?? null}
    />
  );
}
