"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  Paperclip,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
import { resolveCommunicationFiles } from "@/lib/communication-files";
import { portalApi } from "@/lib/portal-client";
import { useI18n } from "@/i18n/context";
import type { Communication } from "@/types";

type DirectionFilter = "all" | "incoming" | "outgoing";
type DateField = "date" | "document";

function dayKey(value?: string | null): string {
  if (!value) return "";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

const COMMTYPE_KEYS: Record<string, string> = {
  hakedis: "typeProgress",
  program: "typeSchedule",
  personel: "typePersonnel",
  teknik: "typeTechnical",
  gorus: "typeOpinion",
  diger: "typeOther",
};

interface CommunicationListProps {
  communications: Communication[];
  showProjectLink?: boolean;
  showFilters?: boolean;
  emptyMessage?: string;
  onEdit?: (communication: Communication) => void;
}

function FileFormatBadge({ extension }: { extension: string }) {
  if (!extension) return null;
  return (
    <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
      {extension}
    </span>
  );
}

function CommunicationCard({
  communication,
  showProjectLink,
  expanded,
  onToggle,
  onEdit,
}: {
  communication: Communication;
  showProjectLink: boolean;
  expanded: boolean;
  onToggle: () => void;
  onEdit?: (communication: Communication) => void;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState<"download" | "view" | null>(null);
  const c = communication;
  const { attachments } = resolveCommunicationFiles(c);

  const handleDownload = async (attachmentIndex?: number) => {
    setBusy("download");
    try {
      await portalApi.downloadCommunication(c.id, attachmentIndex);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("correspondence", "downloadFailed"));
    } finally {
      setBusy(null);
    }
  };

  const handleView = async (attachmentIndex?: number) => {
    const preview = window.open("", "_blank");
    if (!preview) {
      toast.error(t("correspondence", "viewBlocked"));
      return;
    }
    setBusy("view");
    try {
      preview.document.title = t("correspondence", "viewInline");
      await portalApi.viewCommunication(c.id, attachmentIndex, preview);
    } catch (error) {
      if (!preview.closed) preview.close();
      toast.error(error instanceof Error ? error.message : t("correspondence", "viewFailed"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="rounded-lg border bg-card p-4 transition-shadow hover:shadow-sm">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onToggle}
          className="mt-0.5 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-expanded={expanded}
          aria-label={expanded ? t("correspondence", "hideSummary") : t("correspondence", "showSummary")}
        >
          {expanded ? (
            <ChevronDown className="h-5 w-5" />
          ) : (
            <ChevronRight className="h-5 w-5" />
          )}
        </button>

        {c.direction === "incoming" ? (
          <ArrowDownLeft className="mt-1 h-5 w-5 shrink-0 text-blue-600" />
        ) : (
          <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-green-600" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="font-medium leading-snug">{c.subject}</p>
              <p className="text-sm text-muted-foreground">{c.institution}</p>
            </div>
            <Badge variant={c.direction === "incoming" ? "info" : "secondary"} className="shrink-0">
              {t("correspondence", c.direction)}
            </Badge>
          </div>

          <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
            {c.reference_no && (
              <div>
                <span className="font-medium text-foreground/70">{t("correspondence", "reference")}: </span>
                {c.reference_no}
              </div>
            )}
            <div>
              <span className="font-medium text-foreground/70">{t("correspondence", "date")}: </span>
              {formatDate(c.date)}
            </div>
            {c.document_at && (
              <div>
                <span className="font-medium text-foreground/70">{t("correspondence", "documentDate")}: </span>
                {formatDate(c.document_at)}
              </div>
            )}
            {c.commtype && (
              <div>
                <span className="font-medium text-foreground/70">{t("correspondence", "type")}: </span>
                {COMMTYPE_KEYS[c.commtype] ? t("correspondence", COMMTYPE_KEYS[c.commtype]) : c.commtype}
              </div>
            )}
          </div>

          {expanded && (
            <div className="mt-4 rounded-md border bg-muted/30 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("correspondence", "summary")}
                </p>
                {onEdit && (
                  <Button variant="ghost" size="sm" onClick={() => onEdit(c)}>
                    <Pencil className="mr-1 h-3.5 w-3.5" />
                    {t("common", "edit")}
                  </Button>
                )}
              </div>
              {c.summary ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{c.summary}</p>
              ) : (
                <p className="text-sm italic text-muted-foreground">{t("correspondence", "noSummary")}</p>
              )}
            </div>
          )}

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {showProjectLink && c.project && (
                <Link href={`/projects/${c.project.id}`} className="font-medium hover:text-primary">
                  {c.project.name}
                </Link>
              )}
              {attachments.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Paperclip className="h-3 w-3" />
                  {attachments.length} {t("correspondence", "attachments")}
                </span>
              )}
            </div>

            <div className="flex flex-col items-stretch gap-2 sm:items-end">
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy !== null}
                    onClick={() => handleDownload()}
                  >
                    <Download className="mr-1 h-3.5 w-3.5" />
                    {busy === "download" ? "..." : t("correspondence", "download")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy !== null}
                    onClick={() => handleView()}
                  >
                    <Eye className="mr-1 h-3.5 w-3.5" />
                    {busy === "view" ? "..." : t("correspondence", "viewInline")}
                  </Button>
                  {onEdit && !expanded && (
                    <Button variant="ghost" size="sm" onClick={() => onEdit(c)}>
                      <Pencil className="mr-1 h-3.5 w-3.5" />
                      {t("common", "edit")}
                    </Button>
                  )}
                </div>
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    {attachments.map((file, index) => (
                      <span key={`${file.filename}-${index}`} className="inline-flex flex-wrap gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-auto px-2.5 py-1.5 text-xs"
                          disabled={busy !== null}
                          onClick={() => handleDownload(index)}
                          title={file.filename}
                        >
                          <Download className="mr-1 h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{file.filename}</span>
                          <FileFormatBadge extension={file.extension} />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-auto px-2.5 py-1.5 text-xs"
                          disabled={busy !== null}
                          onClick={() => handleView(index)}
                          title={`${t("correspondence", "viewInline")}: ${file.filename}`}
                        >
                          <Eye className="mr-1 h-3.5 w-3.5 shrink-0" />
                          {t("correspondence", "viewInline")}
                        </Button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CommunicationList({
  communications,
  showProjectLink = true,
  showFilters = true,
  emptyMessage,
  onEdit,
}: CommunicationListProps) {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState<DirectionFilter>("all");
  const [dateField, setDateField] = useState<DateField>("date");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return communications.filter((c) => {
      const matchesDir = direction === "all" || c.direction === direction;
      const matchesSearch =
        !q ||
        c.subject.toLowerCase().includes(q) ||
        c.institution.toLowerCase().includes(q) ||
        (c.reference_no || "").toLowerCase().includes(q) ||
        (c.summary || "").toLowerCase().includes(q);
      const day = dayKey(dateField === "document" ? c.document_at : c.date);
      const matchesDate =
        (!dateFrom && !dateTo) ||
        (Boolean(day) && (!dateFrom || day >= dateFrom) && (!dateTo || day <= dateTo));
      return matchesDir && matchesSearch && matchesDate;
    });
  }, [communications, search, direction, dateField, dateFrom, dateTo]);

  const toggleExpanded = (id: number) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <SearchInput value={search} onChange={setSearch} placeholder={t("common", "search")} />
          <div className="flex gap-2">
            {(["all", "incoming", "outgoing"] as const).map((d) => (
              <Button
                key={d}
                variant={direction === d ? "default" : "outline"}
                size="sm"
                onClick={() => setDirection(d)}
              >
                {d === "all" ? t("common", "all") : t("correspondence", d)}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="space-y-1">
          <Label className="text-xs">{t("correspondence", "dateField")}</Label>
          <Select
            className="h-9 w-44"
            value={dateField}
            onChange={(event) => setDateField(event.target.value as DateField)}
          >
            <option value="date">{t("correspondence", "date")}</option>
            <option value="document">{t("correspondence", "documentDate")}</option>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">{t("correspondence", "dateFrom")}</Label>
          <Input
            type="date"
            className="h-9 w-40"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(event) => setDateFrom(event.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">{t("correspondence", "dateTo")}</Label>
          <Input
            type="date"
            className="h-9 w-40"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(event) => setDateTo(event.target.value)}
          />
        </div>
        {(dateFrom || dateTo) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setDateFrom("");
              setDateTo("");
            }}
          >
            {t("correspondence", "clearDates")}
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {filtered.map((c) => (
          <CommunicationCard
            key={c.id}
            communication={c}
            showProjectLink={showProjectLink}
            expanded={expandedIds.has(c.id)}
            onToggle={() => toggleExpanded(c.id)}
            onEdit={onEdit}
          />
        ))}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-muted-foreground">
            {emptyMessage || t("common", "noResults")}
          </p>
        )}
      </div>
    </div>
  );
}
