"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { portalApi } from "@/lib/portal-client";
import { useI18n } from "@/i18n/context";
import type { SearchResults } from "@/types";

export function SearchClient({ initialQuery }: { initialQuery: string }) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q") || initialQuery;
    setQuery(q);
    if (!q.trim()) {
      setResults(null);
      return;
    }
    setLoading(true);
    portalApi
      .search({ q: q.trim() })
      .then((res) => setResults((res.results || res) as SearchResults))
      .catch(() => setResults({}))
      .finally(() => setLoading(false));
  }, [searchParams, initialQuery]);

  const hasResults =
    results &&
    ((results.projects?.length ?? 0) +
      (results.users?.length ?? 0) +
      (results.files?.length ?? 0) +
      (results.communications?.length ?? 0) +
      (results.tasks?.length ?? 0) >
      0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("search", "title")}
        subtitle={query ? `"${query}" ${t("search", "resultsFor")}` : t("search", "subtitle")}
      />

      {loading && <p className="text-muted-foreground">{t("common", "loading")}</p>}

      {!loading && query && !hasResults && (
        <p className="text-muted-foreground">{t("common", "noResults")}</p>
      )}

      {results && (results.projects?.length ?? 0) > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">{t("nav", "projects")}</h3>
          <ul className="divide-y rounded-lg border">
            {results.projects!.map((p) => (
              <li key={p.id} className="px-4 py-3 hover:bg-muted/30">
                <Link href={`/projects/${p.id}`} className="font-medium hover:text-primary">
                  {p.name}
                </Link>
                {p.client && <p className="text-sm text-muted-foreground">{p.client}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {results && (results.users?.length ?? 0) > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">{t("nav", "people")}</h3>
          <ul className="divide-y rounded-lg border">
            {results.users!.map((u) => (
              <li key={u.id} className="px-4 py-3 hover:bg-muted/30">
                <Link href={`/people/${u.id}`} className="font-medium hover:text-primary">
                  {u.first_name} {u.last_name}
                </Link>
                <p className="text-sm text-muted-foreground">{u.email}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {results && (results.files?.length ?? 0) > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">{t("nav", "files")}</h3>
          <ul className="divide-y rounded-lg border">
            {results.files!.map((f) => (
              <li key={f.id} className="flex items-center gap-2 px-4 py-3 hover:bg-muted/30">
                <Link href="/files" className="font-medium hover:text-primary">
                  {f.name}
                </Link>
                <Badge variant="outline">{(f.type || "file").toUpperCase()}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      {results && (results.communications?.length ?? 0) > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">{t("nav", "correspondence")}</h3>
          <ul className="divide-y rounded-lg border">
            {results.communications!.map((c) => (
              <li key={c.id} className="px-4 py-3 hover:bg-muted/30">
                <Link href="/correspondence" className="font-medium hover:text-primary">
                  {c.subject}
                </Link>
                <p className="text-sm text-muted-foreground">{c.institution}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {results && (results.tasks?.length ?? 0) > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">{t("nav", "tasks")}</h3>
          <ul className="divide-y rounded-lg border">
            {results.tasks!.map((task) => (
              <li key={task.id} className="px-4 py-3 hover:bg-muted/30">
                <Link href="/tasks" className="font-medium hover:text-primary">
                  {task.title}
                </Link>
                {task.project && (
                  <p className="text-sm text-muted-foreground">{task.project.name}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
