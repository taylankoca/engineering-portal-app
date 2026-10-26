"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
import { TaskCommentsDialog } from "@/components/tasks/task-comments-dialog";
import { TaskListCard } from "@/components/tasks/task-list-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { TaskScheduleFields } from "@/components/tasks/task-schedule-fields";
import { mapApiTask } from "@/lib/api-mappers";
import { portalApi } from "@/lib/portal-client";
import { localizedTaskGroupName } from "@/lib/task-labels";
import { composeTaskMoment } from "@/lib/utils";
import type { ApiTaskRaw } from "@/lib/api-mappers";
import type { Task, Tasklist, User } from "@/types";

export function ProjectTasksTab({
  projectId,
  initialTasks,
  initialTasklists,
  users,
  managerIds,
  viewerId,
  canManage,
}: {
  projectId: number;
  initialTasks: Task[];
  initialTasklists?: Tasklist[];
  users: User[];
  managerIds?: number[];
  viewerId?: number | null;
  canManage?: boolean;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [lists, setLists] = useState<Tasklist[]>(() =>
    initialTasklists && initialTasklists.length
      ? initialTasklists
      : groupTasks(initialTasks, projectId)
  );
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [addList, setAddList] = useState<Tasklist | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addTitle, setAddTitle] = useState("");
  const [addAssignee, setAddAssignee] = useState("");
  const [addStartDate, setAddStartDate] = useState("");
  const [addStartTime, setAddStartTime] = useState("");
  const [addEndDate, setAddEndDate] = useState("");
  const [addEndTime, setAddEndTime] = useState("");
  const [adding, setAdding] = useState(false);

  const openAdd = (list: Tasklist | null) => {
    setAddList(list);
    setAddTitle("");
    setAddAssignee(viewerId ? String(viewerId) : "");
    setAddStartDate("");
    setAddStartTime("");
    setAddEndDate("");
    setAddEndTime("");
    setAddOpen(true);
  };

  const submitAdd = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!addTitle.trim()) return;
    setAdding(true);
    try {
      const result = await portalApi.createTask({
        project_id: projectId,
        ...(addList?.id
          ? { tasklist_id: addList.id }
          : { group_name: addList?.name || "__default_list__" }),
        name: addTitle.trim(),
        user_id: addAssignee ? Number(addAssignee) : undefined,
        start_at: composeTaskMoment(addStartDate, addStartTime),
        deadline_at: composeTaskMoment(addEndDate, addEndTime),
      });
      const created = mapApiTask(
        result.task as ApiTaskRaw,
        projectId,
        addList?.name || "__default_list__"
      );
      setLists((prev) => {
        const targetName = created.group_name || addList?.name || "__default_list__";
        const targetId = created.tasklist_id || addList?.id || 0;
        const existing = prev.find(
          (list) => (targetId && list.id === targetId) || list.name === targetName
        );
        if (!existing) {
          return [
            ...prev,
            {
              id: targetId,
              project_id: projectId,
              name: targetName,
              tasks: [created],
            },
          ];
        }
        return prev.map((list) =>
          list === existing ? { ...list, id: list.id || targetId, tasks: [...list.tasks, created] } : list
        );
      });
      setAddOpen(false);
      toast.success(t("projects", "taskAdded"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "taskAddFailed"));
    } finally {
      setAdding(false);
    }
  };

  const updateTaskInLists = (taskId: number, updater: (task: Task) => Task) => {
    setLists((prev) =>
      prev.map((list) => ({
        ...list,
        tasks: list.tasks.map((task) => (task.id === taskId ? updater(task) : task)),
      }))
    );
  };

  const toggleTask = async (task: Task) => {
    if (task.status === "cancelled") return;
    const nextStatus = task.status === "completed" ? "open" : "completed";
    const previous = lists;
    updateTaskInLists(task.id, (current) => ({ ...current, status: nextStatus }));
    try {
      const result = await portalApi.updateTask(task.id, { status: nextStatus });
      const updated = mapApiTask(result.task as ApiTaskRaw, projectId, task.group_name);
      updateTaskInLists(task.id, (current) => ({
        ...current,
        status: updated.status,
      }));
    } catch (error) {
      setLists(previous);
      toast.error(error instanceof Error ? error.message : t("common", "updateFailed"));
    }
  };

  const handleDelete = async (task: Task) => {
    if (!window.confirm(`"${task.title}" silinsin mi?`)) return;
    try {
      await portalApi.deleteTask(task.id);
      setLists((prev) =>
        prev.map((list) => ({
          ...list,
          tasks: list.tasks.filter((item) => item.id !== task.id),
        }))
      );
      toast.success(t("tasks", "deleted"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {lists.map((list) => (
          <TaskListCard
            key={`${list.id}-${list.name}`}
            list={{ ...list, name: localizedTaskGroupName(list.name, t) }}
            users={users}
            managerIds={managerIds}
            viewerId={viewerId}
            canManage={canManage}
            onAddTask={() => openAdd(list)}
            onToggle={toggleTask}
            onDelete={handleDelete}
            onOpenTask={setDetailTask}
            onTaskUpdated={(updated) =>
              updateTaskInLists(updated.id, () => ({
                ...updated,
                project: updated.project || lists.flatMap((list) => list.tasks).find((task) => task.id === updated.id)?.project,
              }))
            }
          />
        ))}
        {lists.length === 0 && (
          <div className="space-y-3">
            <p className="text-muted-foreground">{t("tasks", "noLists")}</p>
            {canManage && (
              <Button type="button" onClick={() => openAdd(null)}>
                {t("tasks", "addTask")}
              </Button>
            )}
          </div>
        )}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("tasks", "addTask")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submitAdd} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "task")}</Label>
              <Input value={addTitle} onChange={(event) => setAddTitle(event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "assignee")}</Label>
              <Select value={addAssignee} onChange={(event) => setAddAssignee(event.target.value)}>
                <option value="">{t("tasks", "unassigned")}</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {assigneeName(user, t("common", "userFallback"), t("tasks", "managerSuffix"), managerIds)}
                  </option>
                ))}
              </Select>
            </div>
            <TaskScheduleFields
              startDate={addStartDate}
              startTime={addStartTime}
              endDate={addEndDate}
              endTime={addEndTime}
              onStartDate={(value) => {
                setAddStartDate(value);
                if (!value) setAddStartTime("");
              }}
              onStartTime={setAddStartTime}
              onEndDate={setAddEndDate}
              onEndTime={setAddEndTime}
            />
            <p className="text-xs text-muted-foreground">{t("tasks", "scheduleHint")}</p>
            <DialogFooter>
              <Button type="submit" disabled={adding}>
                {adding ? t("common", "saving") : t("common", "add")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <TaskCommentsDialog
        task={detailTask}
        onClose={() => setDetailTask(null)}
        onCommentAdded={(taskId) =>
          updateTaskInLists(taskId, (task) => ({
            ...task,
            comments_count: (task.comments_count || 0) + 1,
          }))
        }
      />
    </div>
  );
}

function assigneeName(
  user: User,
  userFallback: string,
  managerSuffix: string,
  managerIds?: number[]
) {
  const name = `${user.first_name || ""} ${user.last_name || ""}`.trim() || `${userFallback} #${user.id}`;
  return managerIds?.some((id) => Number(id) === Number(user.id))
    ? `${name} ${managerSuffix}`
    : name;
}

function groupTasks(tasks: Task[], projectId: number): Tasklist[] {
  const map = new Map<string, Tasklist>();
  for (const task of tasks) {
    const name = task.group_name || "__default_list__";
    const key = `${task.tasklist_id ?? "none"}:${name}`;
    if (!map.has(key)) {
      map.set(key, {
        id: task.tasklist_id || 0,
        project_id: projectId,
        name,
        tasks: [],
      });
    }
    map.get(key)!.tasks.push(task);
  }
  return Array.from(map.values());
}
