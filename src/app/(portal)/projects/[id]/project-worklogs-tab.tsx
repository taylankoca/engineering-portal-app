"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DateInput } from "@/components/ui/date-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  WorklogFilters,
  worklogDay,
  worklogInDateRange,
  type WorklogPersonOption,
} from "@/components/worklogs/worklog-filters";
import { downloadExcel } from "@/lib/excel";
import { portalApi } from "@/lib/portal-client";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { ProjectWorklog } from "@/types";

const WORKDAY_HOURS = 9;

function todayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function workDate(log: ProjectWorklog): string {
  return worklogDay(log.worked_at || log.created_at);
}

function personName(log: ProjectWorklog, userFallback = "User"): string {
  if (!log.user) return userFallback;
  const name = `${log.user.first_name || ""} ${log.user.last_name || ""}`.trim();
  return name || userFallback;
}

function logHours(log: ProjectWorklog): number {
  const type = (log.type || "hours").toLowerCase();
  if (type === "day") return WORKDAY_HOURS;
  if (type === "halfday") return WORKDAY_HOURS / 2;
  const hours = Number(log.hours);
  return Number.isFinite(hours) ? hours : 0;
}

function formatHoursTr(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded).replace(".", ",");
}

type HourSummaryLabels = {
  zero: string;
  fullDay: string;
  halfDay: string;
  dayWithOvertime: (hours: string) => string;
  hoursOnly: (hours: string) => string;
};

function summarizeHours(total: number, labels?: HourSummaryLabels) {
  const regular = Math.min(Math.max(total, 0), WORKDAY_HOURS);
  const overtime = Math.max(0, total - WORKDAY_HOURS);
  let label = labels?.zero || "0";
  if (overtime > 0) {
    label = labels
      ? labels.dayWithOvertime(formatHoursTr(overtime))
      : `1 + ${formatHoursTr(overtime)}`;
  } else if (total >= WORKDAY_HOURS) {
    label = labels?.fullDay || "1";
  } else if (Math.abs(total - WORKDAY_HOURS / 2) < 0.05) {
    label = labels?.halfDay || "½";
  } else if (total > 0) {
    label = labels ? labels.hoursOnly(formatHoursTr(total)) : formatHoursTr(total);
  }
  return { total, regular, overtime, label };
}

type DayGroup = {
  key: string;
  date: string;
  userId: number;
  name: string;
  logs: ProjectWorklog[];
  summary: ReturnType<typeof summarizeHours>;
};

function peopleFromLogs(logs: ProjectWorklog[], userFallback: string): WorklogPersonOption[] {
  const map = new Map<number, string>();
  logs.forEach((log) => {
    const id = Number(log.user_id || log.user?.id || 0);
    if (!id || map.has(id)) return;
    map.set(id, personName(log, userFallback));
  });
  return Array.from(map.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));
}

function groupLogs(logs: ProjectWorklog[], userFallback: string, hourLabels: HourSummaryLabels): DayGroup[] {
  const map = new Map<string, DayGroup>();
  logs.forEach((log) => {
    const date = workDate(log) || "—";
    const userId = log.user_id || log.user?.id || 0;
    const key = `${date}|${userId}`;
    const existing = map.get(key);
    if (existing) {
      existing.logs.push(log);
    } else {
      map.set(key, {
        key,
        date,
        userId,
        name: personName(log, userFallback),
        logs: [log],
        summary: summarizeHours(0, hourLabels),
      });
    }
  });

  return Array.from(map.values())
    .map((group) => ({
      ...group,
      logs: group.logs.slice().sort((a, b) => (b.id || 0) - (a.id || 0)),
      summary: summarizeHours(
        group.logs.reduce((sum, log) => sum + logHours(log), 0),
        hourLabels
      ),
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name, "tr"));
}

function DayHoursBar({ total }: { total: number }) {
  const { regular, overtime } = summarizeHours(total);
  if (total <= 0) {
    return <div className="h-2.5 rounded-full bg-secondary" />;
  }

  if (overtime <= 0) {
    return (
      <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${(regular / WORKDAY_HOURS) * 100}%` }}
        />
      </div>
    );
  }

  return (
    <div className="flex h-2.5 overflow-hidden rounded-full bg-secondary">
      <div className="h-full bg-primary" style={{ width: `${(regular / total) * 100}%` }} />
      <div className="h-full bg-amber-500" style={{ width: `${(overtime / total) * 100}%` }} />
    </div>
  );
}

function entryLabel(
  log: ProjectWorklog,
  labels: { day: string; half: string; hours: string }
): string {
  const type = (log.type || "hours").toLowerCase();
  if (type === "day") return labels.day;
  if (type === "halfday") return labels.half;
  return `${formatHoursTr(logHours(log))} ${labels.hours}`;
}

export function ProjectWorklogsTab({
  projectId,
  initialLogs,
  viewerId,
  canSeeAll,
}: {
  projectId: number;
  initialLogs: ProjectWorklog[];
  viewerId: number | null;
  canSeeAll: boolean;
}) {
  const { t } = useI18n();
  const workdayLabels = {
    day: t("fields", "fullDay"),
    half: t("fields", "halfDay"),
    hours: t("fields", "hours"),
  };
  const typeLabels: Record<string, string> = {
    day: workdayLabels.day,
    halfday: workdayLabels.half,
    hours: workdayLabels.hours,
  };
  const userFallback = t("workLogs", "userFallback");
  const hourLabels: HourSummaryLabels = {
    zero: t("workLogs", "zeroHours"),
    fullDay: t("workLogs", "fullDay"),
    halfDay: t("workLogs", "halfDay"),
    dayWithOvertime: (hours) => t("workLogs", "dayWithOvertime", { hours }),
    hoursOnly: (hours) => t("workLogs", "hoursOnly", { hours }),
  };
  const [logs, setLogs] = useState(initialLogs);
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectWorklog | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectWorklog | null>(null);
  const [type, setType] = useState("hours");
  const [hours, setHours] = useState("");
  const [description, setDescription] = useState("");
  const [workedAt, setWorkedAt] = useState(todayLocalDate);
  const [saving, setSaving] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [personId, setPersonId] = useState("");
  const router = useRouter();

  useEffect(() => {
    setLogs(initialLogs);
  }, [initialLogs]);

  const visibleLogs = useMemo(() => {
    if (canSeeAll) return logs;
    if (viewerId == null) return [];
    return logs.filter((log) => Number(log.user_id || log.user?.id) === Number(viewerId));
  }, [logs, canSeeAll, viewerId]);
  const people = useMemo(
    () => peopleFromLogs(visibleLogs, userFallback),
    [visibleLogs, userFallback]
  );
  const filteredLogs = useMemo(
    () =>
      visibleLogs.filter((log) => {
        const matchesPerson =
          !personId || Number(log.user_id || log.user?.id) === Number(personId);
        return matchesPerson && worklogInDateRange(workDate(log), dateFrom, dateTo);
      }),
    [visibleLogs, personId, dateFrom, dateTo]
  );
  const groups = useMemo(
    () => groupLogs(filteredLogs, userFallback, hourLabels),
    [filteredLogs, userFallback, hourLabels]
  );
  const openGroup = groups.find((group) => group.key === dayKey) || null;

  const openCreate = (date = "") => {
    setEditing(null);
    setType("hours");
    setHours("");
    setDescription("");
    setWorkedAt(date || todayLocalDate());
    setFormOpen(true);
  };

  const openEdit = (log: ProjectWorklog) => {
    setEditing(log);
    setType((log.type || "hours").toLowerCase());
    setHours(log.hours != null ? String(log.hours) : "");
    setDescription(log.description || "");
    setWorkedAt(workDate(log));
    setFormOpen(true);
  };

  const upsertLog = (item: ProjectWorklog) => {
    setLogs((prev) => {
      const without = prev.filter((log) => log.id !== item.id);
      return [item, ...without];
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (type === "hours" && (!hours || Number(hours) <= 0)) {
      toast.error(t("workLogs", "hoursRequired"));
      return;
    }
    setSaving(true);
    try {
      const body = {
        type,
        hours: type === "hours" ? Number(hours) : null,
        description: description.trim() || null,
        worked_at: workedAt || todayLocalDate(),
      };
      if (editing) {
        const result = await portalApi.updateProjectWorklog(projectId, editing.id, body);
        upsertLog((result.worklog as ProjectWorklog) || { ...editing, ...body });
        toast.success(t("workLogs", "updated"));
      } else {
        const result = await portalApi.createProjectWorklog(projectId, body);
        upsertLog(result.worklog as ProjectWorklog);
        toast.success(t("workLogs", "created"));
      }
      setFormOpen(false);
      setEditing(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await portalApi.deleteProjectWorklog(projectId, deleteTarget.id);
      setLogs((prev) => prev.filter((log) => log.id !== deleteTarget.id));
      toast.success(t("workLogs", "deleted"));
      setDeleteTarget(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    } finally {
      setSaving(false);
    }
  };

  const download = () => {
    const rows = filteredLogs
      .slice()
      .sort((a, b) => workDate(b).localeCompare(workDate(a)) || (b.id || 0) - (a.id || 0))
      .map((log) => [
        formatDate(workDate(log)),
        personName(log),
        typeLabels[(log.type || "").toLowerCase()] || log.type || "",
        entryLabel(log, workdayLabels),
        log.description || "",
      ]);
    downloadExcel(`proje-${projectId}-calisma.xls`, [t("fields", "date"), t("fields", "person"), t("workLogs", "type"), t("workLogs", "duration"), t("fields", "description")], rows);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <WorklogFilters
          from={dateFrom}
          to={dateTo}
          personId={personId}
          people={people}
          onFrom={setDateFrom}
          onTo={setDateTo}
          onPerson={setPersonId}
        />
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={download}>
            <Download className="mr-1 h-4 w-4" />
            {t("common", "exportExcel")}
          </Button>
          <Button size="sm" onClick={() => openCreate()}>
            <Plus className="mr-1 h-4 w-4" />
            {t("projects", "addRecord")}
          </Button>
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {visibleLogs.length === 0 ? t("workLogs", "empty") : t("workLogs", "emptyFilter")}
        </p>
      ) : (
        <div className="space-y-3">
          {groups.map((group) => (
            <button
              key={group.key}
              type="button"
              onClick={() => setDayKey(group.key)}
              className="w-full rounded-lg border p-4 text-left transition-colors hover:bg-muted/40"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{group.name}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(group.date)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{group.summary.label}</span>
                  {group.summary.overtime > 0 && (
                    <Badge variant="warning">Fazla mesai</Badge>
                  )}
                </div>
              </div>
              <DayHoursBar total={group.summary.total} />
              <p className="mt-2 text-xs text-muted-foreground">
                {t("workLogs", "entriesClickEdit", { count: group.logs.length })}
              </p>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!openGroup} onOpenChange={(open) => !open && setDayKey(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {openGroup?.name} · {openGroup ? formatDate(openGroup.date) : ""}
            </DialogTitle>
          </DialogHeader>
          {openGroup && (
            <div className="space-y-3">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{openGroup.summary.label}</span>
                  {openGroup.summary.overtime > 0 && (
                    <Badge variant="warning">Fazla mesai {formatHoursTr(openGroup.summary.overtime)} saat</Badge>
                  )}
                </div>
                <DayHoursBar total={openGroup.summary.total} />
              </div>
              <div className="space-y-2">
                {openGroup.logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 rounded-md border p-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{entryLabel(log, workdayLabels)}</p>
                      <p className="text-xs text-muted-foreground">
                        {typeLabels[log.type || ""] || log.type}
                        {log.description ? ` · ${log.description}` : ""}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(log)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => setDeleteTarget(log)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openCreate(openGroup.date === "—" ? "" : openGroup.date)}
              >
                <Plus className="mr-1 h-4 w-4" />
                {t("workLogs", "addToDay")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t("workLogs", "editTitle") : t("workLogs", "addTitle")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "kind")}</Label>
              <Select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="hours">Saat</option>
                <option value="day">{t("fields", "fullDay")}</option>
                <option value="halfday">{t("fields", "halfDay")}</option>
              </Select>
            </div>
            {type === "hours" && (
              <div className="space-y-2">
                <Label>{t("fields", "hours")}</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.5"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {t("workLogs", "dayHint")}
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label>{t("fields", "date")}</Label>
              <DateInput value={workedAt} onChange={(e) => setWorkedAt(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "description")}</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="min-h-[4.5rem]"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                {t("common", "discard")}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? t("common", "saving") : editing ? t("common", "save") : t("common", "add")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("workLogs", "deleteConfirm")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {deleteTarget ? `${entryLabel(deleteTarget, workdayLabels)}` : ""}
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              {t("common", "discard")}
            </Button>
            <Button type="button" variant="destructive" disabled={saving} onClick={handleDelete}>
              {saving ? t("common", "deleting") : t("common", "delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
