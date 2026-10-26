"use client";

import Link from "next/link";
import { useState } from "react";
import { FileText, Plus, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { portalApi } from "@/lib/portal-client";
import { localizedFormTitle } from "@/lib/form-labels";
import { useI18n } from "@/i18n/context";
import type { FormSummary } from "@/types";

export function FormsClient({
  forms: initialForms,
  canManage,
}: {
  forms: FormSummary[];
  canManage: boolean;
}) {
  const { t } = useI18n();
  const [forms, setForms] = useState(initialForms);
  const [createOpen, setCreateOpen] = useState(false);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) {
      toast.error(t("forms", "codeTitleRequired"));
      return;
    }
    setSaving(true);
    try {
      const result = await portalApi.createForm({
        code: code.trim(),
        title: title.trim(),
        description: description.trim() || undefined,
      });
      const created = result.form as FormSummary;
      setForms((prev) => [...prev, created]);
      setCreateOpen(false);
      setCode("");
      setTitle("");
      setDescription("");
      toast.success(t("forms", "created"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("forms", "createFailed"));
    } finally {
      setSaving(false);
    }
  };

  const FormGrid = () => (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      {forms.length === 0 && (
        <p className="col-span-full text-sm text-muted-foreground">{t("common", "noResults")}</p>
      )}
      {forms.map((form) => (
        <div
          key={form.id}
          className="group flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
        >
          <div className="flex h-32 items-center justify-center bg-primary transition-colors group-hover:bg-primary/90">
            <FileText className="h-12 w-12 text-white/50" />
          </div>
          <div className="flex flex-1 flex-col space-y-2 p-4">
            <h3 className="font-bold">{localizedFormTitle(form.code, form.title, t)}</h3>
            <p className="line-clamp-2 flex-1 text-xs text-muted-foreground">
              {form.description}
            </p>
            {form.requires_approval && (
              <Badge variant="warning" className="w-fit text-[10px]">
                Onay gerekli
              </Badge>
            )}
            <Button asChild className="mt-2 w-full" size="sm">
              <Link href={`/forms/${form.code}`}>
                {form.can_submit ? t("forms", "fill") : t("forms", "view")}
              </Link>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );

  if (!canManage) {
    return (
      <div className="space-y-6">
        <PageHeader title={t("forms", "title")} subtitle={t("forms", "subtitle")} />
        <FormGrid />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("forms", "title")} subtitle={t("forms", "subtitle")} />

      <Tabs defaultValue="forms">
        <TabsList>
          <TabsTrigger value="forms">{t("forms", "title")}</TabsTrigger>
          <TabsTrigger value="admin">
            <Settings2 className="mr-1 h-4 w-4" />
            {t("forms", "admin")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="forms" className="mt-6">
          <FormGrid />
        </TabsContent>

        <TabsContent value="admin" className="mt-6 space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-1 h-4 w-4" />
              {t("forms", "createForm")}
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">Kod</th>
                  <th className="px-4 py-3 text-left">{t("fields", "title")}</th>
                  <th className="px-4 py-3 text-right">{t("common", "actions")}</th>
                </tr>
              </thead>
              <tbody>
                {forms.map((form) => (
                  <tr key={form.id} className="border-b">
                    <td className="px-4 py-3 font-mono text-xs">{form.code}</td>
                    <td className="px-4 py-3">{localizedFormTitle(form.code, form.title, t)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/forms/${form.code}`}>{t("forms", "edit")}</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("forms", "createForm")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "code")} *</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="izin-formu" required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "title")} *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "description")}</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? t("common", "loading") : t("common", "save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
