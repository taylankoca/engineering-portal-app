"use client";

import { useMemo, useState } from "react";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  InventoryDescription,
  InventoryEditorDialog,
  InventoryPhotoThumb,
} from "@/components/inventory/inventory-editor-dialog";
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

function itemOwnerId(item: InventoryItem): number | null {
  const id = item.user_id ?? item.user?.id;
  return typeof id === "number" ? id : id != null ? Number(id) : null;
}

export function InventoryClient({
  items: initialItems,
  canSeeAll,
}: {
  items: InventoryItem[];
  canSeeAll: boolean;
}) {
  const { t } = useI18n();
  const [items, setItems] = useState(() => filterDisplayInventories(initialItems));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [location, setLocation] = useState("");
  const [personId, setPersonId] = useState("");
  const { canEditRecords } = usePortalAccess();
  const locations = useMemo(() => {
    const labels = new Set<string>();
    items.forEach((item) => {
      const label = locationLabel(ownerLocation(item));
      if (label) labels.add(label);
    });
    return Array.from(labels).sort((a, b) => a.localeCompare(b, "tr"));
  }, [items]);
  const people = useMemo(() => {
    const map = new Map<number, string>();
    items.forEach((item) => {
      const id = itemOwnerId(item);
      if (id == null) return;
      const name = ownerName(item) || `#${id}`;
      if (!map.has(id)) map.set(id, name);
    });
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "tr"));
  }, [items]);
  const filtered = useMemo(
    () =>
      items.filter((item) => {
        if (!sameLocation(item, location)) return false;
        if (!personId) return true;
        return itemOwnerId(item) === Number(personId);
      }),
    [items, location, personId]
  );

  const canManageInventory = canEditRecords;

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setDialogOpen(true);
  };

  const handleSave = async (payload: { name: string; description: string; photo?: File }) => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", payload.name);
      formData.append("description", payload.description);
      if (payload.photo) formData.append("photo", payload.photo);

      if (editing) {
        const result = await portalApi.updateInventory(editing.id, formData);
        const updated = result.inventory as InventoryItem;
        setItems((prev) =>
          filterDisplayInventories(prev.map((i) => (i.id === editing.id ? { ...i, ...updated } : i)))
        );
        toast.success(t("inventory", "updated"));
      } else {
        const result = await portalApi.createInventory(formData);
        const created = result.inventory as InventoryItem;
        setItems((prev) => filterDisplayInventories([created, ...prev]));
        toast.success(t("inventory", "created"));
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: InventoryItem) => {
    if (!window.confirm(t("common", "deleteConfirmNamed", { name: item.name || "" }))) return;
    try {
      await portalApi.deleteInventory(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success(t("inventory", "deleted"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    }
  };

  const download = () => {
    downloadExcel(
      "envanter.xls",
      [t("fields", "name"), t("fields", "person"), t("fields", "location"), t("fields", "description")],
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
        title={t("inventory", "title")}
        subtitle={canSeeAll ? t("inventory", "subtitleAll") : t("inventory", "subtitleOwn")}
      >
        <div className="flex flex-wrap items-end gap-2">
          {canSeeAll ? (
            <div className="space-y-1">
              <Label className="text-xs">{t("fields", "person")}</Label>
              <Select className="w-56" value={personId} onChange={(event) => setPersonId(event.target.value)}>
                <option value="">{t("common", "allPeople")}</option>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}
          <div className="space-y-1">
            <Label className="text-xs">{t("fields", "location")}</Label>
            <Select className="w-56" value={location} onChange={(event) => setLocation(event.target.value)}>
              <option value="">{t("common", "allLocations")}</option>
              {locations.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <Button type="button" variant="outline" onClick={download}>
            <Download className="h-4 w-4" />
            {t("common", "exportExcel")}
          </Button>
          {canManageInventory ? (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              {t("common", "add")}
            </Button>
          ) : null}
        </div>
      </PageHeader>

      {filtered.length > 0 && (
        <div className="divide-y overflow-hidden rounded-lg border">
          {filtered.map((item) => (
            <div key={item.id} className="flex items-start gap-4 px-4 py-3">
              {item.photo_url ? (
                <InventoryPhotoThumb src={item.photo_url} alt={item.name || ""} />
              ) : null}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{item.name || "—"}</p>
                  <Badge variant="outline">#{item.id}</Badge>
                </div>
                <InventoryDescription value={item.description} />
                {ownerName(item) || ownerLocation(item) ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {[ownerName(item), locationLabel(ownerLocation(item))].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
              </div>
              {canManageInventory ? (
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
          {items.length === 0
            ? t("inventory", "empty")
            : personId || location
              ? t("inventory", "emptyFilter")
              : t("inventory", "empty")}
        </p>
      )}

      {canManageInventory ? (
        <InventoryEditorDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          editing={editing}
          saving={saving}
          onSave={handleSave}
        />
      ) : null}
    </div>
  );
}
