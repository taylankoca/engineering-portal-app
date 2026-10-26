"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { SearchResultsList } from "@/components/search/search-results-list";
import { Input } from "@/components/ui/input";
import { portalApi } from "@/lib/portal-client";
import { groupSearchHits, normalizeSearchHits } from "@/lib/search-hits";
import { useI18n } from "@/i18n/context";
import type { SearchHit, SearchHitType } from "@/types";

export function SearchClient({ initialQuery }: { initialQuery: string }) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [draft, setDraft] = useState(initialQuery);
  const [items, setItems] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q") || initialQuery;
    setQuery(q);
    setDraft(q);
    if (!q.trim() || q.trim().length < 2) {
      setItems([]);
      return;
    }
    setLoading(true);
    portalApi
      .search({ q: q.trim(), types: "projects,users,communications,files,tasks" })
      .then((res) => setItems(normalizeSearchHits(res)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [searchParams, initialQuery]);

  const grouped = useMemo(() => groupSearchHits(items), [items]);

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
    <div className="space-y-6">
      <PageHeader
        title={t("search", "title")}
        subtitle={query ? `"${query}" ${t("search", "resultsFor")}` : t("search", "subtitle")}
      />

      <form
        className="max-w-xl"
        onSubmit={(event) => {
          event.preventDefault();
          const next = draft.trim();
          window.history.replaceState(null, "", `/search?q=${encodeURIComponent(next)}`);
          setQuery(next);
          if (next.length < 2) {
            setItems([]);
            return;
          }
          setLoading(true);
          portalApi
            .search({ q: next, types: "projects,users,communications,files,tasks" })
            .then((res) => setItems(normalizeSearchHits(res)))
            .catch(() => setItems([]))
            .finally(() => setLoading(false));
        }}
      >
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t("search", "placeholder")}
          autoFocus
        />
      </form>

      {loading && <p className="text-muted-foreground">{t("common", "loading")}</p>}

      {!loading && query.trim().length >= 2 && items.length === 0 && (
        <p className="text-muted-foreground">{t("common", "noResults")}</p>
      )}

      {!loading &&
        grouped.map((group) => (
          <div key={group.type} className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {typeTitle(group.type)}
            </h3>
            <SearchResultsList items={group.items} />
          </div>
        ))}
    </div>
  );
}
