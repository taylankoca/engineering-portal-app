"use client";

import Link from "next/link";
import {
  FileText,
  FolderKanban,
  Mail,
  type LucideIcon,
  UserRound,
  CheckSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { SearchHit, SearchHitType } from "@/types";

const TYPE_META: Record<
  SearchHitType,
  { icon: LucideIcon; labelKey: string; tone: string }
> = {
  project: {
    icon: FolderKanban,
    labelKey: "typeProject",
    tone: "bg-sky-50 text-sky-700",
  },
  person: {
    icon: UserRound,
    labelKey: "typePerson",
    tone: "bg-emerald-50 text-emerald-700",
  },
  communication: {
    icon: Mail,
    labelKey: "typeCorrespondence",
    tone: "bg-amber-50 text-amber-800",
  },
  file: {
    icon: FileText,
    labelKey: "typeFile",
    tone: "bg-violet-50 text-violet-700",
  },
  task: {
    icon: CheckSquare,
    labelKey: "typeTask",
    tone: "bg-rose-50 text-rose-700",
  },
};

export function SearchResultsList({
  items,
  onSelect,
  compact = false,
  activeIndex = -1,
}: {
  items: SearchHit[];
  onSelect?: (item: SearchHit) => void;
  compact?: boolean;
  activeIndex?: number;
}) {
  const { t } = useI18n();

  if (!items.length) {
    return <p className="px-3 py-6 text-center text-sm text-muted-foreground">{t("common", "noResults")}</p>;
  }

  return (
    <ul className={cn("divide-y", compact ? "" : "rounded-lg border")}>
      {items.map((item, index) => {
        const meta = TYPE_META[item.type] || TYPE_META.file;
        const Icon = meta.icon;
        return (
          <li key={`${item.type}-${item.id}`}>
            <Link
              href={item.href}
              onClick={() => onSelect?.(item)}
              className={cn(
                "flex items-start gap-3 px-3 transition-colors hover:bg-muted/50",
                compact ? "py-2.5" : "py-3",
                activeIndex === index && "bg-muted/70"
              )}
            >
              <span className={cn("mt-0.5 rounded-md p-1.5", meta.tone)}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium text-foreground">{item.title}</span>
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    {t("search", meta.labelKey)}
                  </span>
                </span>
                {item.subtitle ? (
                  <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                    {item.subtitle}
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
