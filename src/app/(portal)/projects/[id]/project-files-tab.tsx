"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  File,
  FileSpreadsheet,
  FileText,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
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
import { Textarea } from "@/components/ui/textarea";
import { mapApiPortalFile, type ApiPortalFileRaw } from "@/lib/api-mappers";
import { isPreviewableFile } from "@/lib/file-preview";
import { portalApi } from "@/lib/portal-client";
import { formatDate } from "@/lib/utils";
import type { PortalFile } from "@/types";

const typeIcons: Record<string, typeof File> = {
  pdf: FileText,
  docx: FileText,
  xlsx: FileSpreadsheet,
  zip: File,
};

export function ProjectFilesTab({
  files: initialFiles,
  projectId,
}: {
  files: PortalFile[];
  projectId?: number;
}) {
  const { t } = useI18n();
  const [files, setFiles] = useState(initialFiles);
  const [versionFile, setVersionFile] = useState<PortalFile | null>(null);
  const [editingFile, setEditingFile] = useState<PortalFile | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [versionNote, setVersionNote] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newNote, setNewNote] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const versionInputRef = useRef<HTMLInputElement>(null);
  const newFileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleDownload = async (file: PortalFile, version?: number) => {
    setBusyId(file.id);
    try {
      await portalApi.downloadFile(file.id, version);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("correspondence", "downloadFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const handleView = async (file: PortalFile, version?: number) => {
    if (!isPreviewableFile(file)) {
      toast.error(t("correspondence", "viewFailed"));
      return;
    }
    const preview = window.open("", "_blank");
    if (!preview) {
      toast.error(t("correspondence", "viewBlocked"));
      return;
    }
    setBusyId(file.id);
    try {
      preview.document.title = t("correspondence", "viewInline");
      await portalApi.viewFile(file.id, version, preview);
    } catch (error) {
      if (!preview.closed) preview.close();
      toast.error(error instanceof Error ? error.message : t("correspondence", "viewFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (file: PortalFile) => {
    if (!window.confirm(`"${file.name}" silinsin mi?`)) return;
    try {
      await portalApi.deleteFile(file.id);
      setFiles((prev) => prev.filter((f) => f.id !== file.id));
      toast.success(t("files", "deletedToast"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFile) return;
    setUploading(true);
    try {
      const result = await portalApi.updateFile(editingFile.id, { title: editTitle.trim() });
      const updated = mapApiPortalFile(result.file as ApiPortalFileRaw);
      setFiles((prev) => prev.map((f) => (f.id === editingFile.id ? { ...f, ...updated } : f)));
      setEditingFile(null);
      toast.success(t("files", "updatedToast"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "updateFailed"));
    } finally {
      setUploading(false);
    }
  };

  const handleNewUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;
    const file = newFileInputRef.current?.files?.[0];
    if (!file) {
      toast.error(t("files", "selectFile"));
      return;
    }
    const title = newTitle.trim() || file.name;
    if (!newNote.trim()) {
      toast.error(t("files", "versionNoteRequired"));
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("project_id", String(projectId));
      formData.append("title", title);
      formData.append("name", title);
      formData.append("note", newNote.trim());
      formData.append("file", file);
      const result = await portalApi.uploadFile(formData);
      const created = mapApiPortalFile(result.file as ApiPortalFileRaw);
      setFiles((prev) => [created, ...prev]);
      setNewTitle("");
      setNewNote("");
      if (newFileInputRef.current) newFileInputRef.current.value = "";
      toast.success(t("projects", "fileUploaded"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("files", "uploadFailed"));
    } finally {
      setUploading(false);
    }
  };

  const handleVersionUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!versionFile) return;
    const file = versionInputRef.current?.files?.[0];
    if (!file) {
      toast.error(t("files", "selectFile"));
      return;
    }
    if (!versionNote.trim()) {
      toast.error(t("files", "versionNoteRequired"));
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
      setVersionFile(null);
      setVersionNote("");
      toast.success(t("files", "versionUploaded"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("files", "uploadFailed"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {projectId ? (
        <form onSubmit={handleNewUpload} className="space-y-3 rounded-lg border p-4">
          <p className="text-sm font-medium">{t("common", "upload")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("fields", "name")}</Label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={t("projects", "fileName")}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "file")} *</Label>
              <Input ref={newFileInputRef} type="file" required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>{t("fields", "versionNote")} *</Label>
              <Textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                required
                placeholder={t("projects", "shortUploadNote")}
                rows={2}
              />
            </div>
          </div>
          <Button type="submit" disabled={uploading}>
            <Upload className="mr-1 h-4 w-4" />
            {uploading ? t("files", "uploading") : t("common", "upload")}
          </Button>
        </form>
      ) : null}

      {files.length === 0 && (
        <p className="text-muted-foreground">Bu projede dosya yok.</p>
      )}
      {files.map((file) => {
        const Icon = typeIcons[file.type] || File;
        const isExpanded = expanded === file.id;
        const latest = file.versions[0];
        const versionLabel = file.current_version || latest?.version || 1;
        const canManage = Boolean(file.can_manage);
        const canVersion = Boolean(file.can_upload_version ?? file.can_manage);
        const previewable = isPreviewableFile(file);
        return (
          <div key={file.id} className="overflow-hidden rounded-lg border">
            <div className="flex items-center gap-4 p-4">
              <button
                type="button"
                className="flex flex-1 items-center gap-4 text-left"
                onClick={() => setExpanded(isExpanded ? null : file.id)}
              >
                <div className="rounded-lg bg-primary/10 p-2">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">
                    {file.name}
                    <Badge variant="outline" className="ml-2 align-middle">
                      v{versionLabel}
                    </Badge>
                  </p>
                  <div className="mt-1 flex gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline">{(file.type || "file").toUpperCase()}</Badge>
                    <span>{formatDate(file.updated_at)}</span>
                    {file.versions.length > 0 && (
                      <span>{t("files", "versionCount", { count: file.versions.length })}</span>
                    )}
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" />
                )}
              </button>
              <div className="flex flex-wrap gap-1">
                {canVersion ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVersionFile(file);
                      setVersionNote("");
                      if (versionInputRef.current) versionInputRef.current.value = "";
                    }}
                  >
                    <Upload className="mr-1 h-4 w-4" />
                    {t("files", "version")}
                  </Button>
                ) : null}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busyId === file.id}
                  onClick={() => handleDownload(file)}
                >
                  <Download className="mr-1 h-4 w-4" />
                  {t("correspondence", "download")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busyId === file.id || !previewable}
                  onClick={() => handleView(file)}
                >
                  <Eye className="mr-1 h-4 w-4" />
                  {t("correspondence", "viewInline")}
                </Button>
                {canManage ? (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        setEditingFile(file);
                        setEditTitle(file.name || "");
                      }}
                    >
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
                  </>
                ) : null}
              </div>
            </div>
            {isExpanded && (
              <div className="border-t bg-muted/20 px-4 py-3">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-muted-foreground">
                      <th className="py-1 text-left">{t("files", "version")}</th>
                      <th className="py-1 text-left">{t("files", "uploadedBy")}</th>
                      <th className="py-1 text-left">Not</th>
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
                            <span className="ml-1 text-[10px] uppercase text-primary">{t("files", "current")}</span>
                          ) : null}
                        </td>
                        <td className="py-2">{v.uploaded_by}</td>
                        <td className="max-w-xs whitespace-pre-wrap py-2">{v.note || "—"}</td>
                        <td className="py-2">{formatDate(v.uploaded_at)}</td>
                        <td className="py-2 text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={busyId === file.id}
                              title={t("correspondence", "download")}
                              onClick={() => handleDownload(file, v.version)}
                            >
                              <Download className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={busyId === file.id || !previewable}
                              title={t("correspondence", "viewInline")}
                              onClick={() => handleView(file, v.version)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                          </div>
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

      <Dialog
        open={Boolean(versionFile)}
        onOpenChange={(open) => {
          if (!open) {
            setVersionFile(null);
            setVersionNote("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("files", "uploadVersion")}</DialogTitle>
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
                placeholder={t("files", "versionNotePh")}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setVersionFile(null)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={uploading}>
                {uploading ? t("files", "uploading") : t("common", "upload")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingFile)}
        onOpenChange={(open) => {
          if (!open) setEditingFile(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("files", "editFile")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "name")} *</Label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingFile(null)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={uploading}>
                {uploading ? t("common", "saving") : t("common", "save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
