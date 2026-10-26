"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import {
  releasesNewestFirst,
  withRemoteReleases,
  type RemoteRelease,
  type ShownRelease,
} from "@/content/releases";
import { useI18n } from "@/i18n/context";
import { localeTag, type Locale } from "@/i18n/translations";
import { portalApi } from "@/lib/portal-client";
import { formatDate } from "@/lib/utils";

type RuntimeRow = {
  code: string;
  version: string | null;
  commit: string | null;
};

const PLUGIN_LABEL: Record<string, string> = {
  "Livstag.UserManager": "userManager",
  "Livstag.ProjectManager": "projectManager",
  "Livstag.FormManager": "formManager",
  "Livstag.EventManager": "eventManager",
};

function releaseAddress(id: string) {
  if (typeof window === "undefined") return `/version#${id}`;
  return `${window.location.origin}/version#${id}`;
}

export function VersionClient() {
  const { t, locale } = useI18n();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [runtime, setRuntime] = useState<{ plugins: RuntimeRow[]; theme: RuntimeRow | null } | null>(null);
  const [runtimeFailed, setRuntimeFailed] = useState(false);
  const [notes, setNotes] = useState<ShownRelease[]>(() => withRemoteReleases([]));
  const appCommit = process.env.NEXT_PUBLIC_APP_COMMIT || "";

  useEffect(() => {
    let cancelled = false;
    portalApi
      .getRuntime()
      .then((res) => {
        if (cancelled) return;
        setRuntime({ plugins: res.plugins || [], theme: res.theme || null });
      })
      .catch(() => {
        if (!cancelled) setRuntimeFailed(true);
      });
    portalApi
      .getReleases()
      .then((res) => {
        if (cancelled) return;
        setNotes(withRemoteReleases((res.releases || []) as RemoteRelease[]));
      })
      .catch(() => {
        if (!cancelled) setNotes(withRemoteReleases([]));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;
    const node = document.getElementById(id);
    if (node) node.scrollIntoView({ block: "start" });
  }, [from, to, notes]);

  const current = notes[0] || releasesNewestFirst()[0];

  const visible = useMemo(() => {
    return releasesNewestFirst(
      notes.filter((release) => {
        if (from && release.date < from) return false;
        if (to && release.date > to) return false;
        return true;
      })
    );
  }, [notes, from, to]);

  const copyAddress = async (id: string) => {
    try {
      await navigator.clipboard.writeText(releaseAddress(id));
      toast.success(t("about", "copied"));
    } catch {
      toast.error(t("about", "copyFailed"));
    }
  };

  const show = (value: string | null | undefined) => (value && value.trim() ? value : t("about", "unknown"));

  return (
    <div className="space-y-6">
      <PageHeader title={t("about", "title")} subtitle={t("about", "subtitle")}>
        <div className="flex flex-wrap items-end justify-end gap-2">
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            {t("about", "from")}
            <DateInput value={from} onChange={(event) => setFrom(event.target.value)} className="h-9 w-40" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            {t("about", "to")}
            <DateInput value={to} onChange={(event) => setTo(event.target.value)} className="h-9 w-40" />
          </label>
          <Button type="button" variant="outline" className="h-9" onClick={() => { setFrom(""); setTo(""); }} disabled={!from && !to}>
            {t("about", "clear")}
          </Button>
        </div>
      </PageHeader>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="text-sm font-semibold">{t("about", "running")}</h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">{t("about", "app")}</dt>
            <dd className="text-sm">
              {t("about", "releaseNo")} {current?.id}
              <span className="text-muted-foreground"> · {t("about", "commit")} {show(appCommit)}</span>
            </dd>
          </div>
          {(runtime?.plugins || []).map((plugin) => (
            <div key={plugin.code}>
              <dt className="text-xs text-muted-foreground">
                {t("about", PLUGIN_LABEL[plugin.code] || "version")}
              </dt>
              <dd className="text-sm">
                {t("about", "version")} {show(plugin.version)}
                <span className="text-muted-foreground"> · {t("about", "commit")} {show(plugin.commit)}</span>
              </dd>
            </div>
          ))}
          {runtime?.theme ? (
            <div>
              <dt className="text-xs text-muted-foreground">{t("about", "theme")}</dt>
              <dd className="text-sm">
                {t("about", "version")} {show(runtime.theme.version)}
                <span className="text-muted-foreground"> · {t("about", "commit")} {show(runtime.theme.commit)}</span>
              </dd>
            </div>
          ) : null}
        </dl>
        {runtimeFailed ? (
          <p className="mt-3 text-sm text-muted-foreground">{t("about", "pluginsUnavailable")}</p>
        ) : null}
      </section>

      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("about", "empty")}</p>
      ) : (
        <ol className="space-y-3">
          {visible.map((release) => (
            <li key={release.id} id={release.id} className="scroll-mt-20 rounded-lg border bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-sm font-semibold">{release.id}</p>
                  <h2 className="mt-1 text-base font-semibold">{text(release, "title", locale)}</h2>
                  <p className="text-xs text-muted-foreground">
                    {release.date ? formatDate(release.date, localeTag(locale)) : null}
                    {release.suggestedBy ? (
                      <span>
                        {release.date ? " · " : ""}
                        {t("about", "suggestedBy")}: {release.suggestedBy}
                      </span>
                    ) : null}
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => copyAddress(release.id)}>
                  <Copy className="mr-2 h-3.5 w-3.5" />
                  {t("about", "copy")}
                </Button>
              </div>
              <p className="mt-3 text-sm leading-6 text-foreground/90">{text(release, "body", locale)}</p>
              <p className="mt-2 break-all text-xs text-muted-foreground">
                {t("about", "address")}: /version#{release.id}
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function text(release: ShownRelease, field: "title" | "body", locale: Locale) {
  return release[field][locale] || release[field].tr;
}
