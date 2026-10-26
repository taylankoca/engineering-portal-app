"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SearchResultsList } from "@/components/search/search-results-list";
import { portalApi } from "@/lib/portal-client";
import { groupSearchHits, normalizeSearchHits } from "@/lib/search-hits";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { SearchHit, SearchHitType } from "@/types";

export function HeaderSearch({
  className,
  forceOpen,
}: {
  className?: string;
  forceOpen?: boolean;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setItems([]);
      setLoading(false);
      setActiveIndex(-1);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      portalApi
        .search({ q: trimmed, types: "projects,users,communications,files,tasks" })
        .then((res) => {
          if (cancelled) return;
          const next = normalizeSearchHits(res);
          setItems(next);
          setOpen(true);
          setActiveIndex(-1);
        })
        .catch(() => {
          if (!cancelled) setItems([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  const goToFullSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (activeIndex >= 0 && items[activeIndex]) {
      setOpen(false);
      router.push(items[activeIndex].href);
      return;
    }
    goToFullSearch();
  };

  const showPanel = open && query.trim().length >= 2;
  const grouped = groupSearchHits(items);

  const typeTitle = (type: SearchHitType) => {
    const keys: Record<SearchHitType, string> = {
      project: "typeProject",
      person: "typePerson",
      communication: "typeCorrespondence",
      file: "typeFile",
      task: "typeTask",
    };
    return t("search", keys[type]);
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative min-w-0 flex-1 md:max-w-md",
        forceOpen ? "flex" : "hidden md:block",
        className
      )}
    >
      <form onSubmit={handleSubmit} className="relative w-full">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="portal-search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (query.trim().length >= 2) setOpen(true);
          }}
          onKeyDown={(event) => {
            if (!showPanel || !items.length) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((current) => (current + 1) % items.length);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((current) => (current <= 0 ? items.length - 1 : current - 1));
            } else if (event.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder={t("search", "placeholder")}
          title={t("nav", "searchHint")}
          className="pl-9 pr-9"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            onClick={() => {
              setQuery("");
              setItems([]);
              setOpen(false);
            }}
            aria-label={t("projects", "resetFilter")}
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </form>

      {showPanel ? (
        <div
          id={listId}
          className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-50 overflow-hidden rounded-lg border bg-popover shadow-lg"
        >
          <div className="flex items-center justify-between border-b px-3 py-2 text-xs text-muted-foreground">
            <span>{loading ? t("common", "loading") : t("search", "liveHint")}</span>
            <button
              type="button"
              className="font-medium text-primary hover:underline"
              onClick={goToFullSearch}
            >
              {t("search", "viewAll")}
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {!loading && items.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                {t("common", "noResults")}
              </p>
            ) : (
              <div className="divide-y">
                {grouped.map((group) => {
                  const offset = items.findIndex((item) => item.type === group.type);
                  return (
                    <div key={group.type}>
                      <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {typeTitle(group.type)}
                      </div>
                      <SearchResultsList
                        items={group.items}
                        compact
                        activeIndex={
                          activeIndex >= offset && activeIndex < offset + group.items.length
                            ? activeIndex - offset
                            : -1
                        }
                        onSelect={() => setOpen(false)}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
