import { Suspense } from "react";
import { LoadingText } from "@/components/shared/loading-text";
import { TasksClient } from "./tasks-client";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function TasksPage() {
  const token = await getAuthToken();
  const viewer = await getSessionUser();
  const [tasks, users, projects] = await Promise.all([
    dataService.getTasks(token),
    dataService.getUsers(token),
    dataService.getProjects(token),
  ]);
  return (
    <Suspense fallback={<LoadingText />}>
      <TasksClient
        tasks={tasks}
        users={users}
        projects={projects}
        viewerId={viewer?.id ?? null}
      />
    </Suspense>
  );
}
