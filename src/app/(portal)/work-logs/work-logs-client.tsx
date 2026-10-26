"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  WorklogFilters,
  worklogDay,
  worklogInDateRange,
  type WorklogPersonOption,
} from "@/components/worklogs/worklog-filters";
import { useI18n } from "@/i18n/context";
import { downloadExcel } from "@/lib/excel";
import { projectDisplayName } from "@/lib/project-label";
import { formatDate } from "@/lib/utils";
import type { GlobalWorklog } from "@/types";

function worklogProjectLabel(log: GlobalWorklog): string {
  if (log.project_name) return log.project_name;
  return projectDisplayName(log.project);
}

function personName(log: GlobalWorklog): string {
  if (!log.user) return "";
  return `${log.user.first_name || ""} ${log.user.last_name || ""}`.trim();
}

function peopleFromLogs(logs: GlobalWorklog[]): WorklogPersonOption[] {
  const map = new Map<number, string>();
  logs.forEach((log) => {
    const id = Number(log.user_id || 0);
    if (!id || map.has(id)) return;
    map.set(id, personName(log) || `#${id}`);
  });
  return Array.from(map.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));
}

export function WorkLogsClient({ logs }: { logs: GlobalWorklog[] }) {
  const { t } = useI18n();
  const typeLabels = useMemo(
    () => ({
      day: t("fields", "fullDay"),
      halfday: t("fields", "halfDay"),
      hours: t("fields", "hours"),
    }),
    [t]
  );
  const typeLabel = (value?: string | null) => {
    const key = (value || "").toLowerCase() as keyof typeof typeLabels;
    return typeLabels[key] || value || "—";
  };
  const subtitle = t("workLogs", "visibleSubtitle");
  const [q, setQ] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [personId, setPersonId] = useState("");
  const people = useMemo(() => peopleFromLogs(logs), [logs]);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesPerson = !personId || Number(log.user_id) === Number(personId);
      const matchesDate = worklogInDateRange(worklogDay(log.worked_at), dateFrom, dateTo);
      if (!matchesPerson || !matchesDate) return false;
      if (!needle) return true;
      const typeKey = (log.type || "").toLowerCase() as keyof typeof typeLabels;
      const hay = [
        log.project_name,
        log.project?.name,
        log.description,
        log.type,
        typeLabels[typeKey],
        log.user?.first_name,
        log.user?.last_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [logs, q, personId, dateFrom, dateTo, typeLabels]);

  const download = () => {
    downloadExcel(
      "calisma-kayitlari.xls",
      [
        t("fields", "date"),
        t("fields", "project"),
        t("fields", "person"),
        t("fields", "kind"),
        t("fields", "hours"),
        t("fields", "description"),
      ],
      filtered.map((log) => [
        formatDate(log.worked_at),
        worklogProjectLabel(log),
        personName(log),
        typeLabel(log.type),
        log.hours == null ? "" : String(log.hours),
        log.description || "",
      ]),
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("nav", "workLogs")} subtitle={subtitle}>
        <div className="flex flex-wrap items-end gap-2">
          <WorklogFilters
            from={dateFrom}
            to={dateTo}
            personId={personId}
            people={people}
            onFrom={setDateFrom}
            onTo={setDateTo}
            onPerson={setPersonId}
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("common", "search")}
            className="w-64"
          />
          <Button type="button" variant="outline" onClick={download}>
            <Download className="h-4 w-4" />
            Excel
          </Button>
        </div>
      </PageHeader>

      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left">{t("fields", "date")}</th>
              <th className="px-4 py-3 text-left">{t("fields", "project")}</th>
              <th className="px-4 py-3 text-left">{t("fields", "person")}</th>
              <th className="px-4 py-3 text-left">{t("fields", "kind")}</th>
              <th className="px-4 py-3 text-left">{t("fields", "hours")}</th>
              <th className="px-4 py-3 text-left">{t("fields", "description")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((log) => (
              <tr key={log.id} className="border-b">
                <td className="px-4 py-3">{formatDate(log.worked_at)}</td>
                <td className="px-4 py-3 font-medium">{worklogProjectLabel(log)}</td>
                <td className="px-4 py-3">
                  {log.user ? `${log.user.first_name || ""} ${log.user.last_name || ""}`.trim() : "—"}
                </td>
                <td className="px-4 py-3">{typeLabel(log.type)}</td>
                <td className="px-4 py-3">{log.hours ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{log.description || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">{t("common", "noResults")}</p>
        )}
      </div>
    </div>
  );
}
