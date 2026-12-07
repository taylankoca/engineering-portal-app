"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid, List, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ProjectCardBanner } from "@/components/projects/project-card-banner";
import { ProjectProgressBars } from "@/components/projects/project-progress-bars";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import {
  canonicalProjectStatus,
  DEFAULT_PROJECT_STATUS_FILTER,
  PROJECT_STATUS_FILTERS,
  projectStatusLabelKey,
} from "@/lib/project-status";
import { projectDisplayName } from "@/lib/project-label";
import { cn } from "@/lib/utils";
import { membersWithPhotos, usersById } from "@/lib/user-photos";
import { useI18n } from "@/i18n/context";
import type { Project, User } from "@/types";

type ViewMode = "grid" | "list";
type SortKey = "name" | "alter_no" | "client" | "location";

export function ProjectsClient({
  projects: initialProjects,
  users = [],
  loadError = null,
}: {
  projects: Project[];
  users?: User[];
  loadError?: string | null;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [projects, setProjects] = useState(initialProjects);
  const photoCatalog = useMemo(() => usersById(users), [users]);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ViewMode>("grid");
  const [sortBy, setSortBy] = useState<SortKey>("name");
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [statusFilter, setStatusFilter] = useState<string[]>([...DEFAULT_PROJECT_STATUS_FILTER]);

  useEffect(() => {
    const saved = localStorage.getItem("engineering-portal-projects-view");
    if (saved === "list" || saved === "grid") setView(saved);
  }, []);

  const chooseView = (next: ViewMode) => {
    setView(next);
    localStorage.setItem("engineering-portal-projects-view", next);
  };

  const statusLabel = (status: string) => {
    const key = projectStatusLabelKey(status);
    return key ? t("projects", key) : status;
  };

  const toggleStatus = (status: string, checked: boolean) => {
    setStatusFilter((current) => {
      if (checked) return current.includes(status) ? current : [...current, status];
      return current.filter((item) => item !== status);
    });
  };

  const isDefaultFilter =
    statusFilter.length === DEFAULT_PROJECT_STATUS_FILTER.length &&
    DEFAULT_PROJECT_STATUS_FILTER.every((status) => statusFilter.includes(status));

  const showProgressColumns = useMemo(
    () => projects.some((project) => Boolean(project.can_view_progress)),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const selected = new Set(statusFilter);
    return projects
      .filter((p) => selected.has(canonicalProjectStatus(p.status)))
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.alter_no || "").toLowerCase().includes(q) ||
          (p.client || "").toLowerCase().includes(q) ||
          (p.location || "").toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const av = (a[sortBy] || a.name).toString();
        const bv = (b[sortBy] || b.name).toString();
        return av.localeCompare(bv, "tr");
      });
  }, [projects, search, sortBy, statusFilter]);

  const handleEdit = (project: Project) => {
    setEditProject(project);
  };

  const handleProjectSaved = (saved: Project) => {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) return prev.map((p) => (p.id === saved.id ? saved : p));
      return [saved, ...prev];
    });
    router.refresh();
  };

  const handleDelete = async (project: Project) => {
    const confirmed = window.confirm(t("projects", "deleteConfirm", { name: projectDisplayName(project) }));
    if (!confirmed) return;
    try {
      const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Proje silinemedi");
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      toast.success(result.message || "Proje silindi");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Proje silinemedi");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("projects", "title")} subtitle={t("projects", "subtitle")} />

      {loadError ? (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {t("projects", "loadFailed")}
          {loadError && loadError !== "PROJECTS_LOAD_FAILED" ? `: ${loadError}` : ""}
        </p>
      ) : null}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t("projects", "search")}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Select
              className="w-40"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
            >
              <option value="name">{t("projects", "sortName")}</option>
              <option value="alter_no">{t("projects", "alterNo")}</option>
              <option value="client">{t("projects", "client")}</option>
              <option value="location">{t("projects", "location")}</option>
            </Select>
            <div className="flex gap-1 rounded-md bg-muted p-1">
              <Button
                variant={view === "grid" ? "secondary" : "ghost"}
                size="icon"
                className="h-8 w-8"
                onClick={() => chooseView("grid")}
                aria-label={t("common", "grid")}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={view === "list" ? "secondary" : "ghost"}
                size="icon"
                className="h-8 w-8"
                onClick={() => chooseView("list")}
                aria-label={t("common", "list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PROJECT_STATUS_FILTERS.map((status) => {
            const selected = statusFilter.includes(status);
            return (
              <button
                key={status}
                type="button"
                onClick={() => toggleStatus(status, !selected)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-transparent bg-muted text-muted-foreground hover:text-foreground"
                )}
                aria-pressed={selected}
              >
                {statusLabel(status)}
              </button>
            );
          })}
          {!isDefaultFilter ? (
            <button
              type="button"
              className="text-xs font-medium text-primary hover:underline"
              onClick={() => setStatusFilter([...DEFAULT_PROJECT_STATUS_FILTER])}
            >
              {t("projects", "resetFilter")}
            </button>
          ) : (
            <span className="text-xs text-muted-foreground">{t("projects", "filterExceptArchive")}</span>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed py-12 text-center">
          <p className="text-muted-foreground">{search ? t("common", "noResults") : t("projects", "filterEmpty")}</p>
          <Button
            variant="link"
            className="mt-2"
            onClick={() => {
              setSearch("");
              setStatusFilter([...DEFAULT_PROJECT_STATUS_FILTER]);
            }}
          >
            {t("projects", "resetFilter")}
          </Button>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
            >
              <ProjectCardBanner project={project}>
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/projects/${project.id}`} className="flex-1">
                    <h3 className="line-clamp-2 text-lg font-semibold text-primary-foreground transition-colors hover:underline">
                      {projectDisplayName(project)}
                    </h3>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 text-primary-foreground/80 hover:bg-white/20 hover:text-primary-foreground"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(project)}>
                        {t("common", "edit")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(project)}
                      >
                        Sil
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="mt-3 flex justify-end">
                  <TooltipProvider>
                    <div className="flex -space-x-2">
                      {membersWithPhotos(project.members, photoCatalog)
                        .filter((m) => m.user)
                        .slice(0, 4)
                        .map((m) => (
                        <Tooltip key={m.id}>
                          <TooltipTrigger asChild>
                            <UserAvatar
                              user={m.user}
                              className="h-7 w-7 border-2 border-primary/80"
                              fallbackClassName="bg-white/20 text-[10px] text-primary-foreground"
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            {m.user?.first_name} {m.user?.last_name}
                          </TooltipContent>
                        </Tooltip>
                      ))}
                    </div>
                  </TooltipProvider>
                </div>
              </ProjectCardBanner>
              <Link href={`/projects/${project.id}`} className="flex flex-1 flex-col space-y-3 p-4">
                <div className="space-y-2">
                  <ProjectStatusBadge status={project.status} />
                  {project.client && (
                    <p className="text-xs text-muted-foreground">{project.client}</p>
                  )}
                  {project.location && (
                    <p className="text-xs italic text-muted-foreground">{project.location}</p>
                  )}
                </div>
                {project.can_view_progress ? (
                  <ProjectProgressBars project={project} compact className="mt-auto" />
                ) : null}
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium">Proje</th>
                <th className="px-4 py-3 font-medium">{t("projects", "alterNo")}</th>
                <th className="px-4 py-3 font-medium">{t("projects", "client")}</th>
                <th className="px-4 py-3 font-medium">{t("projects", "location")}</th>
                {showProgressColumns ? (
                  <>
                    <th className="min-w-[12rem] px-4 py-3 font-medium">{t("projects", "physicalProgress")}</th>
                    <th className="min-w-[10rem] px-4 py-3 font-medium">{t("projects", "financialProgress")}</th>
                  </>
                ) : null}
                <th className="px-4 py-3 font-medium">{t("projects", "status")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((project) => (
                <tr
                  key={project.id}
                  className="cursor-pointer border-b transition-colors hover:bg-muted/30"
                  onClick={() => router.push(`/projects/${project.id}`)}
                >
                  <td className="px-4 py-3 font-medium text-primary">{projectDisplayName(project)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{project.alter_no || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{project.client || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{project.location || "—"}</td>
                  {showProgressColumns ? (
                    <>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        {project.can_view_progress ? (
                          <ProjectProgressBars project={project} compact show="physical" />
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        {project.can_view_progress ? (
                          <ProjectProgressBars project={project} compact show="financial" />
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    </>
                  ) : null}
                  <td className="px-4 py-3">
                    <ProjectStatusBadge status={project.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ProjectFormDialog
        open={Boolean(editProject)}
        onOpenChange={(open) => !open && setEditProject(null)}
        project={editProject}
        onSaved={handleProjectSaved}
      />
    </div>
  );
}
