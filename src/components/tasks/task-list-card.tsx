"use client";

import { useI18n } from "@/i18n/context";

import { useState } from "react";
import { Ban, ChevronDown, ChevronUp, MessageSquare, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { TaskNoteDialog } from "@/components/tasks/task-note-dialog";
import { TaskScheduleFields } from "@/components/tasks/task-schedule-fields";
import { mapApiTask, type ApiTaskRaw } from "@/lib/api-mappers";
import { portalApi } from "@/lib/portal-client";
import { composeTaskMoment, formatTaskWhen, taskDatePart, taskTimePart } from "@/lib/utils";
import type { Task, Tasklist, User } from "@/types";

function userDisplayName(user: User | null | undefined) {
  if (!user) return "";
  return `${user.first_name || ""} ${user.last_name || ""}`.trim();
}

function taskAssigneeId(task: Task) {
  return task.assignee_ids?.[0] || task.user?.id || "";
}

function taskDateLabel(
  task: Task,
  labels: { start: string; end: string; none: string }
) {
  const start = formatTaskWhen(task.start_at);
  const end = formatTaskWhen(task.deadline_at);
  return `${labels.start}: ${start || labels.none} · ${labels.end}: ${end || labels.none}`;
}

function taskRights(task: Task, viewerId: number | null | undefined, listCanManage?: boolean) {
  const assigneeId = Number(taskAssigneeId(task) || 0);
  const isAssignee =
    viewerId != null && Number.isFinite(assigneeId) && assigneeId === Number(viewerId);
  const manage = Boolean(listCanManage) || task.can_manage === true;
  const transition = manage || task.can_transition === true || isAssignee;
  return { manage, transition };
}

export function TaskListCard({
  list,
  users,
  managerIds,
  viewerId,
  canManage,
  onAddTask,
  onToggle,
  onDelete,
  onOpenTask,
  onTaskUpdated,
}: {
  list: Pick<Tasklist, "id" | "name" | "tasks">;
  users: User[];
  managerIds?: number[];
  viewerId?: number | null;
  canManage?: boolean;
  onAddTask?: () => void;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
  onOpenTask: (task: Task) => void;
  onTaskUpdated?: (task: Task) => void;
}) {
  const { t } = useI18n();
  const dateLabels = {
    start: t("dashboard", "startLabel"),
    end: t("dashboard", "endPrefix"),
    none: t("common", "none"),
  };
  const [open, setOpen] = useState(true);
  const [noteTask, setNoteTask] = useState<Task | null>(null);
  const [noteAction, setNoteAction] = useState<"cancel" | "reopen" | null>(null);
  const [savingNote, setSavingNote] = useState(false);

  const [savingAssigneeId, setSavingAssigneeId] = useState<number | null>(null);
  const [scheduleTask, setScheduleTask] = useState<Task | null>(null);
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [savingSchedule, setSavingSchedule] = useState(false);

  const completed = list.tasks.filter((task) => task.status === "completed").length;
  const progress = list.tasks.length ? (completed / list.tasks.length) * 100 : 0;

  const assigneeChoices = (task: Task) => {
    const currentId = Number(taskAssigneeId(task) || 0);
    const listUsers = [...users];
    if (currentId && !listUsers.some((user) => user.id === currentId) && task.user) {
      listUsers.unshift(task.user);
    }
    return listUsers;
  };

  const changeAssignee = async (task: Task, nextId: string) => {
    setSavingAssigneeId(task.id);
    try {
      const result = await portalApi.updateTask(task.id, {
        user_id: nextId ? Number(nextId) : null,
      });
      const selected = assigneeChoices(task).find((user) => String(user.id) === nextId) || null;
      const updated = mapApiTask(result.task as ApiTaskRaw, task.project_id || 0, task.group_name);
      onTaskUpdated?.({
        ...updated,
        user: updated.user || selected,
        assignee_ids: nextId ? [Number(nextId)] : [],
      });
      toast.success(t("tasks", "assigneeUpdated"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("tasks", "assigneeUpdateFailed"));
    } finally {
      setSavingAssigneeId(null);
    }
  };

  const openSchedule = (task: Task) => {
    setScheduleTask(task);
    setStartDate(taskDatePart(task.start_at));
    setStartTime(taskTimePart(task.start_at));
    setEndDate(taskDatePart(task.deadline_at));
    setEndTime(taskTimePart(task.deadline_at));
  };

  const saveSchedule = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!scheduleTask || !endDate) return;
    setSavingSchedule(true);
    try {
      const result = await portalApi.updateTask(scheduleTask.id, {
        start_at: composeTaskMoment(startDate, startTime),
        deadline_at: composeTaskMoment(endDate, endTime),
      });
      const updated = mapApiTask(
        result.task as ApiTaskRaw,
        scheduleTask.project_id || 0,
        scheduleTask.group_name
      );
      onTaskUpdated?.(updated);
      setScheduleTask(null);
      toast.success(t("tasks", "datesUpdated"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("tasks", "datesUpdateFailed"));
    } finally {
      setSavingSchedule(false);
    }
  };

  const submitNote = async (note: string) => {
    if (!noteTask || !noteAction) return;
    setSavingNote(true);
    try {
      const result = await portalApi.transitionTask(noteTask.id, noteAction, note);
      const updated = mapApiTask(
        result.task as ApiTaskRaw,
        noteTask.project_id || 0,
        noteTask.group_name
      );
      onTaskUpdated?.(updated);
      toast.success(noteAction === "cancel" ? t("tasks", "cancelledToast") : t("tasks", "reopenedToast"));
      setNoteTask(null);
      setNoteAction(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("tasks", "cancelUpdateFailed"));
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/50 p-4">
        <div>
          <h3 className="font-bold">{list.name}</h3>
          <p className="text-xs text-muted-foreground">
            {completed} {t("tasks", "of")} {list.tasks.length} {t("tasks", "completed")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {list.tasks.length > 0 && (
            <div className="w-28">
              <Progress value={progress} className="[&>div]:bg-green-500" />
            </div>
          )}
          {onAddTask && canManage && (
            <Button size="sm" variant="outline" onClick={onAddTask}>
              <Plus className="mr-1 h-4 w-4" />
              {t("tasks", "taskShort")}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-expanded={open}
            title={open ? t("tasks", "closeList") : t("tasks", "openList")}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      {open && <div className="divide-y">
        {list.tasks.length === 0 && (
          <p className="px-4 py-3 text-sm text-muted-foreground">{t("tasks", "emptyList")}</p>
        )}
        {list.tasks.map((task) => {
          const rights = taskRights(task, viewerId, canManage);
          const dates = taskDateLabel(task, dateLabels);
          return (
          <div
            key={task.id}
            className={`flex items-center gap-3 p-4 transition-colors hover:bg-muted/20 ${
              task.status === "completed" || task.status === "cancelled" ? "bg-muted/30 opacity-75" : ""
            }`}
          >
            <Checkbox
              checked={task.status === "completed"}
              disabled={!rights.transition || task.status === "cancelled"}
              onCheckedChange={() => onToggle(task)}
            />
            <div className="min-w-0 flex-1">
              <button
                type="button"
                className="text-left font-medium hover:text-primary"
                onClick={() => onOpenTask(task)}
              >
                <span
                  className={`block ${
                    task.status === "completed" || task.status === "cancelled" ? "line-through" : ""
                  }`}
                >
                  {task.title}
                </span>
              </button>
              <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                {dates}
                {rights.manage && (
                  <button
                    type="button"
                    className="ml-2 text-primary hover:underline"
                    onClick={() => openSchedule(task)}
                  >
                    {t("common", "edit")}
                  </button>
                )}
              </p>
            </div>
            {task.status === "cancelled" && (
              <Badge variant="destructive">{t("tasks", "statusCancelled")}</Badge>
            )}
            <div
              className="w-52 shrink-0"
              onClick={(event) => event.stopPropagation()}
            >
              {rights.manage ? (
                <Select
                  className="h-8 text-xs"
                  value={String(taskAssigneeId(task) || "")}
                  disabled={savingAssigneeId === task.id}
                  title={t("tasks", "assigneeLabel")}
                  aria-label={t("tasks", "assigneeLabel")}
                  onChange={(event) => changeAssignee(task, event.target.value)}
                >
                  <option value="">{t("tasks", "unassigned")}</option>
                  {assigneeChoices(task).map((user) => (
                    <option key={user.id} value={user.id}>
                      {userDisplayName(user) || `${t("common", "userFallback")} #${user.id}`}
                      {managerIds?.some((id) => Number(id) === Number(user.id))
                        ? ` ${t("tasks", "managerSuffix")}`
                        : ""}
                    </option>
                  ))}
                </Select>
              ) : (
                <p className="truncate text-xs text-muted-foreground">
                  {userDisplayName(task.user) || t("tasks", "unassigned")}
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1 px-2 text-muted-foreground"
              onClick={() => onOpenTask(task)}
            >
              <MessageSquare className="h-4 w-4" />
              <span className="text-xs tabular-nums">{task.comments_count || 0}</span>
            </Button>
            {rights.transition &&
              (task.status === "cancelled" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                  title={t("tasks", "reopenTask")}
                  onClick={() => {
                    setNoteTask(task);
                    setNoteAction("reopen");
                  }}
                >
                  <RotateCcw className="mr-1 h-4 w-4" />
                  {t("tasks", "reopenTask")}
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-destructive"
                  title={t("tasks", "cancelTask")}
                  onClick={() => {
                    setNoteTask(task);
                    setNoteAction("cancel");
                  }}
                >
                  <Ban className="mr-1 h-4 w-4" />
                  {t("tasks", "cancelTask")}
                </Button>
              ))}
            {rights.manage && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={() => onDelete(task)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
          );
        })}
      </div>}
      <Dialog open={Boolean(scheduleTask)} onOpenChange={(next) => !next && setScheduleTask(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("tasks", "scheduleTitle")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveSchedule} className="space-y-4">
            <p className="text-sm text-muted-foreground">{scheduleTask?.title}</p>
            <TaskScheduleFields
              startDate={startDate}
              startTime={startTime}
              endDate={endDate}
              endTime={endTime}
              onStartDate={(value) => {
                setStartDate(value);
                if (!value) setStartTime("");
              }}
              onStartTime={setStartTime}
              onEndDate={setEndDate}
              onEndTime={setEndTime}
            />
            <p className="text-xs text-muted-foreground">{t("tasks", "timeOptionalHint")}</p>
            <DialogFooter>
              <Button type="submit" disabled={savingSchedule}>
                {savingSchedule ? t("common", "saving") : t("common", "save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <TaskNoteDialog
        task={noteTask}
        action={noteAction}
        saving={savingNote}
        onClose={() => {
          setNoteTask(null);
          setNoteAction(null);
        }}
        onSubmit={submitNote}
      />
    </div>
  );
}
