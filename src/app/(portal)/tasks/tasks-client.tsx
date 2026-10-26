"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { TaskCommentsDialog } from "@/components/tasks/task-comments-dialog";
import { TaskListCard } from "@/components/tasks/task-list-card";
import { Select } from "@/components/ui/select";
import { mapApiTask, type ApiTaskRaw } from "@/lib/api-mappers";
import { projectDisplayName } from "@/lib/project-label";
import { portalApi } from "@/lib/portal-client";
import { localizedTaskGroupName } from "@/lib/task-labels";
import { useI18n } from "@/i18n/context";
import type { Project, Task, Tasklist, User } from "@/types";

type ProjectTaskGroup = {
  id: number;
  name: string;
  lists: Tasklist[];
};

export function TasksClient({
  tasks: initialTasks,
  users,
  projects,
  viewerId,
}: {
  tasks: Task[];
  users: User[];
  projects: Project[];
  viewerId?: number | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const [tasks, setTasks] = useState(initialTasks);
  const [projectFilter, setProjectFilter] = useState("");
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const openId = Number(searchParams.get("open") || 0) || null;

  useEffect(() => {
    if (!openId) return;
    const match = tasks.find((task) => task.id === openId);
    if (match) setDetailTask(match);
  }, [openId, tasks]);

  const filteredTasks = useMemo(() => {
    const own = tasks.filter((task) => {
      if (openId && task.id === openId) return true;
      const assignee = task.assignee_ids?.[0] || task.user?.id;
      return viewerId != null && Number(assignee) === Number(viewerId);
    });
    if (!projectFilter) return own;
    return own.filter((task) => String(task.project_id || 0) === projectFilter);
  }, [tasks, projectFilter, viewerId, openId]);

  const grouped = useMemo(
    () => groupByProjectAndList(filteredTasks, t),
    [filteredTasks, t]
  );

  const toggleTask = async (task: Task) => {
    if (task.status === "cancelled") return;
    const nextStatus = task.status === "completed" ? "open" : "completed";
    const previous = tasks;
    setTasks((prev) =>
      prev.map((item) => (item.id === task.id ? { ...item, status: nextStatus } : item))
    );
    try {
      const result = await portalApi.updateTask(task.id, { status: nextStatus });
      const updated = mapApiTask(result.task as ApiTaskRaw, task.project_id || 0, task.group_name);
      setTasks((prev) =>
        prev.map((item) =>
          item.id === task.id ? { ...item, status: updated.status } : item
        )
      );
      toast.success(nextStatus === "completed" ? t("tasks", "completedToast") : t("tasks", "reopenedToast"));
    } catch (error) {
      setTasks(previous);
      toast.error(error instanceof Error ? error.message : t("tasks", "updateFailed"));
    }
  };

  const handleDelete = async (task: Task) => {
    if (!window.confirm(t("tasks", "deleteConfirm", { name: task.title }))) return;
    try {
      await portalApi.deleteTask(task.id);
      setTasks((prev) => prev.filter((item) => item.id !== task.id));
      toast.success(t("tasks", "deleted"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("tasks", "title")} subtitle={t("tasks", "subtitle")} />

      <Select
        className="w-full sm:w-64"
        value={projectFilter}
        onChange={(e) => setProjectFilter(e.target.value)}
      >
        <option value="">{t("common", "allProjects")}</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {projectDisplayName(project)}
          </option>
        ))}
      </Select>

      <div className="space-y-8">
        {grouped.map((project) => (
          <div key={project.id}>
            <h2 className="mb-4 text-xl font-semibold">
              {t("tasks", "project")}:{" "}
              {project.id ? (
                <Link href={`/projects/${project.id}`} className="text-primary hover:underline">
                  {project.name}
                </Link>
              ) : (
                project.name
              )}
            </h2>
            <div className="space-y-4">
              {project.lists.map((list) => (
                <TaskListCard
                  key={`${project.id}-${list.id}-${list.name}`}
                  list={{ ...list, name: localizedTaskGroupName(list.name, t) }}
                  users={users}
                  viewerId={viewerId}
                  onToggle={toggleTask}
                  onDelete={handleDelete}
                  onOpenTask={setDetailTask}
                  onTaskUpdated={(updated) =>
                    setTasks((prev) =>
                      prev.map((item) =>
                        item.id === updated.id
                          ? { ...item, ...updated, project: updated.project || item.project }
                          : item
                      )
                    )
                  }
                />
              ))}
            </div>
          </div>
        ))}
        {grouped.length === 0 && (
          <p className="text-center text-muted-foreground">{t("common", "noResults")}</p>
        )}
      </div>

      <TaskCommentsDialog
        task={detailTask}
        onClose={() => setDetailTask(null)}
        onCommentAdded={(taskId) =>
          setTasks((prev) =>
            prev.map((task) =>
              task.id === taskId
                ? { ...task, comments_count: (task.comments_count || 0) + 1 }
                : task
            )
          )
        }
      />
    </div>
  );
}

function groupByProjectAndList(
  tasks: Task[],
  t: (section: "tasks" | "projects", key: string, vars?: Record<string, string | number>) => string
): ProjectTaskGroup[] {
  const map = new Map<number, ProjectTaskGroup>();
  for (const task of tasks) {
    const projectKey = task.project_id || 0;
    if (!map.has(projectKey)) {
      map.set(projectKey, {
        id: projectKey,
        name:
          projectDisplayName(task.project, "") ||
          (projectKey === 0
            ? t("tasks", "mgmtGroup")
            : t("projects", "fallbackName", { id: projectKey })),
        lists: [],
      });
    }
    const project = map.get(projectKey)!;
    const listName =
      task.group_name || (task.tasklist_id ? "__default_list__" : "__mgmt_group__");
    let list = project.lists.find(
      (item) =>
        (task.tasklist_id && item.id === task.tasklist_id) ||
        (!task.tasklist_id && item.id === 0 && item.name === listName)
    );
    if (!list) {
      list = {
        id: task.tasklist_id || 0,
        project_id: task.project_id,
        name: listName,
        tasks: [],
      };
      project.lists.push(list);
    }
    list.tasks.push(task);
  }
  return Array.from(map.values()).sort((a, b) => {
    const rank = (group: ProjectTaskGroup) =>
      group.id === 0 || group.lists.some((list) => list.tasks.some((task) => task.is_management))
        ? 0
        : 1;
    return rank(a) - rank(b);
  });
}
