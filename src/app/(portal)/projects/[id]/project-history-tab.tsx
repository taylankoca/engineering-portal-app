"use client";

import { useEffect, useState } from "react";
import { formatActivityDate, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { ProjectHistoryNote } from "@/types";

function actorName(item: ProjectHistoryNote): string {
  if (item.user) {
    const name = `${item.user.first_name || ""} ${item.user.last_name || ""}`.trim();
    if (name) return name;
  }
  return "Bir kullanıcı";
}

export function ProjectHistoryTab({
  initialItems,
}: {
  projectId: number;
  initialItems: ProjectHistoryNote[];
}) {
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Henüz etkinlik yok. Projede yapılan her değişiklik burada listelenir.
      </p>
    );
  }

  return (
    <div className="space-y-0">
      <p className="mb-4 text-sm text-muted-foreground">
        Projede kimin ne yaptığı — Trello etkinlik geçmişi gibi.
      </p>
      <ol className="relative space-y-0 border-l border-border ml-3">
        {items.map((item) => {
          const name = actorName(item);
          return (
            <li key={item.id} className="relative pb-6 pl-6 last:pb-0">
              <span className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-background bg-muted-foreground/40" />
              <div className="flex items-start gap-3">
                <Avatar className="mt-0.5 h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {getInitials(item.user?.first_name, item.user?.last_name)}
                  </AvatarFallback>
                </Avatar>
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
