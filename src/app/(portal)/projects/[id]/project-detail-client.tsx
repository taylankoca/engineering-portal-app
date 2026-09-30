"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, HardHat, Pencil, Plus, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { portalApi } from "@/lib/portal-client";
import { getInitials } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import { ProjectCommentsTab } from "./project-comments-tab";
import { ProjectCorrespondenceTab } from "./project-correspondence-tab";
import { ProjectFilesTab } from "./project-files-tab";
import { ProjectHistoryTab } from "./project-history-tab";
import { ProjectTasksTab } from "./project-tasks-tab";
import { ProjectWorkPlanTab } from "./project-work-plan-tab";
import { ProjectSubcontractorContracts } from "./project-subcontractor-contracts";
import { ProjectWorklogsTab } from "./project-worklogs-tab";
import type {
  Communication,
  PortalFile,
  Project,
  ProjectMember,
  Subcontractor,
  Task,
  Tasklist,
  User,
  WorkPlanItem,
} from "@/types";

function samePerson(
  userId: number | string | null | undefined,
  nestedId: number | string | null | undefined,
  viewerId: number | null
) {
  if (viewerId == null) return false;
  const viewer = Number(viewerId);
  if (!Number.isFinite(viewer)) return false;
  return Number(userId) === viewer || Number(nestedId) === viewer;
}

export function ProjectDetailClient({
  project: initialProject,
  communications,
  tasks,
  tasklists,
  workPlan,
  projectFiles,
  projectUsers,
  allProjects,
  allUsers,
  allSubcontractors,
  viewerId,
}: {
  project: Project;
  communications: Communication[];
  tasks: Task[];
  tasklists: Tasklist[];
  workPlan: WorkPlanItem[];
  projectFiles: PortalFile[];
  projectUsers: User[];
  allProjects: Project[];
  allUsers: User[];
  allSubcontractors: Subcontractor[];
  viewerId: number | null;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [project, setProject] = useState(initialProject);
  const [editOpen, setEditOpen] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "member">("member");
  const [addingMember, setAddingMember] = useState(false);
  const [addSubcontractorOpen, setAddSubcontractorOpen] = useState(false);
  const [newSubcontractorId, setNewSubcontractorId] = useState("");
  const [addingSubcontractor, setAddingSubcontractor] = useState(false);

  useEffect(() => {
    setProject(initialProject);
  }, [initialProject]);

  const managers = (project.members || []).filter(
    (member) => String(member.role || "").toLowerCase() === "admin"
  );
  const canSeeAllWorklogs = managers.some((member) => samePerson(member.user_id, member.user?.id, viewerId));
  const managerIds = managers.map((member) => Number(member.user_id || member.user?.id)).filter((id) => id > 0);
  const assigneeUsers = useMemo(() => {
    const roster = (project.members || [])
      .map((member) => member.user)
      .filter((user): user is User => Boolean(user?.id));
    const seen = new Set(roster.map((user) => Number(user.id)));
    const combined = [...roster, ...allUsers.filter((user) => !seen.has(Number(user.id)))];
    const managerSet = new Set(managerIds);
    return combined.sort((a, b) => {
      const rank = (user: User) => (managerSet.has(Number(user.id)) ? 0 : 1);
      return rank(a) - rank(b) || `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`, "tr");
    });
  }, [project.members, allUsers, managerIds]);
  const members = (project.members || []).filter((m) => m.role === "member");
  const memberUserIds = new Set((project.members || []).map((m) => m.user_id));
  const availableUsers = allUsers.filter((u) => !memberUserIds.has(u.id) && u.is_active !== 0);
  const linkedSubcontractors = project.subcontractors || [];
  const linkedSubcontractorIds = new Set(linkedSubcontractors.map((item) => item.id));
  const availableSubcontractors = allSubcontractors.filter((item) => !linkedSubcontractorIds.has(item.id));

  const subcontractorLabel = (item: Subcontractor) => item.company || item.name || `#${item.id}`;

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserId) return;
    setAddingMember(true);
    try {
      const result = await portalApi.addProjectMember(project.id, {
        user_id: Number(newUserId),
        role: newRole,
      });
      const member = result.member as ProjectMember;
      const user = allUsers.find((u) => u.id === Number(newUserId));
      if (user) {
        setProject((prev) => ({
          ...prev,
          members: [...prev.members, { ...member, user }],
        }));
      }
      setAddMemberOpen(false);
      setNewUserId("");
      setNewRole("member");
      toast.success("Üye eklendi");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Üye eklenemedi");
    } finally {
      setAddingMember(false);
    }
  };

  const handleRoleChange = async (member: ProjectMember, role: "admin" | "member") => {
    try {
      await portalApi.updateProjectMember(project.id, member.id, { role });
      setProject((prev) => ({
        ...prev,
        members: prev.members.map((m) => (m.id === member.id ? { ...m, role } : m)),
      }));
      toast.success("Rol güncellendi");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Rol güncellenemedi");
    }
  };

  const handleRemoveMember = async (member: ProjectMember) => {
    const name = `${member.user?.first_name} ${member.user?.last_name}`;
    if (!window.confirm(`${name} ekipten çıkarılsın mı?`)) return;
    try {
      await portalApi.removeProjectMember(project.id, member.id);
      setProject((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== member.id),
      }));
      toast.success("Üye çıkarıldı");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Üye çıkarılamadı");
    }
  };

  const handleAttachSubcontractor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubcontractorId) return;
    setAddingSubcontractor(true);
    try {
      const result = await portalApi.attachProjectSubcontractor(project.id, Number(newSubcontractorId));
      const attached = result.subcontractor as Subcontractor;
      setProject((prev) => ({
        ...prev,
        subcontractors: [...(prev.subcontractors || []), attached],
      }));
      setAddSubcontractorOpen(false);
      setNewSubcontractorId("");
      toast.success("Taşeron projeye bağlandı");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Taşeron bağlanamadı");
    } finally {
      setAddingSubcontractor(false);
    }
  };

  const handleDetachSubcontractor = async (item: Subcontractor) => {
    if (!window.confirm(`${subcontractorLabel(item)} projeden çıkarılsın mı? Rehber kaydı silinmez.`)) return;
    try {
      await portalApi.detachProjectSubcontractor(project.id, item.id);
      setProject((prev) => ({
        ...prev,
        subcontractors: (prev.subcontractors || []).filter((s) => s.id !== item.id),
      }));
      toast.success("Taşeron projeden çıkarıldı");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Taşeron çıkarılamadı");
    }
  };

  const renderMemberCard = (m: ProjectMember) => (
    <Card key={m.id}>
      <CardContent className="flex items-center gap-3 p-4">
        <Avatar>
          <AvatarFallback>{getInitials(m.user?.first_name, m.user?.last_name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="font-medium">
            {m.user?.first_name} {m.user?.last_name}
          </p>
          <p className="text-xs text-muted-foreground">{m.user?.title}</p>
        </div>
        <Select
          className="w-28 text-xs"
          value={m.role}
          onChange={(e) => handleRoleChange(m, e.target.value as "admin" | "member")}
        >
          <option value="admin">{t("fields", "manager")}</option>
          <option value="member">{t("fields", "member")}</option>
        </Select>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive"
          onClick={() => handleRemoveMember(m)}
        >
          <UserMinus className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Projeler
      </Link>

      <PageHeader title={project.name} subtitle={project.description || undefined}>
        <div className="flex items-center gap-2">
          {project.alter_no && <Badge variant="info">{project.alter_no}</Badge>}
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil className="mr-1 h-4 w-4" />
            Düzenle
          </Button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("projects", "physicalProgress")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-2 flex justify-between text-sm">
              <span>{project.physical_progress || 0}%</span>
            </div>
            <Progress value={project.physical_progress || 0} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("projects", "financialProgress")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-2 flex justify-between text-sm">
              <span>{project.financial_progress || 0}%</span>
            </div>
            <Progress value={project.financial_progress || 0} className="[&>div]:bg-green-600" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
        <div>
          <span className="text-muted-foreground">{t("projects", "client")}: </span>
          <span className="font-medium">{project.client || "—"}</span>
        </div>
        <div>
          <span className="text-muted-foreground">Konum: </span>
          <span className="font-medium">{project.location || "—"}</span>
        </div>
        <div>
          <span className="text-muted-foreground">{t("projects", "status")}: </span>
          <ProjectStatusBadge status={project.status} />
        </div>
      </div>

      <Tabs defaultValue="workplan">
        <TabsList className="flex h-auto flex-wrap">
          <TabsTrigger value="workplan">{t("projects", "workPlan")}</TabsTrigger>
          <TabsTrigger value="team">Ekip</TabsTrigger>
          <TabsTrigger value="subcontractors">{t("nav", "subcontractors")}</TabsTrigger>
          <TabsTrigger value="comments">Yorumlar</TabsTrigger>
          <TabsTrigger value="worklogs">{t("nav", "workLogs")}</TabsTrigger>
          <TabsTrigger value="tasks">{t("nav", "tasks")}</TabsTrigger>
          <TabsTrigger value="correspondence">{t("nav", "correspondence")}</TabsTrigger>
          <TabsTrigger value="files">Dosyalar</TabsTrigger>
          <TabsTrigger value="history">Etkinlik</TabsTrigger>
        </TabsList>

        <TabsContent value="workplan" className="mt-4">
          <ProjectWorkPlanTab projectId={project.id} initialItems={workPlan} />
        </TabsContent>

        <TabsContent value="team" className="mt-4 space-y-6">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setAddMemberOpen(true)}>
              <Plus className="mr-1 h-4 w-4" />
              Üye Ekle
            </Button>
          </div>
          {managers.length > 0 && (
            <div>
              <h3 className="mb-3 font-semibold">{t("projects", "managers")}</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {managers.map(renderMemberCard)}
              </div>
            </div>
          )}
          <div>
            <h3 className="mb-3 font-semibold">{t("projects", "members")}</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {members.length > 0 ? (
                members.map(renderMemberCard)
              ) : (
                <p className="text-sm text-muted-foreground">Henüz üye yok.</p>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="subcontractors" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setAddSubcontractorOpen(true)}>
              <Plus className="mr-1 h-4 w-4" />
              Taşeron Bağla
            </Button>
          </div>
          {linkedSubcontractors.length > 0 ? (
            <div className="space-y-3">
              {linkedSubcontractors.map((item) => (
                <div key={item.id} className="rounded-lg border p-4">
                  <div className="flex items-center gap-3">
                    <HardHat className="h-5 w-5 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{subcontractorLabel(item)}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.expertise || item.phone || item.email || "Rehber kaydı"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDetachSubcontractor(item)}
                    >
                      <UserMinus className="h-4 w-4" />
                    </Button>
                  </div>
                  <ProjectSubcontractorContracts
                    projectId={project.id}
                    item={item}
                    canManage={canSeeAllWorklogs}
                    onChange={(contracts) =>
                      setProject((prev) => ({
                        ...prev,
                        subcontractors: (prev.subcontractors || []).map((row) =>
                          row.id === item.id ? { ...row, contracts } : row
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Bu projeye bağlı taşeron yok.</p>
          )}
        </TabsContent>

        <TabsContent value="comments" className="mt-4">
          <ProjectCommentsTab
            projectId={project.id}
            initialComments={project.comments || []}
            users={allUsers}
            teamUsers={projectUsers}
          />
        </TabsContent>

        <TabsContent value="worklogs" className="mt-4">
          <ProjectWorklogsTab
            projectId={project.id}
            initialLogs={project.worklogs || []}
            viewerId={viewerId}
            canSeeAll={canSeeAllWorklogs}
          />
        </TabsContent>

        <TabsContent value="tasks" className="mt-4">
          <ProjectTasksTab
            projectId={project.id}
            initialTasks={tasks}
            initialTasklists={tasklists}
            users={assigneeUsers}
            managerIds={managerIds}
            viewerId={viewerId}
            canManage={canSeeAllWorklogs}
          />
        </TabsContent>

        <TabsContent value="correspondence" className="mt-4">
          <ProjectCorrespondenceTab
            projectId={project.id}
            communications={communications}
            projects={allProjects}
          />
        </TabsContent>

        <TabsContent value="files" className="mt-4">
          <ProjectFilesTab files={projectFiles} projectId={project.id} />
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <ProjectHistoryTab projectId={project.id} initialItems={project.history || []} />
        </TabsContent>
      </Tabs>

      <ProjectFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        project={project}
        onSaved={(updated) => {
          setProject(updated);
          router.refresh();
        }}
      />

      <Dialog open={addMemberOpen} onOpenChange={setAddMemberOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Üye Ekle</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddMember} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "user")} *</Label>
              <Select value={newUserId} onChange={(e) => setNewUserId(e.target.value)} required>
                <option value="">Seçiniz</option>
                {availableUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.first_name} {u.last_name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "role")}</Label>
              <Select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as "admin" | "member")}
              >
                <option value="member">{t("fields", "member")}</option>
                <option value="admin">{t("fields", "manager")}</option>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddMemberOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={addingMember}>
                {addingMember ? "Ekleniyor..." : "Ekle"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={addSubcontractorOpen} onOpenChange={setAddSubcontractorOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Taşeron Bağla</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAttachSubcontractor} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "directorySubcontractor")} *</Label>
              <Select
                value={newSubcontractorId}
                onChange={(e) => setNewSubcontractorId(e.target.value)}
                required
              >
                <option value="">Seçiniz</option>
                {availableSubcontractors.map((item) => (
                  <option key={item.id} value={item.id}>
                    {subcontractorLabel(item)}
                  </option>
                ))}
              </Select>
              {availableSubcontractors.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Bağlanacak taşeron yok. Önce rehbere ekleyin.
                </p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddSubcontractorOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={addingSubcontractor || !newSubcontractorId}>
                {addingSubcontractor ? "Bağlanıyor..." : "Bağla"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
