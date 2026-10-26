"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/context";
import { localeTag } from "@/i18n/translations";
import { portalApi } from "@/lib/portal-client";
import { cn, formatDateTime } from "@/lib/utils";
import type { Notification } from "@/types";

const FILTERS = ["all", "action", "form", "task", "project", "work-plan", "company"] as const;
type NotificationFilter = (typeof FILTERS)[number];

const FILTER_LABEL: Record<NotificationFilter, string> = {
  all: "filterAll",
  action: "filterAction",
  form: "filterForm",
  task: "filterTask",
  project: "filterProject",
  "work-plan": "filterWorkPlan",
  company: "filterCompany",
};

export function NotificationsClient({
  initialNotifications,
}: {
  initialNotifications: Notification[];
}) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [markingAll, setMarkingAll] = useState(false);

  const visible = useMemo(() => {
    return notifications.filter((note) => {
      if (unreadOnly && note.read) return false;
      if (filter === "all") return true;
      if (filter === "action") return note.level === "action";
      return note.type === filter;
    });
  }, [notifications, unreadOnly, filter]);
  const unreadCount = notifications.filter((note) => !note.read).length;

  const openNotification = async (notification: Notification) => {
    if (!notification.read) {
      try {
        await portalApi.markNotificationRead(notification.id);
        setNotifications((prev) =>
          prev.map((note) => (note.id === notification.id ? { ...note, read: true } : note))
        );
      } catch (error) {
        toast.error(error instanceof Error ? error.message : t("notifications", "markReadFailed"));
        return;
      }
    }
    if (notification.link) router.push(notification.link);
  };

  const markAllRead = async () => {
    setMarkingAll(true);
    try {
      await portalApi.markAllNotificationsRead();
      setNotifications((prev) => prev.map((note) => ({ ...note, read: true })));
      toast.success(t("notifications", "markAllDone"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("notifications", "markAllFailed"));
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("notifications", "title")} subtitle={t("notifications", "subtitle")}>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={unreadOnly ? "default" : "outline"}
            onClick={() => setUnreadOnly((value) => !value)}
          >
            {t("notifications", "unread")}
            {unreadCount > 0 ? ` (${unreadCount})` : ""}
          </Button>
          <Button variant="outline" onClick={markAllRead} disabled={markingAll || unreadCount === 0}>
            {t("notifications", "markAllRead")}
          </Button>
        </div>
      </PageHeader>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((key) => (
          <Button
            key={key}
            variant={filter === key ? "default" : "outline"}
            onClick={() => setFilter(key)}
          >
            {t("notifications", FILTER_LABEL[key])}
          </Button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("notifications", "empty")}</p>
      ) : (
        <ul className="divide-y rounded-lg border bg-white">
          {visible.map((notification) => {
            const body = (notification.body || notification.message || "").trim();
            return (
              <li key={notification.id}>
                <button
                  type="button"
                  onClick={() => openNotification(notification)}
                  className={cn(
                    "flex w-full flex-col items-start gap-1 px-4 py-3 text-left transition-colors hover:bg-muted/60",
                    !notification.read && "bg-primary/5"
                  )}
                >
                  <span className="font-medium">{notification.title}</span>
                  {body ? <span className="text-sm text-muted-foreground">{body}</span> : null}
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(notification.created_at, localeTag(locale))}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
