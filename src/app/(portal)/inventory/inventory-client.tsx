"use client";

import { useMemo, useRef, useState } from "react";
import { Download, Pencil, Trash2 } from "lucide-react";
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
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { downloadExcel } from "@/lib/excel";
import { matchWorkLocation } from "@/lib/onboarding-constants";
import { portalApi } from "@/lib/portal-client";
import { filterDisplayInventories } from "@/lib/inventory-utils";
import { usePortalAccess } from "@/components/layout/access-context";
import type { InventoryItem } from "@/types";

function ownerName(item: InventoryItem): string {
  const user = item.user;
  if (!user) return "";
  return `${user.first_name || ""} ${user.last_name || ""}`.trim();
}

function ownerLocation(item: InventoryItem): string {
  return (item.user?.location || item.location || "").trim();
}

function locationLabel(value: string): string {
  return matchWorkLocation(value) || value;
}

function sameLocation(item: InventoryItem, selected: string): boolean {
  if (!selected) return true;
  const current = locationLabel(ownerLocation(item));
  return current.toLocaleLowerCase("tr-TR") === selected.toLocaleLowerCase("tr-TR");
}

export function InventoryClient({
  items: initialItems,
  canSeeAll,
}: {
  items: InventoryItem[];
  canSeeAll: boolean;
  viewerId: number | null;
}) {
  const { t } = useI18n();
  const [items, setItems] = useState(() => filterDisplayInventories(initialItems));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [location, setLocation] = useState("");
  const photoRef = useRef<HTMLInputElement>(null);
  const { canEditRecords } = usePortalAccess();
  const locations = useMemo(() => {
    const labels = new Set<string>();
    items.forEach((item) => {
      const label = locationLabel(ownerLocation(item));
      if (label) labels.add(label);
    });
    return Array.from(labels).sort((a, b) => a.localeCompare(b, "tr"));
  }, [items]);
  const filtered = useMemo(
    () => items.filter((item) => sameLocation(item, location)),
    [items, location]
  );

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setName(item.name || "");
    setDescription(item.description || "");
    if (photoRef.current) photoRef.current.value = "";
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      if (description.trim()) formData.append("description", description.trim());
      const photo = photoRef.current?.files?.[0];
      if (photo) formData.append("photo", photo);

      if (editing) {
        const result = await portalApi.updateInventory(editing.id, formData);
        const updated = result.inventory as InventoryItem;
        setItems((prev) => filterDisplayInventories(prev.map((i) => (i.id === editing.id ? { ...i, ...updated } : i))));
        toast.success("Envanter güncellendi");
      } else {
        const result = await portalApi.createInventory(formData);
        const created = result.inventory as InventoryItem;
        setItems((prev) => filterDisplayInventories([created, ...prev]));
        toast.success("Envanter kaydı eklendi");
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Kaydedilemedi");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: InventoryItem) => {
    if (!window.confirm(`"${item.name}" silinsin mi?`)) return;
    try {
      await portalApi.deleteInventory(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success("Envanter silindi");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Silinemedi");
    }
  };

  const canEdit = canEditRecords;

  const download = () => {
    downloadExcel(
      "envanter.xls",
      ["Ad", "Kişi", "Konum", "Açıklama"],
      filtered.map((item) => [
        item.name || "",
        ownerName(item),
        locationLabel(ownerLocation(item)),
        item.description || "",
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Envanter"
        subtitle={canSeeAll ? "Tüm envanter kayıtları" : "Kendi envanter kayıtlarınız"}
      >
        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <Label className="text-xs">{t("fields", "location")}</Label>
            <Select className="w-56" value={location} onChange={(event) => setLocation(event.target.value)}>
              <option value="">Tüm konumlar</option>
              {locations.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <Button type="button" variant="outline" onClick={download}>
            <Download className="h-4 w-4" />
            Excel
          </Button>
        </div>
      </PageHeader>

      {filtered.length > 0 && (
      <div className="divide-y overflow-hidden rounded-lg border">
        {filtered.map((item) => (
          <div key={item.id} className="flex items-center gap-4 px-4 py-3">
            {item.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.photo_url}
                alt={item.name || ""}
                className="h-14 w-14 shrink-0 rounded-md object-cover"
              />
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{item.name || "—"}</p>
                <Badge variant="outline">#{item.id}</Badge>
              </div>
              {item.description ? (
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              ) : null}
              {ownerName(item) || ownerLocation(item) ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {[ownerName(item), locationLabel(ownerLocation(item))].filter(Boolean).join(" · ")}
                </p>
              ) : null}
            </div>
            {canEdit ? (
              <div className="flex shrink-0 gap-1">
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
            ) : null}
          </div>
        ))}
      </div>
      )}
      {filtered.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">
          {items.length === 0 ? "Envanter kaydı bulunmuyor." : "Bu konumda envanter kaydı yok."}
        </p>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Envanter Düzenle" : "Yeni Envanter Kaydı"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "name")} *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "description")}</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "photo")}</Label>
              <Input ref={photoRef} type="file" accept="image/*" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
