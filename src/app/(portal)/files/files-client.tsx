"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Download,
  File,
  FileSpreadsheet,
  FileText,
  ChevronDown,
  ChevronUp,
  Upload,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { mapApiPortalFile, type ApiPortalFileRaw } from "@/lib/api-mappers";
import { portalApi } from "@/lib/portal-client";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { PortalFile, Project } from "@/types";

const typeIcons: Record<string, typeof File> = {
  pdf: FileText,
  docx: FileText,
  xlsx: FileSpreadsheet,
  zip: File,
};

export function FilesClient({
  files: initialFiles,
  projects,
}: {
  files: PortalFile[];
  projects: Project[];
}) {
  const { t } = useI18n();
  const [files, setFiles] = useState(initialFiles);
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [versionOpen, setVersionOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<PortalFile | null>(null);
  const [versionFile, setVersionFile] = useState<PortalFile | null>(null);
  const [versionNote, setVersionNote] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editProjectId, setEditProjectId] = useState("");
  const [uploading, setUploading] = useState(false);
  const versionInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return files.filter((f) => {
      const general = !f.project_id;
      const matchesProject =
        !projectFilter ||
        (projectFilter === "0" ? general : f.project_id === Number(projectFilter));
      const matchesSearch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        (f.project_name || "").toLowerCase().includes(q) ||
        (general && "genel dosyalar".includes(q)) ||
        (f.type || "").toLowerCase().includes(q);
      return matchesProject && matchesSearch;
    });
  }, [files, search, projectFilter]);

  const grouped = useMemo(() => {
    const groups = groupFiles(filtered);
    if ((projectFilter === "" || projectFilter === "0") && !groups.some((group) => group.id === 0)) {
      return [{ id: 0, name: "Genel Dosyalar", files: [] }, ...groups];
    }
    return groups;
  }, [filtered, projectFilter]);

  const handleDownload = async (file: PortalFile, version?: number) => {
    try {
      await portalApi.downloadFile(file.id, version);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "İndirme başarısız");
    }
  };

  const openEdit = (file: PortalFile) => {
    setEditingFile(file);
    setEditTitle(file.name);
    setEditProjectId(file.project_id ? String(file.project_id) : "");
    setEditOpen(true);
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFile) return;
    setUploading(true);
    try {
      const result = await portalApi.updateFile(editingFile.id, {
        title: editTitle.trim(),
        project_id: editProjectId ? Number(editProjectId) : null,
      });
      const updated = mapApiPortalFile(result.file as ApiPortalFileRaw);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === editingFile.id
            ? {
                ...f,
                ...updated,
                name: updated.name || editTitle.trim(),
                project_id: editProjectId ? Number(editProjectId) : null,
                project_name: projects.find((p) => p.id === Number(editProjectId))?.name || null,
              }
            : f
        )
      );
      setEditOpen(false);
      toast.success("Dosya güncellendi");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Güncellenemedi");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (file: PortalFile) => {
    if (!window.confirm(`"${file.name}" silinsin mi?`)) return;
    try {
      await portalApi.deleteFile(file.id);
      setFiles((prev) => prev.filter((f) => f.id !== file.id));
      toast.success("Dosya silindi");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Silinemedi");
    }
  };

  const openVersionUpload = (file: PortalFile) => {
    setVersionFile(file);
    setVersionNote("");
    if (versionInputRef.current) versionInputRef.current.value = "";
    setVersionOpen(true);
  };

  const handleVersionUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!versionFile) return;
    const file = versionInputRef.current?.files?.[0];
    if (!file) {
      toast.error("Dosya seçin");
      return;
    }
    if (!versionNote.trim()) {
      toast.error("Sürüm notu gereklidir");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("note", versionNote.trim());
      const result = await portalApi.uploadFileVersion(versionFile.id, formData);
      const updated = mapApiPortalFile(result.file as ApiPortalFileRaw);
      setFiles((prev) => prev.map((f) => (f.id === versionFile.id ? updated : f)));
      setVersionOpen(false);
      setVersionNote("");
      toast.success("Yeni sürüm yüklendi");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Yüklenemedi");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("files", "title")} subtitle={t("files", "subtitle")} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder={t("common", "search")} />
        <Select
          className="w-full sm:w-64"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
        >
          <option value="">Tüm projeler</option>
          <option value="0">Genel Dosyalar</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-8">
        {grouped.map((group) => (
          <div key={group.id}>
            <h2 className="mb-4 text-xl font-semibold">
              {t("files", "project")}:{" "}
              {group.id ? (
                <Link href={`/projects/${group.id}`} className="text-primary hover:underline">
                  {group.name}
                </Link>
              ) : (
                group.name
              )}
            </h2>
            {group.files.length === 0 ? (
              <p className="text-sm text-muted-foreground">Henüz genel dosya yok.</p>
            ) : (
              <div className="space-y-3">
                {group.files.map((file) => {
          const Icon = typeIcons[file.type] || File;
          const isExpanded = expanded === file.id;
          const latest = file.versions[0];
          const versionLabel = file.current_version || latest?.version || 1;
          return (
            <div key={file.id} className="overflow-hidden rounded-lg border shadow-sm">
              <div className="flex items-center gap-4 p-4">
                <button
                  type="button"
                  className="flex flex-1 items-center gap-4 text-left transition-colors hover:opacity-80"
                  onClick={() => setExpanded(isExpanded ? null : file.id)}
                >
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">
                      {file.name}
                      <Badge variant="outline" className="ml-2 align-middle">
                        v{versionLabel}
                      </Badge>
                    </p>
                    <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline">{(file.type || "file").toUpperCase()}</Badge>
                      {file.project_name && (
                        <span>
                          {t("files", "project")}:{" "}
                          {file.project_id ? (
                            <Link
                              href={`/projects/${file.project_id}`}
                              className="hover:text-primary"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {file.project_name}
                            </Link>
                          ) : (
                            file.project_name
                          )}
                        </span>
                      )}
                      <span>
                        {file.versions.length} {t("files", "versions")}
                      </span>
                    </div>
                  </div>
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    {formatDate(file.updated_at)}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" />
                  )}
                </button>
                <div className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(file)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => handleDelete(file)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  {latest && (
                    <Button variant="outline" size="sm" onClick={() => handleDownload(file)}>
                      <Download className="mr-1 h-4 w-4" />
                      Son sürümü indir
                    </Button>
                  )}
                </div>
              </div>
              {isExpanded && (
                <div className="border-t bg-muted/20 px-4 py-3">
                  <div className="mb-3 flex justify-end">
                    <Button variant="outline" size="sm" onClick={() => openVersionUpload(file)}>
                      <Upload className="mr-1 h-4 w-4" />
                      Yeni Sürüm
                    </Button>
                  </div>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-muted-foreground">
                        <th className="py-1 text-left">{t("files", "version")}</th>
                        <th className="py-1 text-left">{t("files", "uploadedBy")}</th>
                        <th className="py-1 text-left">Not</th>
                        <th className="py-1 text-left">{t("files", "size")}</th>
                        <th className="py-1 text-left">Tarih</th>
                        <th className="py-1 text-right" />
                      </tr>
                    </thead>
                    <tbody>
                      {file.versions.map((v) => (
                        <tr key={v.version} className="border-t border-muted">
                          <td className="py-2">
                            v{v.version}
                            {v.is_current ? (
                              <span className="ml-1 text-[10px] uppercase text-primary">güncel</span>
                            ) : null}
                          </td>
                          <td className="py-2">{v.uploaded_by}</td>
                          <td className="max-w-xs whitespace-pre-wrap py-2">{v.note || "—"}</td>
                          <td className="py-2">{v.size}</td>
                          <td className="py-2">{formatDate(v.uploaded_at)}</td>
                          <td className="py-2 text-right">
                            <Button variant="ghost" size="sm" onClick={() => handleDownload(file, v.version)}>
                              <Download className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
                })}
              </div>
            )}
          </div>
        ))}
        {grouped.length === 0 && (
          <p className="py-12 text-center text-muted-foreground">{t("common", "noResults")}</p>
        )}
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dosya Düzenle</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "title")}</Label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "project")}</Label>
              <Select value={editProjectId} onChange={(e) => setEditProjectId(e.target.value)}>
                <option value="">Genel Dosyalar</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={uploading}>
                {uploading ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={versionOpen} onOpenChange={setVersionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Sürüm Yükle</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleVersionUpload} className="space-y-4">
            <p className="text-sm text-muted-foreground">{versionFile?.name}</p>
            <div className="space-y-2">
              <Label>{t("fields", "file")} *</Label>
              <Input ref={versionInputRef} type="file" required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "versionNote")} *</Label>
              <Textarea
                value={versionNote}
                onChange={(e) => setVersionNote(e.target.value)}
                required
                placeholder="Bu sürümde neler değişti?"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setVersionOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={uploading}>
                {uploading ? "Yükleniyor..." : "Yükle"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function groupFiles(files: PortalFile[]): { id: number; name: string; files: PortalFile[] }[] {
  const groups = new Map<number, { id: number; name: string; files: PortalFile[] }>();
  for (const file of files) {
    const id = file.project_id ? Number(file.project_id) : 0;
    const existing = groups.get(id);
    if (existing) {
      existing.files.push(file);
      continue;
    }
    groups.set(id, {
      id,
      name: id === 0 ? "Genel Dosyalar" : file.project_name || `Proje ${id}`,
      files: [file],
    });
  }

  return Array.from(groups.values()).sort((a, b) => {
    if (a.id === 0) return -1;
    if (b.id === 0) return 1;
    return a.name.localeCompare(b.name, "tr");
  });
}
