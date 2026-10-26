"use client";

import { useI18n } from "@/i18n/context";

import { useEffect, useMemo, useState } from "react";
import { formatActivityDate } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/user-avatar";
import { usersById, withPhotoUrl } from "@/lib/user-photos";
import type { ProjectHistoryNote, User } from "@/types";

function actorName(item: ProjectHistoryNote, fallback: string): string {
  if (item.user) {
    const name = `${item.user.first_name || ""} ${item.user.last_name || ""}`.trim();
    if (name) return name;
  }
  return fallback;
}

export function ProjectHistoryTab({
  initialItems,
  users = [],
}: {
  projectId: number;
  initialItems: ProjectHistoryNote[];
  users?: User[];
}) {
  const { t } = useI18n();
  const [items, setItems] = useState(initialItems);
  const userFallback = t("projects", "historyUserFallback");
  const photoCatalog = useMemo(() => usersById(users), [users]);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        {t("projects", "historyEmpty")}
      </p>
    );
  }

  return (
    <div className="space-y-0">
      <p className="mb-4 text-sm text-muted-foreground">{t("projects", "historyHint")}</p>
      <ol className="relative space-y-0 border-l border-border ml-3">
        {items.map((item) => {
          const actor =
            withPhotoUrl(item.user, photoCatalog) ||
            (item.user_id ? photoCatalog.get(Number(item.user_id)) : null) ||
            item.user;
          const name = actorName({ ...item, user: actor || item.user }, userFallback);
          return (
            <li key={item.id} className="relative pb-6 pl-6 last:pb-0">
              <span className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-background bg-muted-foreground/40" />
              <div className="flex items-start gap-3">
                <UserAvatar
                  user={actor}
                  className="mt-0.5 h-8 w-8"
                  fallbackClassName="text-xs"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-relaxed">
                    <span className="font-semibold">{name}</span>{" "}
                    <span className="text-foreground/90">{item.note}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatActivityDate(item.created_at)}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
