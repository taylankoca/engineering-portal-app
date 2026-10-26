"use client";

import { useMemo, useRef, useState } from "react";
import { Plus, Minus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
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
import { projectDisplayName } from "@/lib/project-label";
import { portalApi } from "@/lib/portal-client";
import { membersWithPhotos, usersById, withPhotoUrl } from "@/lib/user-photos";
import { useI18n } from "@/i18n/context";
import type { Project, ProjectMember, Unit, User } from "@/types";

function isProjectManager(role?: string | null) {
  return String(role || "").toLowerCase() === "admin";
}

function sortMembersByRole(members: ProjectMember[]) {
  return [...members]
    .filter((member) => member.user)
    .sort((a, b) => {
      const byRole = (isProjectManager(a.role) ? 0 : 1) - (isProjectManager(b.role) ? 0 : 1);
      if (byRole !== 0) return byRole;
      const nameA = `${a.user?.first_name || ""} ${a.user?.last_name || ""}`.trim();
      const nameB = `${b.user?.first_name || ""} ${b.user?.last_name || ""}`.trim();
      return nameA.localeCompare(nameB, "tr");
    });
}

function ProjectMemberChips({
  members,
  users,
  roleLabel,
}: {
  members: ProjectMember[];
  users: User[];
  roleLabel: (role?: string | null) => string;
}) {
  const ordered = sortMembersByRole(membersWithPhotos(members, users));
  if (ordered.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {ordered.map((member) => (
        <div key={member.id} className="flex items-center gap-2 rounded-md border px-2 py-1">
          <UserAvatar
            user={member.user}
            className="h-6 w-6"
            fallbackClassName="text-[8px]"
          />
          <div>
            <p className="text-xs font-medium">
              {member.user?.first_name} {member.user?.last_name}
            </p>
            <p className="text-[10px] text-muted-foreground">{roleLabel(member.role)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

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
  const { t } = useI18n();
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
      toast.success(t("projects", "memberAdded"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("orgChart", "memberAddFailed"));
    } finally {
      setAdding(false);
    }
  };

  if (available.length === 0) return null;

  return (
    <div className="flex gap-1">
      <Select className="h-8 text-xs" value={userId} onChange={(e) => setUserId(e.target.value)}>
        <option value="">{t("orgChart", "selectPerson")}</option>
        {available.map((u) => (
          <option key={u.id} value={u.id}>
            {u.first_name} {u.last_name}
          </option>
        ))}
      </Select>
      <Button size="sm" variant="outline" className="h-8" disabled={adding || !userId} onClick={handleAdd}>
        {t("common", "add")}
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
              <li key={user.id} className="flex items-start gap-2">
                <UserAvatar
                  user={user}
                  className="relative z-10 mt-0.5 h-7 w-7 shrink-0"
                  fallbackClassName="text-[9px]"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-snug">{personName(user) || "—"}</p>
                  {user.title ? (
                    <p className="text-xs leading-snug text-muted-foreground">{user.title}</p>
                  ) : null}
                </div>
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
  const photoCatalog = useMemo(() => usersById(users), [users]);
  const unitsWithPhotos = useMemo(
    () =>
      units.map((unit) => ({
        ...unit,
        users: (unit.users || []).map((user) => withPhotoUrl(user, photoCatalog) || user),
      })),
    [units, photoCatalog],
  );

  const rootUnit = unitsWithPhotos.find((u) => !u.parent_id);
  const chartRoots = unitsWithPhotos.filter((unit) => {
    if (unit.parent_id == null || unit.parent_id === 0) return true;
    return !unitsWithPhotos.some((parent) => Number(parent.id) === Number(unit.parent_id));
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

  const activeProjects = useMemo(
    () =>
      projects.filter((project) =>
        ["draft", "ongoing", "completed-supervision"].includes(canonicalProjectStatus(project.status))
      ),
    [projects]
  );

  const memberRoleLabel = (role?: string | null) =>
    isProjectManager(role) ? t("fields", "manager") : t("fields", "member");

  const locationPeopleGroups = useMemo(() => {
    const map = new Map<string, User[]>();
    for (const user of users) {
      const loc = (user.location || "").trim() || "Belirsiz";
      if (!map.has(loc)) map.set(loc, []);
      map.get(loc)!.push(user);
    }
    return Array.from(map.entries())
      .map(([location, items]) => [
        location,
        [...items].sort((a, b) => personName(a).localeCompare(personName(b), "tr")),
      ] as const)
      .sort(([a], [b]) => a.localeCompare(b, "tr"));
  }, [users]);

  const projectLocationGroups = useMemo(() => {
    const map = new Map<string, Project[]>();
    for (const project of activeProjects) {
      const loc = (project.location || "").trim() || "Belirsiz";
      if (!map.has(loc)) map.set(loc, []);
      map.get(loc)!.push(project);
    }
    return Array.from(map.entries())
      .map(([location, items]) => [
        location,
        [...items].sort((a, b) => a.name.localeCompare(b.name, "tr")),
      ] as const)
      .sort(([a], [b]) => a.localeCompare(b, "tr"));
  }, [activeProjects]);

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
        toast.success(t("orgChart", "unitUpdated"));
      } else {
        const result = await portalApi.createUnit(payload);
        const saved = result.unit as Unit;
        setUnits((prev) => [...prev, { ...saved, users: [] }]);
        toast.success(t("orgChart", "unitCreated"));
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (unit: Unit) => {
    if (!window.confirm(`"${unit.name}" birimini silmek istediğinize emin misiniz?`)) return;
    try {
      await portalApi.deleteUnit(unit.id);
      setUnits((prev) => prev.filter((u) => u.id !== unit.id));
      toast.success(t("orgChart", "unitDeleted"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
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
        <TabsList className="flex h-auto flex-wrap">
          <TabsTrigger value="administrative">{t("orgChart", "administrative")}</TabsTrigger>
          <TabsTrigger value="project">{t("orgChart", "project")}</TabsTrigger>
          <TabsTrigger value="location">{t("orgChart", "location")}</TabsTrigger>
          <TabsTrigger value="projectLocation">{t("orgChart", "projectLocation")}</TabsTrigger>
          {canManageUnits ? <TabsTrigger value="manage">{t("orgChart", "manageUnits")}</TabsTrigger> : null}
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
                      <OrgUnitNode key={unit.id} unit={unit} units={unitsWithPhotos} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">{t("orgChart", "noUnits")}</p>
          )}
        </TabsContent>

        <TabsContent value="project" className="mt-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {activeProjects.map((project) => (
              <Card key={project.id}>
                <CardHeader>
                  <CardTitle className="text-base">{projectDisplayName(project)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ProjectMemberChips
                    members={project.members || []}
                    users={users}
                    roleLabel={memberRoleLabel}
                  />

                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="location" className="mt-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {locationPeopleGroups.map(([location, locUsers]) => (
              <Card key={location}>
                <CardHeader>
                  <CardTitle className="text-base">{location}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {locUsers.length} {t("orgChart", "people")}
                  </p>
                </CardHeader>
                <CardContent className="space-y-2">
                  {locUsers.map((user) => (
                    <div key={user.id} className="flex items-center gap-2 text-sm">
                      <UserAvatar user={user} className="h-6 w-6" fallbackClassName="text-[8px]" />
                      <span className="font-medium">{personName(user) || "—"}</span>
                      {user.title ? (
                        <span className="text-xs text-muted-foreground">{user.title}</span>
                      ) : null}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="projectLocation" className="mt-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projectLocationGroups.map(([location, locationProjects]) => (
              <Card key={location}>
                <CardHeader>
                  <CardTitle className="text-base">{location}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {locationProjects.length} {t("nav", "projects")}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {locationProjects.map((project) => (
                    <div key={project.id} className="space-y-2">
                      <p className="text-sm font-medium">{projectDisplayName(project)}</p>
                      <ProjectMemberChips
                    members={project.members || []}
                    users={users}
                    roleLabel={memberRoleLabel}
                  />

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
                  <th className="px-4 py-3 text-left">{t("fields", "parentUnit")}</th>
                  <th className="px-4 py-3 text-left">{t("orgChart", "peopleCol")}</th>
                  <th className="px-4 py-3 text-right">{t("common", "actions")}</th>
                </tr>
              </thead>
              <tbody>
                {unitsWithPhotos.map((unit) => (
                  <tr key={unit.id} className="border-b">
                    <td className="px-4 py-3 font-medium">{unit.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {unitsWithPhotos.find((u) => u.id === unit.parent_id)?.name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {unit.users.map((u) => (
                            <span
                              key={u.id}
                              className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs"
                            >
                              <UserAvatar user={u} className="h-5 w-5" fallbackClassName="text-[8px]" />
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
                                    toast.success(t("projects", "memberRemoved"));
                                  } catch (error) {
                                    toast.error(error instanceof Error ? error.message : t("orgChart", "memberRemoveFailed"));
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
            <DialogTitle>{editing ? t("orgChart", "editUnit") : t("orgChart", "newUnit")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "unitName")} *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "parentUnit")}</Label>
              <Select value={parentId} onChange={(e) => setParentId(e.target.value)}>
                <option value="">{t("orgChart", "rootUnit")}</option>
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
