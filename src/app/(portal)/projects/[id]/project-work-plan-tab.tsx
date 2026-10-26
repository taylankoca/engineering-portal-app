"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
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
import { DateInput } from "@/components/ui/date-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { portalApi } from "@/lib/portal-client";
import {
  workPlanDerivedDates,
  workPlanPersistDates,
  workPlanScheduleInsight,
} from "@/lib/work-plan-schedule";
import { cn, taskDatePart } from "@/lib/utils";
import type { WorkPlanEntry, WorkPlanItem } from "@/types";

type EntryKind = "note" | "return" | "resubmit" | "approve";

function formatProgramDate(value?: string | null) {
  if (!value) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return "—";
  return `${Number(match[3])}.${Number(match[2])}.${match[1]}`;
}

function formatCount(value?: number | null) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value);
}

function blankNumber(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function DateStack({
  rows,
}: {
  rows: Array<{ label: string; value?: string | null; emphasize?: boolean; done?: boolean }>;
}) {
  return (
    <div className="min-w-[7.5rem] space-y-0.5 text-xs">
      {rows.map((row) => (
        <div
          key={row.label}
          className={cn(
            "whitespace-nowrap",
            row.emphasize && "font-medium text-foreground",
            row.done && "text-emerald-700",
            !row.emphasize && !row.done && "text-muted-foreground"
          )}
          title={`${row.label}: ${formatProgramDate(row.value)}`}
        >
          <span className="opacity-80">{row.label}:</span> {formatProgramDate(row.value)}
        </div>
      ))}
    </div>
  );
}

export function ProjectWorkPlanTab({
  projectId,
  initialItems,
  onItemsChange,
}: {
  projectId: number;
  initialItems: WorkPlanItem[];
  onItemsChange?: (items: WorkPlanItem[]) => void;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const publishItems = (next: WorkPlanItem[] | ((prev: WorkPlanItem[]) => WorkPlanItem[])) => {
    setItems((prev) => {
      const resolved = typeof next === "function" ? next(prev) : next;
      onItemsChange?.(resolved);
      return resolved;
    });
  };

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<WorkPlanItem | null>(null);
  const [task, setTask] = useState("");
  const [itemNo, setItemNo] = useState("");
  const [status, setStatus] = useState("pending");
  const [weight, setWeight] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startActual, setStartActual] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [submittedActual, setSubmittedActual] = useState("");
  const [approvalDays, setApprovalDays] = useState("");
  const [approvedActual, setApprovedActual] = useState("");
  const [lockedApprovalPlanned, setLockedApprovalPlanned] = useState<string | null>(null);
  const [elapsedDays, setElapsedDays] = useState("");
  const [saving, setSaving] = useState(false);

  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [entryTarget, setEntryTarget] = useState<WorkPlanItem | null>(null);
  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WorkPlanEntry | null>(null);
  const [entryKind, setEntryKind] = useState<EntryKind>("return");
  const [entryDate, setEntryDate] = useState("");
  const [entryBody, setEntryBody] = useState("");
  const [entryApprovalDays, setEntryApprovalDays] = useState("");
  const [entryApprovedOn, setEntryApprovedOn] = useState("");
  const [entrySubmittedOn, setEntrySubmittedOn] = useState("");
  const [entrySaving, setEntrySaving] = useState(false);

  const previewDates = useMemo(
    () =>
      workPlanDerivedDates({
        id: 0,
        project_id: projectId,
        phase: "",
        task: "",
        status: "pending",
        start_date: startDate || null,
        start_actual_on: startActual || null,
        delivery_days: blankNumber(deliveryDays),
        submitted_on: null,
        submitted_actual_on: submittedActual || null,
        approval_days: blankNumber(approvalDays),
        approved_on: lockedApprovalPlanned,
        approved_actual_on: approvedActual || null,
      }),
    [
      projectId,
      startDate,
      startActual,
      deliveryDays,
      submittedActual,
      approvalDays,
      lockedApprovalPlanned,
      approvedActual,
    ]
  );

  const replaceItem = (saved: WorkPlanItem) => {
    publishItems((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
    setEntryTarget((current) => (current && current.id === saved.id ? saved : current));
  };

  const toggleExpanded = (itemId: number) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  const fillForm = (item: WorkPlanItem | null) => {
    setEditing(item);
    setTask(item?.task || "");
    setItemNo(item?.item_no || "");
    setStatus(item?.status || "pending");
    setWeight(item?.weight_percent === null || item?.weight_percent === undefined ? "" : String(item.weight_percent));
    setStartDate(taskDatePart(item?.start_date));
    setStartActual(taskDatePart(item?.start_actual_on));
    setDeliveryDays(item?.delivery_days === null || item?.delivery_days === undefined ? "" : String(item.delivery_days));
    setSubmittedActual(taskDatePart(item?.submitted_actual_on));
    setApprovalDays(item?.approval_days === null || item?.approval_days === undefined ? "" : String(item.approval_days));
    setApprovedActual(taskDatePart(item?.approved_actual_on));
    setLockedApprovalPlanned(taskDatePart(item?.approved_on) || null);
    setElapsedDays(item?.elapsed_days === null || item?.elapsed_days === undefined ? "" : String(item.elapsed_days));
  };

  const openCreate = () => {
    fillForm(null);
    setDialogOpen(true);
  };

  const openEdit = (item: WorkPlanItem) => {
    fillForm(item);
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) {
      toast.error(t("projects", "programTaskRequired"));
      return;
    }
    setSaving(true);
    try {
      const nextSort =
        editing?.program_sort ??
        items.reduce((max, item) => Math.max(max, item.program_sort ?? 0), 0) + 1;
      const dates = workPlanPersistDates({
        startPlanned: startDate || null,
        startRealized: startActual || null,
        deliveryDays: blankNumber(deliveryDays),
        deliveryRealized: submittedActual || null,
        approvalDays: blankNumber(approvalDays),
        approvalRealized: approvedActual || null,
        previousApprovalPlanned: lockedApprovalPlanned,
      });
      const payload = {
        task: task.trim(),
        status: status === "cancelled" ? "cancelled" : dates.status,
        item_no: itemNo.trim() || null,
        weight_percent: blankNumber(weight),
        delivery_days: dates.delivery_days,
        start_on: dates.start_on,
        start_actual_on: dates.start_actual_on,
        submitted_on: dates.submitted_on,
        submitted_actual_on: dates.submitted_actual_on,
        approval_days: dates.approval_days,
        approved_on: dates.approved_on,
        approved_actual_on: dates.approved_actual_on,
        elapsed_days: blankNumber(elapsedDays),
        row_kind: editing?.row_kind || "item",
        program_sort: nextSort,
      };
      if (editing) {
        const result = await portalApi.updateWorkPlanItem(projectId, { ...payload, id: editing.id });
        replaceItem(result.item as WorkPlanItem);
        toast.success(t("projects", "programSaved"));
      } else {
        const result = await portalApi.createWorkPlanItem(projectId, payload);
        const saved = result.item as WorkPlanItem;
        publishItems((prev) =>
          [...prev, saved].sort((left, right) => (left.program_sort ?? 0) - (right.program_sort ?? 0))
        );
        toast.success(t("projects", "programAdded"));
      }
      setDialogOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "programSaveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: WorkPlanItem) => {
    if (!window.confirm(t("projects", "programDeleteConfirm"))) return;
    try {
      await portalApi.deleteWorkPlanItem(projectId, item.id);
      publishItems((prev) => prev.filter((row) => row.id !== item.id));
      setExpandedIds((current) => {
        const next = new Set(current);
        next.delete(item.id);
        return next;
      });
      if (entryTarget?.id === item.id) setEntryTarget(null);
      toast.success(t("projects", "programDeleted"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "programSaveFailed"));
    }
  };

  const resetEntryForm = (kind: EntryKind = "return") => {
    setEditingEntry(null);
    setEntryKind(kind);
    setEntryDate("");
    setEntryBody("");
    setEntryApprovalDays("");
    setEntryApprovedOn("");
    setEntrySubmittedOn("");
  };

  const openEntryCreate = (item: WorkPlanItem, kind: EntryKind) => {
    setEntryTarget(item);
    resetEntryForm(kind);
    if (kind === "resubmit") {
      setEntrySubmittedOn(taskDatePart(new Date().toISOString()));
      setEntryApprovalDays(
        item.approval_days === null || item.approval_days === undefined ? "" : String(item.approval_days)
      );
      setEntryApprovedOn(taskDatePart(item.approved_on));
    }
    if (kind === "approve") {
      setEntryApprovedOn(taskDatePart(new Date().toISOString()));
      setEntryDate(taskDatePart(new Date().toISOString()));
    }
    setEntryDialogOpen(true);
  };

  const openEntryEdit = (item: WorkPlanItem, entry: WorkPlanEntry) => {
    setEntryTarget(item);
    setEditingEntry(entry);
    setEntryKind((entry.kind as EntryKind) || "note");
    setEntryDate(taskDatePart(entry.happened_on));
    setEntryBody(entry.body || "");
    setEntryApprovalDays(
      entry.approval_days === null || entry.approval_days === undefined ? "" : String(entry.approval_days)
    );
    setEntryApprovedOn(taskDatePart(entry.approved_on));
    setEntrySubmittedOn(taskDatePart(entry.submitted_on));
    setEntryDialogOpen(true);
  };

  const handleEntrySave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryTarget) return;
    if (entryKind === "note" && !entryBody.trim()) {
      toast.error(t("projects", "programEntryBodyRequired"));
      return;
    }
    setEntrySaving(true);
    try {
      const payload: Record<string, unknown> = {
        kind: entryKind,
        happened_on: entryDate || null,
        body: entryBody.trim() || null,
      };
      if (entryKind === "resubmit") {
        payload.approval_days = blankNumber(entryApprovalDays);
        payload.approved_on = entryApprovedOn || null;
        payload.submitted_on = entrySubmittedOn || entryDate || null;
      }
      if (entryKind === "approve") {
        payload.approved_on = entryApprovedOn || entryDate || null;
      }

      const result = editingEntry
        ? await portalApi.updateWorkPlanEntry(projectId, entryTarget.id, editingEntry.id, payload)
        : await portalApi.createWorkPlanEntry(projectId, entryTarget.id, payload);

      replaceItem(result.item as WorkPlanItem);
      setEntryDialogOpen(false);
      resetEntryForm();
      toast.success(t("projects", "programEntrySaved"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "programEntryFailed"));
    } finally {
      setEntrySaving(false);
    }
  };

  const handleEntryDelete = async (item: WorkPlanItem, entry: WorkPlanEntry) => {
    if (!window.confirm(t("projects", "programDeleteConfirm"))) return;
    try {
      const result = await portalApi.deleteWorkPlanEntry(projectId, item.id, entry.id);
      replaceItem(result.item as WorkPlanItem);
      toast.success(t("projects", "programEntryDeleted"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "programEntryFailed"));
    }
  };

  const entryKindLabel = (kind: string) => {
    if (kind === "return") return t("projects", "programKindReturn");
    if (kind === "resubmit") return t("projects", "programKindResubmit");
    if (kind === "approve") return t("projects", "programKindApprove");
    return t("projects", "programKindNote");
  };

  const sortedEntries = (item: WorkPlanItem) =>
    [...(item.entries || [])].sort((a, b) => {
      const ad = a.happened_on || a.created_at || "";
      const bd = b.happened_on || b.created_at || "";
      return ad.localeCompare(bd) || a.id - b.id;
    });

  let itemIndex = 0;
  const colCount = 12;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1 h-4 w-4" />
          {t("projects", "programAdd")}
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[80rem] text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="w-10 px-2 py-3" aria-label={t("projects", "programShowProcess")} />
              <th className="px-3 py-3 text-left">{t("projects", "programItemNo")}</th>
              <th className="px-3 py-3 text-left">{t("projects", "programItem")}</th>
              <th className="px-3 py-3 text-right">{t("projects", "programWeight")}</th>
              <th className="px-3 py-3 text-left">{t("projects", "programStart")}</th>
              <th className="px-3 py-3 text-right">{t("projects", "programDeliveryDays")}</th>
              <th className="px-3 py-3 text-left">{t("projects", "programSubmitted")}</th>
              <th className="px-3 py-3 text-right">{t("projects", "programApprovalDays")}</th>
              <th className="px-3 py-3 text-left">{t("projects", "programApproved")}</th>
              <th className="px-3 py-3 text-right">{t("projects", "programElapsed")}</th>
              <th className="px-3 py-3 text-left">{t("projects", "status")}</th>
              <th className="px-3 py-3 text-right">{t("common", "edit")}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isSummary = item.row_kind === "summary";
              const stripe = isSummary ? null : itemIndex++ % 2 === 0 ? 0 : 1;
              const insight = workPlanScheduleInsight(item);
              const dates = workPlanDerivedDates(item);
              const expanded = expandedIds.has(item.id);
              const entries = sortedEntries(item);
              const cycleCount = entries.filter((entry) =>
                ["return", "resubmit", "approve"].includes(entry.kind)
              ).length;
              const rowTone = cn(
                "border-b",
                isSummary && "bg-muted/70 font-medium",
                stripe === 0 && "bg-background",
                stripe === 1 && "bg-sky-50/70",
                !isSummary && insight.stance === "behind" && "border-l-4 border-l-red-500",
                !isSummary &&
                  (insight.stance === "ahead" ||
                    (insight.stance === "done" && (insight.days ?? 0) >= 0)) &&
                  "border-l-4 border-l-emerald-500",
                !isSummary &&
                  insight.stance === "done" &&
                  (insight.days ?? 0) < 0 &&
                  "border-l-4 border-l-red-500"
              );

              return (
                <Fragment key={item.id}>
                  <tr className={rowTone}>
                    <td className="px-2 py-3 align-top">
                      {!isSummary ? (
                        <button
                          type="button"
                          onClick={() => toggleExpanded(item.id)}
                          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          aria-expanded={expanded}
                          aria-label={
                            expanded
                              ? t("projects", "programHideProcess")
                              : t("projects", "programShowProcess")
                          }
                        >
                          {expanded ? (
                            <ChevronDown className="h-5 w-5" />
                          ) : (
                            <ChevronRight className="h-5 w-5" />
                          )}
                        </button>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">{item.item_no || ""}</td>
                    <td className="px-3 py-3">
                      <div className="min-w-[12rem]">
                        <div>{item.task}</div>
                        {cycleCount > 0 ? (
                          <div className="mt-1 text-xs text-muted-foreground">
                            {cycleCount} {t("projects", "programRevisions").toLowerCase()}
                          </div>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">{formatCount(item.weight_percent)}</td>
                    <td className="px-3 py-3">
                      <DateStack
                        rows={[
                          { label: t("projects", "programPlanned"), value: dates.startPlanned },
                          {
                            label: t("projects", "programActual"),
                            value: dates.startRealized,
                            emphasize: true,
                            done: dates.startDone,
                          },
                        ]}
                      />
                    </td>
                    <td className="px-3 py-3 text-right">{formatCount(item.delivery_days)}</td>
                    <td className="px-3 py-3">
                      <DateStack
                        rows={[
                          { label: t("projects", "programPlanned"), value: dates.deliveryPlanned },
                          {
                            label: t("projects", "programRecalculated"),
                            value: dates.deliveryRecalculated,
                          },
                          {
                            label: t("projects", "programActual"),
                            value: dates.deliveryRealized,
                            emphasize: true,
                            done: dates.deliveryDone,
                          },
                        ]}
                      />
                    </td>
                    <td className="px-3 py-3 text-right">{formatCount(item.approval_days)}</td>
                    <td className="px-3 py-3">
                      <DateStack
                        rows={[
                          { label: t("projects", "programPlanned"), value: dates.approvalPlanned },
                          {
                            label: t("projects", "programRecalculated"),
                            value: dates.approvalCalculated,
                          },
                          {
                            label: t("projects", "programActual"),
                            value: dates.approvalRealized,
                            emphasize: true,
                            done: dates.approvalDone,
                          },
                        ]}
                      />
                    </td>
                    <td className="px-3 py-3 text-right">{formatCount(item.elapsed_days)}</td>
                    <td className="px-3 py-3">
                      <Badge
                        variant={
                          item.status === "completed"
                            ? "success"
                            : item.status === "in_progress"
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {item.status === "completed"
                          ? t("common", "completed")
                          : item.status === "in_progress"
                            ? t("projects", "statusOngoing")
                            : item.status === "cancelled"
                              ? t("common", "cancelled")
                              : t("common", "pending")}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-right">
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
                  {expanded && !isSummary ? (
                    <tr className={cn("border-b", stripe === 1 ? "bg-sky-50/40" : "bg-muted/20")}>
                      <td colSpan={colCount} className="px-4 py-4">
                        <div className="space-y-4 rounded-md border bg-background/80 p-4">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">{t("projects", "programTimelineTitle")}</p>
                            <p className="text-xs text-muted-foreground">{t("projects", "programTimelineHint")}</p>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-3">
                            <div className="rounded-md border px-3 py-2 text-xs">
                              <div className="font-medium">{t("projects", "programMilestoneStart")}</div>
                              <div>
                                {t("projects", "programPlanned")}: {formatProgramDate(dates.startPlanned)}
                              </div>
                              <div className={dates.startDone ? "text-emerald-700" : undefined}>
                                {t("projects", "programActual")}: {formatProgramDate(dates.startRealized)}
                              </div>
                            </div>
                            <div className="rounded-md border px-3 py-2 text-xs">
                              <div className="font-medium">{t("projects", "programMilestoneSubmit")}</div>
                              <div>
                                {t("projects", "programPlanned")}: {formatProgramDate(dates.deliveryPlanned)}
                              </div>
                              <div>
                                {t("projects", "programRecalculated")}:{" "}
                                {formatProgramDate(dates.deliveryRecalculated)}
                              </div>
                              <div className={dates.deliveryDone ? "text-emerald-700" : undefined}>
                                {t("projects", "programActual")}: {formatProgramDate(dates.deliveryRealized)}
                              </div>
                            </div>
                            <div className="rounded-md border px-3 py-2 text-xs">
                              <div className="font-medium">{t("projects", "programMilestoneApprove")}</div>
                              <div>
                                {t("projects", "programPlanned")}: {formatProgramDate(dates.approvalPlanned)}
                              </div>
                              <div>
                                {t("projects", "programRecalculated")}:{" "}
                                {formatProgramDate(dates.approvalCalculated)}
                              </div>
                              <div className={dates.approvalDone ? "text-emerald-700" : undefined}>
                                {t("projects", "programActual")}: {formatProgramDate(dates.approvalRealized)}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" variant="outline" onClick={() => openEntryCreate(item, "return")}>
                              {t("projects", "programAddReturn")}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEntryCreate(item, "resubmit")}
                            >
                              {t("projects", "programAddResubmit")}
                            </Button>
                            <Button size="sm" onClick={() => openEntryCreate(item, "approve")}>
                              {t("projects", "programAddApprove")}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => openEntryCreate(item, "note")}>
                              {t("projects", "programKindNote")}
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground">{t("projects", "programCycleHint")}</p>

                          {entries.length === 0 ? (
                            <p className="text-sm text-muted-foreground">{t("projects", "programNoEntries")}</p>
                          ) : (
                            <ol className="space-y-2">
                              {entries.map((entry, index) => (
                                <li key={entry.id} className="rounded-md border px-3 py-2">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 space-y-1">
                                      <p className="text-xs font-medium text-muted-foreground">
                                        {index + 1}. {formatProgramDate(entry.happened_on)} ·{" "}
                                        {entryKindLabel(entry.kind)}
                                        {entry.user_name ? ` · ${entry.user_name}` : ""}
                                      </p>
                                      {entry.body ? (
                                        <p className="whitespace-pre-wrap text-sm">{entry.body}</p>
                                      ) : null}
                                      {entry.kind === "resubmit" ? (
                                        <p className="text-xs text-muted-foreground">
                                          {entry.previous_approved_on
                                            ? `${t("projects", "programPlanned")} ${t("projects", "programMilestoneApprove")}: ${formatProgramDate(entry.previous_approved_on)} → ${formatProgramDate(entry.approved_on)}`
                                            : null}
                                          {entry.approval_days != null
                                            ? ` · ${t("projects", "programNewApprovalDays")}: ${formatCount(entry.approval_days)}`
                                            : ""}
                                          {entry.submitted_on
                                            ? ` · ${t("projects", "programNewSubmitted")}: ${formatProgramDate(entry.submitted_on)}`
                                            : ""}
                                        </p>
                                      ) : null}
                                      {entry.kind === "approve" && entry.approved_on ? (
                                        <p className="text-xs text-muted-foreground">
                                          {t("projects", "programActual")}{" "}
                                          {t("projects", "programMilestoneApprove")}:{" "}
                                          {formatProgramDate(entry.approved_on)}
                                        </p>
                                      ) : null}
                                    </div>
                                    <div className="flex shrink-0 gap-1">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => openEntryEdit(item, entry)}
                                        aria-label={t("projects", "programEntryEdit")}
                                      >
                                        <Pencil className="h-4 w-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-destructive"
                                        onClick={() => handleEntryDelete(item, entry)}
                                        aria-label={t("projects", "programEntryDelete")}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </li>
                              ))}
                            </ol>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="p-6 text-center text-muted-foreground">{t("projects", "programEmpty")}</p>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? t("projects", "programEdit") : t("projects", "programNew")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-[6rem_1fr]">
              <div className="space-y-2">
                <Label>{t("projects", "programItemNo")}</Label>
                <Input value={itemNo} onChange={(e) => setItemNo(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>{t("projects", "programItem")} *</Label>
                <Input value={task} onChange={(e) => setTask(e.target.value)} required />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>{t("projects", "programWeight")}</Label>
                <Input type="number" step="0.01" value={weight} onChange={(e) => setWeight(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>{t("projects", "status")}</Label>
                <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="pending">{t("common", "pending")}</option>
                  <option value="in_progress">{t("common", "active")}</option>
                  <option value="completed">{t("common", "completed")}</option>
                  <option value="cancelled">{t("common", "cancelled")}</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("projects", "programElapsed")}</Label>
                <Input type="number" step="1" value={elapsedDays} onChange={(e) => setElapsedDays(e.target.value)} />
              </div>
            </div>

            <div className="space-y-3 rounded-md border p-3">
              <p className="text-sm font-medium">1. {t("projects", "programMilestoneStart")}</p>
              <p className="text-xs text-muted-foreground">{t("projects", "programStageStartHint")}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("projects", "programPlanned")}</Label>
                  <DateInput value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t("projects", "programActual")}</Label>
                  <DateInput value={startActual} onChange={(e) => setStartActual(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-md border p-3">
              <p className="text-sm font-medium">2. {t("projects", "programMilestoneSubmit")}</p>
              <p className="text-xs text-muted-foreground">{t("projects", "programStageSubmitHint")}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("projects", "programDeliveryDays")}</Label>
                  <Input
                    type="number"
                    step="1"
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("projects", "programActual")}</Label>
                  <DateInput value={submittedActual} onChange={(e) => setSubmittedActual(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                <div>
                  {t("projects", "programPlanned")}: {formatProgramDate(previewDates.deliveryPlanned)}
                </div>
                <div>
                  {t("projects", "programRecalculated")}:{" "}
                  {formatProgramDate(previewDates.deliveryRecalculated)}
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-md border p-3">
              <p className="text-sm font-medium">3. {t("projects", "programMilestoneApprove")}</p>
              <p className="text-xs text-muted-foreground">{t("projects", "programStageApproveHint")}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("projects", "programApprovalDays")}</Label>
                  <Input
                    type="number"
                    step="1"
                    value={approvalDays}
                    onChange={(e) => setApprovalDays(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("projects", "programActual")}</Label>
                  <DateInput value={approvedActual} onChange={(e) => setApprovedActual(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                <div>
                  {t("projects", "programPlanned")}: {formatProgramDate(previewDates.approvalPlanned)}
                </div>
                <div>
                  {t("projects", "programRecalculated")}:{" "}
                  {formatProgramDate(previewDates.approvalCalculated)}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? t("common", "loading") : t("common", "save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={entryDialogOpen}
        onOpenChange={(open) => {
          setEntryDialogOpen(open);
          if (!open) {
            resetEntryForm();
            setEntryTarget(null);
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingEntry ? t("projects", "programEntryEdit") : t("projects", "programEntryAdd")}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEntrySave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t("projects", "programNotes")}</Label>
                <Select
                  value={entryKind}
                  onChange={(e) => setEntryKind(e.target.value as EntryKind)}
                  disabled={Boolean(editingEntry)}
                >
                  <option value="return">{t("projects", "programKindReturn")}</option>
                  <option value="resubmit">{t("projects", "programKindResubmit")}</option>
                  <option value="approve">{t("projects", "programKindApprove")}</option>
                  <option value="note">{t("projects", "programKindNote")}</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("projects", "programEntryDate")}</Label>
                <DateInput value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
              </div>
            </div>

            {entryKind === "resubmit" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("projects", "programNewSubmitted")}</Label>
                  <DateInput value={entrySubmittedOn} onChange={(e) => setEntrySubmittedOn(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t("projects", "programNewApprovalDays")}</Label>
                  <Input
                    type="number"
                    step="1"
                    value={entryApprovalDays}
                    onChange={(e) => setEntryApprovalDays(e.target.value)}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>{t("projects", "programNewApproved")}</Label>
                  <DateInput value={entryApprovedOn} onChange={(e) => setEntryApprovedOn(e.target.value)} />
                </div>
              </div>
            ) : null}

            {entryKind === "approve" ? (
              <div className="space-y-2">
                <Label>
                  {t("projects", "programActual")} {t("projects", "programMilestoneApprove")}
                </Label>
                <DateInput value={entryApprovedOn} onChange={(e) => setEntryApprovedOn(e.target.value)} />
              </div>
            ) : null}

            <div className="space-y-2">
              <Label>{t("projects", "programEntryBody")}</Label>
              <Textarea value={entryBody} onChange={(e) => setEntryBody(e.target.value)} rows={3} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEntryDialogOpen(false)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={entrySaving}>
                {entrySaving ? t("common", "loading") : t("common", "save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
