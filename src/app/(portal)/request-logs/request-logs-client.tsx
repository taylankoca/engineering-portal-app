"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { portalApi } from "@/lib/portal-client";
import { formatDateTime } from "@/lib/utils";
import { localeTag } from "@/i18n/translations";
import { useI18n } from "@/i18n/context";
import type { ApiRequestLogEntry, ApiRequestLogsResult, User } from "@/types";

type Filters = {
  q: string;
  user_id: string;
  method: string;
  path: string;
  date_from: string;
  date_to: string;
  group_by: string;
  page: number;
};

const emptyFilters: Filters = {
  q: "",
  user_id: "",
  method: "",
  path: "",
  date_from: "",
  date_to: "",
  group_by: "user",
  page: 1,
};

function statusVariant(code?: number | null): "success" | "destructive" | "secondary" | "outline" {
  if (code == null) return "outline";
  if (code >= 500) return "destructive";
  if (code >= 400) return "secondary";
  if (code >= 200 && code < 300) return "success";
  return "outline";
}

export function RequestLogsClient({
  initial,
  users,
}: {
  initial: ApiRequestLogsResult;
  users: User[];
}) {
  const { t, locale } = useI18n();
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [draft, setDraft] = useState<Filters>(emptyFilters);
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<ApiRequestLogEntry | null>(null);

  const people = useMemo(
    () =>
      [...users].sort((a, b) =>
        `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`, "tr")
      ),
    [users]
  );

  const load = async (next: Filters) => {
    setLoading(true);
    try {
      const result = await portalApi.getRequestLogs({
        page: next.page,
        limit: 50,
        user_id: next.user_id || undefined,
        method: next.method || undefined,
        path: next.path || undefined,
        q: next.q || undefined,
        date_from: next.date_from || undefined,
        date_to: next.date_to || undefined,
        group_by: next.group_by || "none",
      });
      setData(result);
      setFilters(next);
    } catch {
      setData({
        logs: [],
        groups: [],
        meta: { total: 0, page: next.page, limit: 50, group_by: next.group_by },
      });
    } finally {
      setLoading(false);
    }
  };

  const apply = () => load({ ...draft, page: 1 });
  const reset = () => {
    setDraft(emptyFilters);
    void load(emptyFilters);
  };

  const totalPages = Math.max(1, Math.ceil((data.meta.total || 0) / (data.meta.limit || 50)));

  return (
    <div className="space-y-6">
      <PageHeader title={t("requestLogs", "title")} subtitle={t("requestLogs", "subtitle")} />

      <Card>
        <CardContent className="grid gap-3 pt-6 md:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1 xl:col-span-2">
            <Label>{t("common", "search")}</Label>
            <Input
              value={draft.q}
              onChange={(e) => setDraft((prev) => ({ ...prev, q: e.target.value }))}
              placeholder={t("requestLogs", "search")}
            />
          </div>
          <div className="space-y-1">
            <Label>{t("requestLogs", "user")}</Label>
            <Select
              value={draft.user_id}
              onChange={(e) => setDraft((prev) => ({ ...prev, user_id: e.target.value }))}
            >
              <option value="">{t("requestLogs", "allUsers")}</option>
              {people.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.first_name} {user.last_name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <Label>{t("requestLogs", "method")}</Label>
            <Select
              value={draft.method}
              onChange={(e) => setDraft((prev) => ({ ...prev, method: e.target.value }))}
            >
              <option value="">{t("requestLogs", "allMethods")}</option>
              {["GET", "POST", "PUT", "PATCH", "DELETE"].map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <Label>{t("requestLogs", "path")}</Label>
            <Input
              value={draft.path}
              onChange={(e) => setDraft((prev) => ({ ...prev, path: e.target.value }))}
              placeholder="/api/projects"
            />
          </div>
          <div className="space-y-1">
            <Label>{t("requestLogs", "dateFrom")}</Label>
            <Input
              type="date"
              value={draft.date_from}
              onChange={(e) => setDraft((prev) => ({ ...prev, date_from: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label>{t("requestLogs", "dateTo")}</Label>
            <Input
              type="date"
              value={draft.date_to}
              onChange={(e) => setDraft((prev) => ({ ...prev, date_to: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label>{t("requestLogs", "groupBy")}</Label>
            <Select
              value={draft.group_by}
              onChange={(e) => setDraft((prev) => ({ ...prev, group_by: e.target.value }))}
            >
              <option value="none">{t("requestLogs", "groupNone")}</option>
              <option value="user">{t("requestLogs", "groupUser")}</option>
              <option value="date">{t("requestLogs", "groupDate")}</option>
              <option value="path">{t("requestLogs", "groupPath")}</option>
              <option value="method">{t("requestLogs", "groupMethod")}</option>
            </Select>
          </div>
          <div className="flex items-end gap-2 xl:col-span-4">
            <Button type="button" onClick={apply} disabled={loading}>
              {t("requestLogs", "apply")}
            </Button>
            <Button type="button" variant="outline" onClick={reset} disabled={loading}>
              {t("requestLogs", "reset")}
            </Button>
            <p className="ml-auto text-sm text-muted-foreground">
              {t("requestLogs", "total")}: {data.meta.total}
            </p>
          </div>
        </CardContent>
      </Card>

      {data.groups.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("requestLogs", "groups")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {data.groups.map((group) => (
                <button
                  key={`${group.key}-${group.label}`}
                  type="button"
                  className="rounded-md border bg-background px-3 py-1.5 text-sm hover:bg-muted"
                  onClick={() => {
                    if (filters.group_by === "user" && group.key) {
                      const next = { ...filters, user_id: group.key, page: 1 };
                      setDraft(next);
                      void load(next);
                    } else if (filters.group_by === "method" && group.key) {
                      const next = { ...filters, method: group.key, page: 1 };
                      setDraft(next);
                      void load(next);
                    } else if (filters.group_by === "path" && group.key) {
                      const next = { ...filters, path: group.key, page: 1 };
                      setDraft(next);
                      void load(next);
                    } else if (filters.group_by === "date" && group.key) {
                      const next = {
                        ...filters,
                        date_from: group.key,
                        date_to: group.key,
                        page: 1,
                      };
                      setDraft(next);
                      void load(next);
                    }
                  }}
                >
                  <span className="font-medium">{group.label || t("requestLogs", "anonymous")}</span>
                  <span className="ml-2 text-muted-foreground">{group.count}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-3 py-2 text-left">{t("requestLogs", "date")}</th>
              <th className="px-3 py-2 text-left">{t("requestLogs", "user")}</th>
              <th className="px-3 py-2 text-left">{t("requestLogs", "method")}</th>
              <th className="px-3 py-2 text-left">{t("requestLogs", "path")}</th>
              <th className="px-3 py-2 text-left">{t("requestLogs", "status")}</th>
              <th className="px-3 py-2 text-left">{t("requestLogs", "duration")}</th>
              <th className="px-3 py-2 text-left">{t("requestLogs", "ip")}</th>
            </tr>
          </thead>
          <tbody>
            {data.logs.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer border-b hover:bg-muted/40"
                onClick={() => setSelected(row)}
              >
                <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                  {formatDateTime(row.created_at, localeTag(locale))}
                </td>
                <td className="px-3 py-2">
                  {row.user_name || row.user_email || t("requestLogs", "anonymous")}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{row.method}</td>
                <td className="max-w-[280px] truncate px-3 py-2 font-mono text-xs" title={row.path}>
                  {row.path}
                </td>
                <td className="px-3 py-2">
                  {row.status_code != null ? (
                    <Badge variant={statusVariant(row.status_code)}>{row.status_code}</Badge>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2 text-muted-foreground">
                  {row.duration_ms != null ? `${row.duration_ms} ${t("requestLogs", "ms")}` : "—"}
                </td>
                <td className="px-3 py-2 text-muted-foreground">{row.ip || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.logs.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">{t("requestLogs", "empty")}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {t("requestLogs", "page")} {data.meta.page} / {totalPages}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={loading || filters.page <= 1}
            onClick={() => void load({ ...filters, page: filters.page - 1 })}
          >
            {t("requestLogs", "previous")}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={loading || filters.page >= totalPages}
            onClick={() => void load({ ...filters, page: filters.page + 1 })}
          >
            {t("requestLogs", "next")}
          </Button>
        </div>
      </div>

      {selected && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">{t("requestLogs", "detail")}</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={() => setSelected(null)}>
              {t("common", "cancel")}
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid gap-2 sm:grid-cols-2">
              <p>
                <span className="text-muted-foreground">{t("requestLogs", "user")}: </span>
                {selected.user_name || selected.user_email || t("requestLogs", "anonymous")}
              </p>
              <p>
                <span className="text-muted-foreground">{t("requestLogs", "method")}: </span>
                {selected.method} {selected.path}
              </p>
              <p>
                <span className="text-muted-foreground">{t("requestLogs", "status")}: </span>
                {selected.status_code ?? "—"}
              </p>
              <p>
                <span className="text-muted-foreground">{t("requestLogs", "duration")}: </span>
                {selected.duration_ms != null ? `${selected.duration_ms} ms` : "—"}
              </p>
            </div>
            <div>
              <p className="mb-1 font-medium">{t("requestLogs", "query")}</p>
              <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">
                {selected.query_string || "—"}
              </pre>
            </div>
            <div>
              <p className="mb-1 font-medium">{t("requestLogs", "body")}</p>
              <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">
                {selected.request_body || "—"}
              </pre>
            </div>
            {selected.user_agent && (
              <p className="text-xs text-muted-foreground break-all">{selected.user_agent}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
