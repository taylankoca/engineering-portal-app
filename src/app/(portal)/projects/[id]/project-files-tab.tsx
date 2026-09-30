"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Download, File, FileSpreadsheet, FileText, Trash2, Upload } from "lucide-react";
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
}: {
  files: PortalFile[];
  projectId?: number;
}) {
  const { t } = useI18n();
  const [files, setFiles] = useState(initialFiles);
  const [versionFile, setVersionFile] = useState<PortalFile | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [versionNote, setVersionNote] = useState("");
  const versionInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleDownload = async (file: PortalFile, version?: number) => {
    try {
      await portalApi.downloadFile(file.id, version);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "İndirme başarısız");
    }
  };

  const handleDelete = async (file: PortalFile) => {
    if (!window.confirm(`"${file.name}" silinsin mi?`)) return;
    try {
      await portalApi.deleteFile(file.id);
      setFiles((prev) => prev.filter((f) => f.id !== file.id));
      toast.success("Dosya silindi");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Silinemedi");
    }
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
      setVersionFile(null);
      setVersionNote("");
      toast.success("Yeni sürüm yüklendi");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Yüklenemedi");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      {files.length === 0 && (
        <p className="text-muted-foreground">Bu projede dosya yok.</p>
      )}
      {files.map((file) => {
        const Icon = typeIcons[file.type] || File;
        const isExpanded = expanded === file.id;
        const latest = file.versions[0];
        const versionLabel = file.current_version || latest?.version || 1;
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
                    {file.versions.length > 0 && <span>{file.versions.length} sürüm</span>}
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" />
                )}
              </button>
              <div className="flex gap-1">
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
                  Sürüm
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDownload(file)}>
                  <Download className="mr-1 h-4 w-4" />
                  Son sürümü indir
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => handleDelete(file)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {isExpanded && (
              <div className="border-t bg-muted/20 px-4 py-3">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-muted-foreground">
                      <th className="py-1 text-left">Sürüm</th>
                      <th className="py-1 text-left">Yükleyen</th>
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
                            <span className="ml-1 text-[10px] uppercase text-primary">güncel</span>
                          ) : null}
                        </td>
                        <td className="py-2">{v.uploaded_by}</td>
                        <td className="max-w-xs whitespace-pre-wrap py-2">{v.note || "—"}</td>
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
              <Button type="button" variant="outline" onClick={() => setVersionFile(null)}>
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
