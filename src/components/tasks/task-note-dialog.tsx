"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Task } from "@/types";

export function TaskNoteDialog({
  task,
  action,
  onClose,
  onSubmit,
  saving,
}: {
  task: Task | null;
  action: "cancel" | "reopen" | null;
  onClose: () => void;
  onSubmit: (note: string) => void;
  saving?: boolean;
}) {
  const { t } = useI18n();
  const [note, setNote] = useState("");
  const isCancel = action === "cancel";

  useEffect(() => {
    setNote("");
  }, [task?.id, action]);

  return (
    <Dialog
      open={Boolean(task && action)}
      onOpenChange={(open) => {
        if (!open) {
          setNote("");
          onClose();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isCancel ? t("tasks", "cancelTaskTitle") : t("tasks", "reopenTaskTitle")}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            onSubmit(note.trim());
          }}
        >
          <p className="text-sm text-muted-foreground">{task?.title}</p>
          <div className="space-y-2">
            <Label htmlFor="task-action-note">{t("fields", "note")} *</Label>
            <Textarea
              id="task-action-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              required
              rows={4}
              maxLength={isCancel ? 255 : undefined}
              placeholder={isCancel ? t("tasks", "cancelReason") : t("tasks", "reopenReason")}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("common", "discard")}
            </Button>
            <Button type="submit" variant={isCancel ? "destructive" : "default"} disabled={saving || !note.trim()}>
              {saving ? t("common", "saving") : isCancel ? t("tasks", "cancelTask") : t("tasks", "reopenTask")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
