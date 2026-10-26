"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/user-avatar";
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
import { portalApi } from "@/lib/portal-client";
import { useI18n } from "@/i18n/context";
import type { ProjectMember, ProjectSite, ProjectSiteMember, User } from "@/types";

export function ProjectSitesTab({
  projectId,
  initialSites,
  projectMembers,
  canManage,
}: {
  projectId: number;
  initialSites: ProjectSite[];
  projectMembers: ProjectMember[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [sites, setSites] = useState(initialSites);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);
  const [memberSiteId, setMemberSiteId] = useState<number | null>(null);
  const [newUserId, setNewUserId] = useState("");
  const [newRole, setNewRole] = useState<"manager" | "member">("member");
  const [addingMember, setAddingMember] = useState(false);

  useEffect(() => {
    setSites(initialSites);
  }, [initialSites]);

  const activeSite = useMemo(
    () => sites.find((site) => site.id === memberSiteId) || null,
    [sites, memberSiteId]
  );

  const availableUsers = useMemo(() => {
    if (!activeSite) return [];
    const taken = new Set((activeSite.members || []).map((m) => Number(m.user_id)));
    return projectMembers
      .map((m) => m.user)
      .filter((user): user is User => Boolean(user?.id) && !taken.has(Number(user!.id)));
  }, [activeSite, projectMembers]);

  const resetForm = () => {
    setName("");
    setAddress("");
    setLocation("");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const result = await portalApi.addProjectSite(projectId, {
        name: name.trim(),
        address: address.trim() || undefined,
        location: location.trim() || undefined,
      });
      const site = result.site as ProjectSite;
      setSites((prev) => [...prev, { ...site, members: site.members || [] }].sort((a, b) =>
        a.name.localeCompare(b.name, "tr")
      ));
      setAddOpen(false);
      resetForm();
      toast.success(t("projects", "siteAdded"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "siteAddFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSite = async (site: ProjectSite) => {
    if (!confirm(t("projects", "siteDeleteConfirm").replace("{name}", site.name))) return;
    try {
      await portalApi.removeProjectSite(projectId, site.id);
      setSites((prev) => prev.filter((row) => row.id !== site.id));
      toast.success(t("projects", "siteDeleted"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "siteDeleteFailed"));
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberSiteId || !newUserId) return;
    setAddingMember(true);
    try {
      const result = await portalApi.addProjectSiteMember(projectId, memberSiteId, {
        user_id: Number(newUserId),
        role: newRole,
      });
      const member = result.member as ProjectSiteMember;
      const user = projectMembers.find((m) => Number(m.user_id) === Number(newUserId))?.user;
      setSites((prev) =>
        prev.map((site) =>
          site.id === memberSiteId
            ? {
                ...site,
                members: [...(site.members || []), { ...member, user: user || member.user }],
              }
            : site
        )
      );
      setMemberSiteId(null);
      setNewUserId("");
      setNewRole("member");
      toast.success(t("projects", "siteMemberAdded"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "siteMemberAddFailed"));
    } finally {
      setAddingMember(false);
    }
  };

  const handleRoleChange = async (
    site: ProjectSite,
    member: ProjectSiteMember,
    role: "manager" | "member"
  ) => {
    try {
      await portalApi.updateProjectSiteMember(projectId, site.id, member.id, { role });
      setSites((prev) =>
        prev.map((row) =>
          row.id === site.id
            ? {
                ...row,
                members: (row.members || []).map((m) =>
                  m.id === member.id ? { ...m, role } : m
                ),
              }
            : row
        )
      );
      toast.success(t("projects", "roleUpdated"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "roleUpdateFailed"));
    }
  };

  const handleRemoveMember = async (site: ProjectSite, member: ProjectSiteMember) => {
    const label = member.user
      ? `${member.user.first_name} ${member.user.last_name}`
      : `#${member.user_id}`;
    if (!confirm(t("projects", "siteMemberRemoveConfirm").replace("{name}", label))) return;
    try {
      await portalApi.removeProjectSiteMember(projectId, site.id, member.id);
      setSites((prev) =>
        prev.map((row) =>
          row.id === site.id
            ? { ...row, members: (row.members || []).filter((m) => m.id !== member.id) }
            : row
        )
      );
      toast.success(t("projects", "siteMemberRemoved"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "siteMemberRemoveFailed"));
    }
  };

  return (
    <div className="space-y-4">
      {canManage ? (
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="mr-1 h-4 w-4" />
            {t("projects", "addSite")}
          </Button>
        </div>
      ) : null}

      {sites.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("projects", "noSites")}</p>
      ) : (
        <div className="space-y-4">
          {sites.map((site) => {
            const managers = (site.members || []).filter(
              (m) => String(m.role || "").toLowerCase() === "manager"
            );
            const members = (site.members || []).filter(
              (m) => String(m.role || "").toLowerCase() !== "manager"
            );
            return (
              <div key={site.id} className="rounded-lg border p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{site.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {[site.location, site.address].filter(Boolean).join(" · ") ||
                        t("projects", "siteNoAddress")}
                    </p>
                    <p className="text-xs text-muted-foreground">slug: {site.slug}</p>
                  </div>
                  {canManage ? (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setMemberSiteId(site.id);
                          setNewUserId("");
                          setNewRole("member");
                        }}
                      >
                        <Plus className="mr-1 h-3.5 w-3.5" />
                        {t("projects", "addSiteMember")}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleDeleteSite(site)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : null}
                </div>

                {managers.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">{t("projects", "siteManagers")}</h4>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {managers.map((member) => (
                        <SiteMemberCard
                          key={member.id}
                          member={member}
                          canManage={canManage}
                          onRoleChange={(role) => handleRoleChange(site, member, role)}
                          onRemove={() => handleRemoveMember(site, member)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="mb-2 text-sm font-semibold">{t("projects", "siteMembers")}</h4>
                  {members.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t("projects", "noSiteMembers")}</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {members.map((member) => (
                        <SiteMemberCard
                          key={member.id}
                          member={member}
                          canManage={canManage}
                          onRoleChange={(role) => handleRoleChange(site, member, role)}
                          onRemove={() => handleRemoveMember(site, member)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle>{t("projects", "addSite")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="site-name">{t("projects", "siteName")}</Label>
                <Input
                  id="site-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="site-location">{t("projects", "siteLocation")}</Label>
                <Input
                  id="site-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="site-address">{t("projects", "siteAddress")}</Label>
                <Input
                  id="site-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={saving || !name.trim()}>
                {saving ? t("projects", "adding") : t("common", "save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={memberSiteId != null}
        onOpenChange={(open) => {
          if (!open) setMemberSiteId(null);
        }}
      >
        <DialogContent>
          <form onSubmit={handleAddMember}>
            <DialogHeader>
              <DialogTitle>
                {t("projects", "addSiteMember")}
                {activeSite ? ` — ${activeSite.name}` : ""}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-4">
              <div className="space-y-1.5">
                <Label>{t("projects", "members")}</Label>
                <Select
                  value={newUserId}
                  onChange={(e) => setNewUserId(e.target.value)}
                  required
                >
                  <option value="">{t("common", "select")}</option>
                  {availableUsers.map((user) => (
                    <option key={user.id} value={String(user.id)}>
                      {user.first_name} {user.last_name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t("projects", "siteRole")}</Label>
                <Select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as "manager" | "member")}
                >
                  <option value="manager">{t("projects", "siteRoleManager")}</option>
                  <option value="member">{t("projects", "siteRoleMember")}</option>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setMemberSiteId(null)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={addingMember || !newUserId}>
                {addingMember ? t("projects", "adding") : t("common", "save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SiteMemberCard({
  member,
  canManage,
  onRoleChange,
  onRemove,
}: {
  member: ProjectSiteMember;
  canManage: boolean;
  onRoleChange: (role: "manager" | "member") => void;
  onRemove: () => void;
}) {
  const { t } = useI18n();
  const user = member.user;
  const label = user
    ? `${user.first_name} ${user.last_name}`
    : `#${member.user_id}`;

  return (
    <div className="flex items-center gap-2 rounded-md border p-2">
      <UserAvatar user={user || undefined} className="h-8 w-8" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{label}</p>
        {canManage ? (
          <Select
            value={member.role === "manager" ? "manager" : "member"}
            onChange={(e) => onRoleChange(e.target.value as "manager" | "member")}
            className="mt-1 h-8 text-xs"
          >
            <option value="manager">{t("projects", "siteRoleManager")}</option>
            <option value="member">{t("projects", "siteRoleMember")}</option>
          </Select>
        ) : (
          <p className="text-xs text-muted-foreground">
            {member.role === "manager"
              ? t("projects", "siteRoleManager")
              : t("projects", "siteRoleMember")}
          </p>
        )}
      </div>
      {canManage ? (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive"
          onClick={onRemove}
        >
          <UserMinus className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}
