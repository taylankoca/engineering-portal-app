"use client";

import { useMemo, useRef, useState } from "react";
import { Plus, Minus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { canonicalProjectStatus } from "@/lib/project-status";
import { portalApi } from "@/lib/portal-client";
import { getInitials } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { Project, Unit, User } from "@/types";

function UnitMemberAdd({
  unitId,
  users,
  unitUserIds,
  onAdded,
}: {
  unitId: number;
  users: User[];
  unitUserIds: number[];
  onAdded: (unit: Unit) => void;
}) {
  const [userId, setUserId] = useState("");
  const [adding, setAdding] = useState(false);
  const available = users.filter((u) => !unitUserIds.includes(u.id));

  const handleAdd = async () => {
    if (!userId) return;
    setAdding(true);
    try {
      const result = await portalApi.addUnitMember(unitId, { user_id: Number(userId) });
      onAdded(result.unit as Unit);
      setUserId("");
      toast.success("Üye eklendi");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Eklenemedi");
    } finally {
      setAdding(false);
    }
  };

  if (available.length === 0) return null;

  return (
    <div className="flex gap-1">
      <Select className="h-8 text-xs" value={userId} onChange={(e) => setUserId(e.target.value)}>
        <option value="">Kişi seç</option>
        {available.map((u) => (
          <option key={u.id} value={u.id}>
            {u.first_name} {u.last_name}
          </option>
        ))}
      </Select>
      <Button size="sm" variant="outline" className="h-8" disabled={adding || !userId} onClick={handleAdd}>
        Ekle
      </Button>
    </div>
  );
}

const PEOPLE_PREVIEW = 8;

function personName(user: User) {
  return `${user.first_name || ""} ${user.last_name || ""}`.trim();
}

function childUnits(unit: Unit, units: Unit[]) {
  return units
    .filter((item) => item.parent_id != null && Number(item.parent_id) === Number(unit.id))
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));
}

function OrgUnitNode({
  unit,
  units,
  depth = 0,
}: {
  unit: Unit;
  units: Unit[];
  depth?: number;
}) {
  const { t } = useI18n();
  const [showAll, setShowAll] = useState(false);
  const people = unit.users ?? [];
  const children = childUnits(unit, units);
  const visible = showAll || people.length <= PEOPLE_PREVIEW ? people : people.slice(0, PEOPLE_PREVIEW);
  const stackDown = depth >= 2;

  return (
    <div className="org-branch">
      <article className="relative z-10 w-60 overflow-hidden rounded-xl border bg-white text-left shadow-md">
        <header className="bg-primary px-4 py-3 text-center text-primary-foreground">
          <h3 className="text-base font-semibold leading-snug">{unit.name}</h3>
          <p className="mt-1 text-xs text-primary-foreground/80">
            {people.length} {t("orgChart", "people")}
          </p>
        </header>
        {visible.length > 0 ? (
          <ul className="org-people">
            {visible.map((user) => (
              <li key={user.id}>
                <p className="text-sm font-medium leading-snug">{personName(user) || "—"}</p>
                {user.title ? (
                  <p className="text-xs leading-snug text-muted-foreground">{user.title}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {people.length > PEOPLE_PREVIEW ? (
          <button
            type="button"
            className="w-full border-t px-3 py-2 text-xs font-medium text-primary hover:bg-muted/60"
            onClick={() => setShowAll((open) => !open)}
          >
            {showAll ? t("orgChart", "showLess") : `${t("orgChart", "showAll")} (${people.length})`}
          </button>
        ) : null}
      </article>
      {children.length > 0 ? (
        stackDown ? (
          <ul className="org-branch-list">
            {children.map((child) => (
              <li key={child.id}>
                <OrgUnitNode unit={child} units={units} depth={depth + 1} />
              </li>
            ))}
          </ul>
        ) : (
          <>
            <div className="org-branch-stem" />
            <div className="org-branch-row">
              {children.map((child) => (
                <OrgUnitNode key={child.id} unit={child} units={units} depth={depth + 1} />
              ))}
            </div>
          </>
        )
      ) : null}
    </div>
  );
}

export function OrgChartClient({
  units: initialUnits,
  canManageUnits,
  projects,
  users,
}: {
  units: Unit[];
  canManageUnits: boolean;
  projects: Project[];
  users: User[];
}) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [units, setUnits] = useState(initialUnits);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Unit | null>(null);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [saving, setSaving] = useState(false);

  const rootUnit = units.find((u) => !u.parent_id);
  const chartRoots = units.filter((unit) => {
    if (unit.parent_id == null || unit.parent_id === 0) return true;
    return !units.some((parent) => Number(parent.id) === Number(unit.parent_id));
  });

  const zoomBy = (delta: number) => {
    setScale((current) => {
      const next = Math.round((current + delta) * 100) / 100;
      return Math.min(1.5, Math.max(0.4, next));
    });
  };

  const fitWidth = () => {
    const canvas = canvasRef.current;
    const tree = treeRef.current;
    if (!canvas || !tree) return;
    const natural = tree.scrollWidth / scale;
    const next = (canvas.clientWidth - 48) / natural;
    setScale(Math.min(1, Math.max(0.4, Math.round(next * 100) / 100)));
  };

  const locationGroups = useMemo(() => {
    const map = new Map<string, User[]>();
    for (const user of users) {
      const loc = user.location || "Belirsiz";
      if (!map.has(loc)) map.set(loc, []);
      map.get(loc)!.push(user);
    }
    return map;
  }, [users]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setParentId(rootUnit ? String(rootUnit.id) : "");
    setDialogOpen(true);
  };

  const openEdit = (unit: Unit) => {
    setEditing(unit);
    setName(unit.name);
    setParentId(unit.parent_id ? String(unit.parent_id) : "");
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        parent_id: parentId ? Number(parentId) : null,
      };
      if (editing) {
        const result = await portalApi.updateUnit({ ...payload, id: editing.id });
        const saved = result.unit as Unit;
        setUnits((prev) => prev.map((u) => (u.id === editing.id ? { ...u, ...saved } : u)));
        toast.success("Birim güncellendi");
      } else {
        const result = await portalApi.createUnit(payload);
        const saved = result.unit as Unit;
        setUnits((prev) => [...prev, { ...saved, users: [] }]);
        toast.success("Birim oluşturuldu");
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Kaydedilemedi");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (unit: Unit) => {
    if (!window.confirm(`"${unit.name}" birimini silmek istediğinize emin misiniz?`)) return;
    try {
      await portalApi.deleteUnit(unit.id);
      setUnits((prev) => prev.filter((u) => u.id !== unit.id));
      toast.success("Birim silindi");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Silinemedi");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("orgChart", "title")} subtitle={t("orgChart", "subtitle")}>
        {canManageUnits ? (
          <Button onClick={openCreate}>
            <Plus className="mr-1 h-4 w-4" />
            Birim Ekle
          </Button>
        ) : null}
      </PageHeader>

      <Tabs defaultValue="administrative">
        <TabsList>
          <TabsTrigger value="administrative">{t("orgChart", "administrative")}</TabsTrigger>
          <TabsTrigger value="project">{t("orgChart", "project")}</TabsTrigger>
          <TabsTrigger value="location">{t("orgChart", "location")}</TabsTrigger>
          {canManageUnits ? <TabsTrigger value="manage">Birim Yönetimi</TabsTrigger> : null}
        </TabsList>

        <TabsContent value="administrative" className="mt-6">
          {chartRoots.length > 0 ? (
            <div className="overflow-hidden rounded-xl border bg-muted/40">
              <div className="flex items-center justify-start gap-1 border-b bg-white px-3 py-2">
                <Button type="button" variant="outline" size="sm" onClick={() => zoomBy(-0.1)} aria-label={t("orgChart", "zoomOut")}>
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-14 text-center text-sm tabular-nums">{Math.round(scale * 100)}%</span>
                <Button type="button" variant="outline" size="sm" onClick={() => zoomBy(0.1)} aria-label={t("orgChart", "zoomIn")}>
                  <Plus className="h-4 w-4" />
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setScale(1)}>
                  {t("orgChart", "zoomReset")}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={fitWidth}>
                  {t("orgChart", "fit")}
                </Button>
              </div>
              <div ref={canvasRef} className="h-[calc(100vh-16rem)] overflow-auto">
                <div ref={treeRef} className="inline-block min-w-full px-8 py-10" style={{ zoom: scale }}>
                  <div className="org-chart">
                    {chartRoots.map((unit) => (
                      <OrgUnitNode key={unit.id} unit={unit} units={units} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">Henüz birim tanımlanmamış.</p>
          )}
        </TabsContent>

        <TabsContent value="project" className="mt-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {projects
              .filter((p) =>
                ["draft", "ongoing", "completed-supervision"].includes(canonicalProjectStatus(p.status))
              )
              .map((project) => (
                <Card key={project.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{project.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {project.members.filter((m) => m.user).map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-2 rounded-md border px-2 py-1"
                        >
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-[8px]">
                              {getInitials(m.user?.first_name, m.user?.last_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-xs font-medium">
                              {m.user?.first_name} {m.user?.last_name}
                            </p>
                            <p className="text-[10px] text-muted-foreground">{m.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="location" className="mt-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from(locationGroups.entries()).map(([location, locUsers]) => (
              <Card key={location}>
                <CardHeader>
                  <CardTitle className="text-base">{location}</CardTitle>
                  <p className="text-sm text-muted-foreground">{locUsers.length} personel</p>
                </CardHeader>
                <CardContent className="space-y-2">
                  {locUsers.map((u) => (
                    <div key={u.id} className="flex items-center gap-2 text-sm">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-[8px]">
                          {getInitials(u.first_name, u.last_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span>
                        {u.first_name} {u.last_name}
                      </span>
                      <span className="text-xs text-muted-foreground">{u.title}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {canManageUnits ? (
        <TabsContent value="manage" className="mt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">Birim</th>
                  <th className="px-4 py-3 text-left">Üst Birim</th>
                  <th className="px-4 py-3 text-left">Kişiler</th>
                  <th className="px-4 py-3 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {units.map((unit) => (
                  <tr key={unit.id} className="border-b">
                    <td className="px-4 py-3 font-medium">{unit.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {units.find((u) => u.id === unit.parent_id)?.name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {unit.users.map((u) => (
                            <span
                              key={u.id}
                              className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs"
                            >
                              {u.first_name} {u.last_name}
                              <button
                                type="button"
                                className="text-destructive hover:opacity-70"
                                onClick={async () => {
                                  try {
                                    await portalApi.removeUnitMember(unit.id, u.id);
                                    setUnits((prev) =>
                                      prev.map((un) =>
                                        un.id === unit.id
                                          ? { ...un, users: un.users.filter((x) => x.id !== u.id) }
                                          : un
                                      )
                                    );
                                    toast.success("Üye çıkarıldı");
                                  } catch (error) {
                                    toast.error(error instanceof Error ? error.message : "Çıkarılamadı");
                                  }
                                }}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                        <UnitMemberAdd unitId={unit.id} users={users} unitUserIds={unit.users.map((u) => u.id)} onAdded={(updatedUnit) => {
                          setUnits((prev) =>
                            prev.map((u) => (u.id === unit.id ? { ...u, users: updatedUnit.users } : u))
                          );
                        }} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(unit)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(unit)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
        ) : null}
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Birimi Düzenle" : "Yeni Birim"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "unitName")} *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "parentUnit")}</Label>
              <Select value={parentId} onChange={(e) => setParentId(e.target.value)}>
                <option value="">Kök birim</option>
                {units
                  .filter((u) => !editing || u.id !== editing.id)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
              </Select>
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
