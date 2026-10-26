"use client";

import { useI18n } from "@/i18n/context";
import { localizedTaskGroupName } from "@/lib/task-labels";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { portalApi } from "@/lib/portal-client";
import { mapApiTaskComment } from "@/lib/api-mappers";
import { projectDisplayName } from "@/lib/project-label";
import { formatActivityDate } from "@/lib/utils";
import type { Task, TaskComment } from "@/types";

export function TaskCommentsDialog({
  task,
  onClose,
  onCommentAdded,
}: {
  task: Task | null;
  onClose: () => void;
  onCommentAdded?: (taskId: number) => void;
}) {
  const { t } = useI18n();
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!task) {
      setComments([]);
      setCommentText("");
      return;
    }
    let cancelled = false;
    setLoading(true);
    portalApi
      .getTaskComments(task.id)
      .then((result) => {
        if (cancelled) return;
        setComments((result.comments || []).map((row) => mapApiTaskComment(row as Record<string, unknown>)));
      })
      .catch((error) => {
        if (cancelled) return;
        setComments([]);
        toast.error(error instanceof Error ? error.message : t("tasks", "commentsLoadFailed"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [task]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !commentText.trim()) return;
    setPosting(true);
    try {
      const result = await portalApi.createTaskComment(task.id, { body: commentText.trim() });
      const created = mapApiTaskComment((result.comment || {}) as Record<string, unknown>);
      setComments((prev) => [created, ...prev]);
      setCommentText("");
      onCommentAdded?.(task.id);
      toast.success(t("tasks", "commentAdded"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("tasks", "commentFailed"));
    } finally {
      setPosting(false);
    }
  };

  return (
    <Dialog open={Boolean(task)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task?.title || t("tasks", "commentsTitle")}</DialogTitle>
        </DialogHeader>
        {task && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              {projectDisplayName(task.project, "") ? (
                <Badge variant="outline">{projectDisplayName(task.project)}</Badge>
              ) : null}
              <Badge variant="outline">{localizedTaskGroupName(task.group_name, t)}</Badge>
              <Badge variant={task.status === "completed" ? "success" : task.status === "cancelled" ? "destructive" : "secondary"}>
                {task.status === "cancelled" ? t("tasks", "statusCancelled") : task.status === "completed" ? t("tasks", "statusCompleted") : t("tasks", "statusOpen")}
              </Badge>
              {(task.user || (task.assignee_ids && task.assignee_ids[0])) && (
                <Badge variant="outline">
                  {t("tasks", "assigneeLabel")}:{" "}
                  {task.user
                    ? `${task.user.first_name} ${task.user.last_name}`.trim()
                    : t("common", "userFallback")}
                </Badge>
              )}
            </div>
            {task.cancel_note && (
              <p className="rounded-md border border-destructive/30 bg-destructive/5 p-2 text-sm">
                <span className="font-medium">{t("tasks", "cancelNote")}: </span>
                {task.cancel_note}
              </p>
            )}
            {task.reopen_note && (
              <p className="rounded-md border p-2 text-sm">
                <span className="font-medium">{t("tasks", "reopenNote")}: </span>
                {task.reopen_note}
              </p>
            )}
            <form onSubmit={handlePost} className="flex gap-2">
              <Input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={t("tasks", "writeComment")}
                className="flex-1"
              />
              <Button type="submit" disabled={posting || !commentText.trim()}>
                {posting ? "..." : t("common", "add")}
              </Button>
            </form>
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {loading && <p className="text-sm text-muted-foreground">{t("common", "loading")}</p>}
              {!loading && comments.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("tasks", "noComments")}</p>
              )}
              {comments.map((item) => (
                <div key={item.id} className="rounded-md border p-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">
                      {item.user ? `${item.user.first_name} ${item.user.last_name}` : t("common", "userFallback")}
                    </span>
                    {item.created_at && (
                      <span className="text-xs text-muted-foreground">{formatActivityDate(item.created_at)}</span>
                    )}
                  </div>
                  <p className="mt-1">{item.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
