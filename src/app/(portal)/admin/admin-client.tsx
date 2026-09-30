"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { AuditEntry, HealthStatus } from "@/types";

export function AdminClient({
  health,
  audit,
}: {
  health: HealthStatus | null;
  audit: AuditEntry[];
}) {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <PageHeader title={t("admin", "title")} subtitle={t("admin", "subtitle")} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("admin", "health")}</CardTitle>
        </CardHeader>
        <CardContent>
          {!health ? (
            <p className="text-sm text-muted-foreground">{t("admin", "healthUnavailable")}</p>
          ) : (
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-muted-foreground">{t("admin", "status")}</dt>
                <dd>
                  <Badge variant={health.status === "ok" ? "success" : "destructive"}>
                    {health.status}
                  </Badge>
                </dd>
              </div>
              {health.version && (
                <div>
                  <dt className="text-muted-foreground">{t("admin", "version")}</dt>
                  <dd className="font-medium">{health.version}</dd>
                </div>
              )}
              {health.database && (
                <div>
                  <dt className="text-muted-foreground">{t("admin", "database")}</dt>
                  <dd className="font-medium">{health.database}</dd>
                </div>
              )}
              {health.queue && (
                <div>
                  <dt className="text-muted-foreground">{t("admin", "queue")}</dt>
                  <dd className="font-medium">{health.queue}</dd>
                </div>
              )}
            </dl>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("admin", "auditLog")}</CardTitle>
        </CardHeader>
        <CardContent>
          {audit.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("admin", "noAudit")}</p>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-4 py-2 text-left">{t("admin", "action")}</th>
                    <th className="px-4 py-2 text-left">{t("admin", "entity")}</th>
                    <th className="px-4 py-2 text-left">{t("admin", "user")}</th>
                    <th className="px-4 py-2 text-left">{t("admin", "date")}</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map((entry) => (
                    <tr key={entry.id} className="border-b">
                      <td className="px-4 py-2">{entry.action}</td>
                      <td className="px-4 py-2 text-muted-foreground">
                        {entry.entity_type} #{entry.entity_id}
                      </td>
                      <td className="px-4 py-2">{entry.user_name || "—"}</td>
                      <td className="px-4 py-2 text-muted-foreground">
                        {formatDate(entry.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
