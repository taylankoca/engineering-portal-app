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
import { downloadExcel } from "@/lib/excel";
import { formatDate } from "@/lib/utils";
import type { GlobalWorklog } from "@/types";

const typeLabels: Record<string, string> = {
  day: "Tam gün",
  halfday: "Yarım gün",
  hours: "Saat",
};

function personName(log: GlobalWorklog): string {
  if (!log.user) return "";
  return `${log.user.first_name || ""} ${log.user.last_name || ""}`.trim();
}

function durationLabel(log: GlobalWorklog): string {
  const type = (log.type || "").toLowerCase();
  if (type === "day") return "Tam gün";
  if (type === "halfday") return "Yarım gün";
  if (log.hours == null) return "";
  return String(log.hours);
}

function peopleFromLogs(logs: GlobalWorklog[]): WorklogPersonOption[] {
  const map = new Map<number, string>();
  logs.forEach((log) => {
    const id = Number(log.user_id || 0);
    if (!id || map.has(id)) return;
    map.set(id, personName(log) || `Kullanıcı #${id}`);
  });
  return Array.from(map.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));
}

export function WorkLogsClient({ logs }: { logs: GlobalWorklog[] }) {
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
      const hay = [
        log.project_name,
        log.project?.name,
        log.description,
        log.type,
        log.user?.first_name,
        log.user?.last_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [logs, q, personId, dateFrom, dateTo]);

  const download = () => {
    downloadExcel(
      "calisma-kayitlari.xls",
      ["Tarih", "Proje", "Kişi", "Tür", "Süre", "Açıklama"],
      filtered.map((log) => [
        formatDate(log.worked_at),
        log.project_name || log.project?.name || "",
        personName(log),
        typeLabels[(log.type || "").toLowerCase()] || log.type || "",
        durationLabel(log),
        log.description || "",
      ]),
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Çalışma Kayıtları" subtitle="Görebildiğiniz çalışma kayıtları">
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
            placeholder="Çalışma kaydı ara"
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
              <th className="px-4 py-3 text-left">Tarih</th>
              <th className="px-4 py-3 text-left">Proje</th>
              <th className="px-4 py-3 text-left">Kişi</th>
              <th className="px-4 py-3 text-left">Tür</th>
              <th className="px-4 py-3 text-left">Süre</th>
              <th className="px-4 py-3 text-left">Açıklama</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((log) => (
              <tr key={log.id} className="border-b">
                <td className="px-4 py-3">{formatDate(log.worked_at)}</td>
                <td className="px-4 py-3 font-medium">{log.project_name || log.project?.name || "—"}</td>
                <td className="px-4 py-3">
                  {log.user ? `${log.user.first_name || ""} ${log.user.last_name || ""}`.trim() : "—"}
                </td>
                <td className="px-4 py-3">{log.type || "—"}</td>
                <td className="px-4 py-3">{log.hours ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{log.description || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">Çalışma kaydı bulunamadı.</p>
        )}
      </div>
    </div>
  );
}
