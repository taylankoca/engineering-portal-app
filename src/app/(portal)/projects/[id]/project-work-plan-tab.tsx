"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
import { Badge } from "@/components/ui/badge";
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
import { composeTaskMoment, formatTaskWhen, taskDatePart, taskTimePart } from "@/lib/utils";
import { portalApi } from "@/lib/portal-client";
import type { WorkPlanItem } from "@/types";

export function ProjectWorkPlanTab({
  projectId,
  initialItems,
}: {
  projectId: number;
  initialItems: WorkPlanItem[];
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<WorkPlanItem | null>(null);
  const [phase, setPhase] = useState("");
  const [task, setTask] = useState("");
  const [status, setStatus] = useState("pending");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setPhase("");
    setTask("");
    setStatus("pending");
    setDueDate("");
    setDueTime("");
    setDialogOpen(true);
  };

  const openEdit = (item: WorkPlanItem) => {
    setEditing(item);
    setPhase(item.phase);
    setTask(item.task);
    setStatus(item.status);
    setDueDate(taskDatePart(item.due_date));
    setDueTime(taskTimePart(item.due_date));
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) {
      toast.error("Görev adı zorunludur");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        phase: phase.trim() || "Genel",
        task: task.trim(),
        status,
        due_date: composeTaskMoment(dueDate, dueTime) || undefined,
      };
      if (editing) {
        const result = await portalApi.updateWorkPlanItem(projectId, { ...payload, id: editing.id });
        const saved = result.item as WorkPlanItem;
        setItems((prev) => prev.map((i) => (i.id === editing.id ? saved : i)));
        toast.success("İş planı güncellendi");
      } else {
        const result = await portalApi.createWorkPlanItem(projectId, payload);
        const saved = result.item as WorkPlanItem;
        setItems((prev) => [...prev, saved]);
        toast.success("İş planı satırı eklendi");
      }
      setDialogOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Kaydedilemedi");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: WorkPlanItem) => {
    if (!window.confirm(`"${item.task}" silinsin mi?`)) return;
    try {
      await portalApi.deleteWorkPlanItem(projectId, item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success("Satır silindi");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Silinemedi");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1 h-4 w-4" />
          Satır Ekle
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left">Faz</th>
              <th className="px-4 py-3 text-left">Görev</th>
              <th className="px-4 py-3 text-left">Durum</th>
              <th className="px-4 py-3 text-left">Termin</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="px-4 py-3">{item.phase}</td>
                <td className="px-4 py-3 font-medium">{item.task}</td>
                <td className="px-4 py-3">
                  <Badge
                    variant={
                      item.status === "completed"
                        ? "success"
                        : item.status === "in_progress"
                          ? "warning"
                          : "secondary"
                    }
                  >
                    {item.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatTaskWhen(item.due_date) || "—"}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(item)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDelete(item)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="p-6 text-center text-muted-foreground">İş planı boş.</p>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Satırı Düzenle" : "Yeni İş Planı Satırı"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "phase")}</Label>
              <Input value={phase} onChange={(e) => setPhase(e.target.value)} placeholder="Genel" />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "task")} *</Label>
              <Input value={task} onChange={(e) => setTask(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{t("fields", "status")}</Label>
                <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="pending">Beklemede</option>
                  <option value="in_progress">Devam Ediyor</option>
                  <option value="completed">Tamamlandı</option>
                  <option value="cancelled">İptal</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("fields", "dueDate")} *</Label>
                <Input type="date" value={dueDate} required onChange={(e) => setDueDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>{t("fields", "dueTime")}</Label>
                <Input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
