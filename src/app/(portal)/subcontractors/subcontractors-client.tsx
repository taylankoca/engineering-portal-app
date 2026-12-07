"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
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
import { PhoneInput } from "@/components/ui/phone-input";
import { Textarea } from "@/components/ui/textarea";
import { portalApi } from "@/lib/portal-client";
import { usePortalAccess } from "@/components/layout/access-context";
import type { Subcontractor } from "@/types";

type FormState = {
  name: string;
  company: string;
  expertise: string;
  phone: string;
  email: string;
  tax_no: string;
  address: string;
};

const emptyForm = (): FormState => ({
  name: "",
  company: "",
  expertise: "",
  phone: "",
  email: "",
  tax_no: "",
  address: "",
});

export function SubcontractorsClient({ items: initialItems }: { items: Subcontractor[] }) {
  const { t } = useI18n();
  const [items, setItems] = useState(initialItems);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Subcontractor | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const { canManageSubcontractors } = usePortalAccess();

  const openEdit = (item: Subcontractor) => {
    setEditing(item);
    setForm({
      name: item.name || "",
      company: item.company || "",
      expertise: item.expertise || "",
      phone: item.phone || "",
      email: item.email || "",
      tax_no: item.tax_no || "",
      address: item.address || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company.trim() && !form.name.trim()) {
      toast.error(t("subcontractors", "nameRequired"));
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim() || undefined,
        company: form.company.trim() || undefined,
        expertise: form.expertise.trim() || undefined,
        phone: form.phone.trim() || undefined,
        email: form.email.trim() || undefined,
        tax_no: form.tax_no.trim() || undefined,
        address: form.address.trim() || undefined,
      };
      if (editing) {
        const result = await portalApi.updateSubcontractor(editing.id, payload);
        const updated = result.subcontractor as Subcontractor;
        setItems((prev) => prev.map((i) => (i.id === editing.id ? { ...i, ...updated } : i)));
        toast.success(t("subcontractors", "updated"));
      } else {
        const result = await portalApi.createSubcontractor(payload);
        const created = result.subcontractor as Subcontractor;
        setItems((prev) => [created, ...prev]);
        toast.success(t("subcontractors", "created"));
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Subcontractor) => {
    const label = item.company || item.name || `#${item.id}`;
    const linked = item.project_count
      ? ` ${t("subcontractors", "linkedProjects", { count: item.project_count })}`
      : "";
    if (!window.confirm(`${t("subcontractors", "deleteFromGuide", { name: label })}${linked}`)) return;
    try {
      await portalApi.deleteSubcontractor(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success(t("subcontractors", "deleted"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("subcontractors", "title")} subtitle={t("subcontractors", "subtitle")}>
        {canManageSubcontractors ? (
          <Button
            onClick={() => {
              setEditing(null);
              setForm(emptyForm());
              setDialogOpen(true);
            }}
          >
            <Plus className="mr-1 h-4 w-4" />
            {t("subcontractors", "new")}
          </Button>
        ) : null}
      </PageHeader>

      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left">Firma</th>
              <th className="px-4 py-3 text-left">{t("fields", "expertise")}</th>
              <th className="px-4 py-3 text-left">Telefon</th>
              <th className="px-4 py-3 text-left">E-posta</th>
              {canManageSubcontractors ? <th className="px-4 py-3 text-right">{t("common", "actions")}</th> : null}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{item.company || item.name || "—"}</td>
                <td className="px-4 py-3">
                  {item.expertise ? <Badge variant="outline">{item.expertise}</Badge> : "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{item.phone || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{item.email || "—"}</td>
                {canManageSubcontractors ? (
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(item)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDelete(item)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">{t("subcontractors", "empty")}</p>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? t("subcontractors", "edit") : t("subcontractors", "new")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{t("fields", "name")}</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>{t("fields", "company")}</Label>
                <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "expertise")}</Label>
              <Input value={form.expertise} onChange={(e) => setForm({ ...form, expertise: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{t("fields", "phone")}</Label>
                <PhoneInput
                  value={form.phone}
                  onChange={(phone) => setForm({ ...form, phone })}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("fields", "email")}</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "taxNo")}</Label>
              <Input value={form.tax_no} onChange={(e) => setForm({ ...form, tax_no: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "address")}</Label>
              <Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? t("common", "saving") : t("common", "save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
