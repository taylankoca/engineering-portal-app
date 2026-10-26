import mockData from "@/data/mock-data.json";
import { ONBOARDING_STEPS } from "@/lib/onboarding-constants";
import {
  mapApiCommunication,
  mapApiFormDetail,
  mapApiPortalFile,
  mapApiProject,
  mapApiSubmission,
  mapApiTask,
  mapApiTasksFromProject,
  mapApiTasklistsFromProject,
  mapApiUser,
  mapApiWorkPlanItem,
  type ApiCommunicationRaw,
  type ApiFormDetailRaw,
  type ApiPortalFileRaw,
  type ApiProjectRaw,
  type ApiSubmissionRaw,
  type ApiTaskRaw,
  type ApiWorkPlanItemRaw,
} from "@/lib/api-mappers";
import {
  isAuthExpiredError,
  logoutAndRedirect,
  rethrowAuthOrFallback,
} from "@/lib/server-errors";
import { API_COOKIE, resolveApiBase } from "@/lib/api-hosts";
import { canonicalProjectStatus } from "@/lib/project-status";
import { cookies } from "next/headers";
import { VIEW_COOKIE, parseViewCookie, viewOmitHeaders } from "@/lib/view-as";
import type {
  ApiRequestLogsResult,
  AuditEntry,
  Communication,
  CommunicationWritePayload,
  DashboardActivity,
  DashboardCharts,
  DashboardStats,
  DashboardWidgets,
  FleetVehicle,
  FormDetail,
  FormSubmission,
  FormSummary,
  GlobalWorklog,
  HealthStatus,
  InventoryItem,
  CalendarEvent,
  CalendarLayer,
  LoginResponse,
  Notification,
  OnboardingStatus,
  OnboardingSubmitResponse,
  PortalFile,
  Project,
  ProjectWritePayload,
  SearchResults,
  Subcontractor,
  SubmissionBuckets,
  Task,
  Tasklist,
  TaskWritePayload,
  Unit,
  User,
  VehicleReservation,
  WorkPlanItem,
  WorkPlanWritePayload,
} from "@/types";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

async function getApiBase(override?: string | null): Promise<string> {
  if (override) return resolveApiBase(override);
  try {
    const store = await cookies();
    return resolveApiBase(store.get(API_COOKIE)?.value);
  } catch {
    return resolveApiBase();
  }
}

const EMPTY_DASHBOARD: DashboardStats = {
  activeProjects: 0,
  pendingTasks: 0,
  newCommunications: 0,
  projectCount: 0,
};

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
  apiBase?: string
): Promise<T> {
  const headers: HeadersInit = {
    Accept: "application/json",
    "User-Agent": "EngineeringPortalApp/1.0",
    ...(options.headers || {}),
  };

  const hasBody = options.body !== undefined && options.body !== null;
  if (hasBody && !(options.body instanceof FormData)) {
    (headers as Record<string, string>)["Content-Type"] = "application/json";
  }

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  try {
    const store = await cookies();
    Object.assign(headers, viewOmitHeaders(parseViewCookie(store.get(VIEW_COOKIE)?.value)));
  } catch {
    // request cookies are unavailable outside a server render
  }

  const base = await getApiBase(apiBase);
  const res = await fetch(`${base}${path}`, { ...options, headers });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    const message = error.message || "API request failed";
    if (res.status === 401) {
      throw new Error(`AUTH_EXPIRED:${message}`);
    }
    throw new Error(message);
  }
  return res.json();
}

async function readOrFallback<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    return rethrowAuthOrFallback(error, fallback);
  }
}

async function fetchProjectsRaw(
  token?: string,
  options: { id?: number; includeCommunications?: boolean } = {}
): Promise<ApiProjectRaw[]> {
  const params = new URLSearchParams();
  if (options.id) params.set("id", String(options.id));
  if (options.includeCommunications) params.set("include", "communications");

  const query = params.toString();
  const path = query ? `/api/projects?${query}` : "/api/projects";
  const res = await apiFetch<{ projects: ApiProjectRaw[] }>(path, {}, token);
  return res.projects || [];
}

function normalizeProjectStatus(status?: string | null): Project["status"] {
  return canonicalProjectStatus(status) || "ongoing";
}

export const dataService = {
  isMockMode: () => USE_MOCK,

  async login(email: string, password: string, apiBase?: string): Promise<LoginResponse> {
    if (USE_MOCK) {
      const user = mockData.users.find((u) => u.email === email) || mockData.currentUser;
      return {
        success: true,
        access_token: "mock-jwt-token",
        token_type: "Bearer",
        expires_in: 3600,
        user: user as User,
      };
    }

    const res = await apiFetch<LoginResponse>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      undefined,
      apiBase
    );
    return { ...res, user: mapApiUser(res.user) };
  },

  async refreshToken(token: string): Promise<LoginResponse> {
    if (USE_MOCK) {
      return {
        success: true,
        access_token: "mock-jwt-token",
        token_type: "Bearer",
        expires_in: 3600,
        user: mockData.currentUser as User,
      };
    }
    const res = await apiFetch<LoginResponse>("/api/auth/refresh", { method: "POST" }, token);
    return { ...res, user: mapApiUser(res.user) };
  },

  async getAuthSession(token?: string): Promise<User | null> {
    if (USE_MOCK) return mockData.currentUser as User;
    try {
      const res = await apiFetch<{ user: User }>("/api/auth/session", {}, token);
      return res.user ? mapApiUser(res.user) : null;
    } catch (error) {
      if (isAuthExpiredError(error)) logoutAndRedirect();
      return null;
    }
  },

  async getUsers(token?: string, projectId?: number): Promise<User[]> {
    if (USE_MOCK) return mockData.users as User[];
    return readOrFallback(async () => {
      const path = projectId ? `/api/users?project_id=${projectId}` : "/api/users";
      const res = await apiFetch<{ users: User[] }>(path, {}, token);
      return (res.users || []).map(mapApiUser);
    }, []);
  },

  async getUser(id: number, token?: string): Promise<User | null> {
    if (USE_MOCK) {
      return (mockData.users as User[]).find((u) => u.id === id) || null;
    }
    try {
      const res = await apiFetch<{ user: User }>(`/api/users/${id}`, {}, token);
      return mapApiUser(res.user);
    } catch (error) {
      if (isAuthExpiredError(error)) logoutAndRedirect();
      try {
        const users = await this.getUsers(token);
        return users.find((u) => u.id === id) || null;
      } catch (fallbackError) {
        return rethrowAuthOrFallback(fallbackError, null);
      }
    }
  },

  async updateUserProfile(
    id: number,
    token: string,
    payload: Partial<User>
  ): Promise<User> {
    if (USE_MOCK) {
      return { ...(mockData.currentUser as User), ...payload, id };
    }
    const res = await apiFetch<{ user: User }>(
      `/api/users/${id}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    );
    return mapApiUser(res.user);
  },

  async getProjects(token?: string): Promise<Project[]> {
    if (USE_MOCK) return mockData.projects as Project[];
    return readOrFallback(() => this.getProjectsOrThrow(token), []);
  },

  async getProjectsOrThrow(token?: string): Promise<Project[]> {
    if (USE_MOCK) return mockData.projects as Project[];
    const raw = await fetchProjectsRaw(token);
    return raw.map((p) => {
      const mapped = mapApiProject(p);
      return { ...mapped, status: normalizeProjectStatus(mapped.status) };
    });
  },

  async getProject(
    id: number,
    token?: string,
    options: { includeCommunications?: boolean } = { includeCommunications: true }
  ): Promise<{ project: Project | null; communications: Communication[]; tasks: Task[]; tasklists: Tasklist[] }> {
    if (USE_MOCK) {
      const project = (mockData.projects as Project[]).find((p) => p.id === id) || null;
      const communications = (mockData.communications as Communication[]).filter(
        (c) => c.project_id === id
      );
      const tasks = (mockData.tasks as Task[]).filter((t) => t.project_id === id);
      const listMap = new Map<string, Tasklist>();
      for (const task of tasks) {
        const name = task.group_name || "Görevler";
        if (!listMap.has(name)) {
          listMap.set(name, { id: 0, project_id: id, name, tasks: [] });
        }
        listMap.get(name)!.tasks.push(task);
      }
      return { project, communications, tasks, tasklists: Array.from(listMap.values()) };
    }

    try {
      const include = options.includeCommunications ? "?include=communications" : "";
      const res = await apiFetch<{ project: ApiProjectRaw }>(
        `/api/projects/${id}${include}`,
        {},
        token
      );
      const raw = res.project;
      if (!raw) return { project: null, communications: [], tasks: [], tasklists: [] };
      const project = {
        ...mapApiProject(raw),
        status: normalizeProjectStatus(raw.status),
      };
      const communications = (raw.communications || []).map(mapApiCommunication);
      const tasks = mapApiTasksFromProject(raw).map((task) => ({
        ...task,
        project: { id: project.id, name: project.name, alter_no: project.alter_no || null },
      }));
      const tasklists = mapApiTasklistsFromProject(raw).map((list) => ({
        ...list,
        tasks: list.tasks.map((task) => ({
          ...task,
          project: { id: project.id, name: project.name, alter_no: project.alter_no || null },
        })),
      }));
      return { project, communications, tasks, tasklists };
    } catch (error) {
      if (isAuthExpiredError(error)) logoutAndRedirect();
      try {
        const rawList = await fetchProjectsRaw(token, {
          id,
          includeCommunications: options.includeCommunications,
        });
        const raw = rawList[0];
        if (!raw) return { project: null, communications: [], tasks: [], tasklists: [] };
        const project = {
          ...mapApiProject(raw),
          status: normalizeProjectStatus(raw.status),
        };
        return {
          project,
          communications: (raw.communications || []).map(mapApiCommunication),
          tasks: mapApiTasksFromProject(raw).map((task) => ({
            ...task,
            project: { id: project.id, name: project.name, alter_no: project.alter_no || null },
          })),
          tasklists: mapApiTasklistsFromProject(raw).map((list) => ({
            ...list,
            tasks: list.tasks.map((task) => ({
              ...task,
              project: { id: project.id, name: project.name, alter_no: project.alter_no || null },
            })),
          })),
        };
      } catch (fallbackError) {
        return rethrowAuthOrFallback(fallbackError, {
          project: null,
          communications: [],
          tasks: [],
          tasklists: [],
        });
      }
    }
  },

  async createProject(token: string, payload: ProjectWritePayload): Promise<Project> {
    if (USE_MOCK) {
      return {
        id: Date.now(),
        name: payload.name,
        slug: payload.slug || payload.name.toLowerCase().replace(/\s+/g, "-"),
        description: payload.description,
        status: "ongoing",
        members: [],
        subcontractors: [],
      };
    }
    const res = await apiFetch<{ project: ApiProjectRaw }>(
      "/api/projects",
      { method: "POST", body: JSON.stringify(payload) },
      token
    );
    return {
      ...mapApiProject(res.project),
      status: normalizeProjectStatus(res.project.status),
    };
  },

  async updateProject(
    id: number,
    token: string,
    payload: Partial<ProjectWritePayload>
  ): Promise<Project> {
    if (USE_MOCK) {
      const existing = (mockData.projects as Project[]).find((p) => p.id === id);
      return { ...(existing as Project), ...payload, id, name: payload.name || existing?.name || "" };
    }
    const res = await apiFetch<{ project: ApiProjectRaw }>(
      `/api/projects/${id}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    );
    return {
      ...mapApiProject(res.project),
      status: normalizeProjectStatus(res.project.status),
    };
  },

  async deleteProject(id: number, token: string): Promise<void> {
    if (USE_MOCK) return;
    await apiFetch(`/api/projects/${id}`, { method: "DELETE" }, token);
  },

  async getUnits(token?: string): Promise<{ units: Unit[]; canManage: boolean }> {
    if (USE_MOCK) return { units: mockData.units as Unit[], canManage: true };
    return readOrFallback(async () => {
      const res = await apiFetch<{ units: Unit[]; can_manage?: boolean }>("/api/units", {}, token);
      return { units: res.units || [], canManage: Boolean(res.can_manage) };
    }, { units: [], canManage: false });
  },

  async createUnit(
    token: string,
    payload: { name: string; slug?: string; parent_id?: number | null }
  ): Promise<Unit> {
    if (USE_MOCK) {
      return { id: Date.now(), name: payload.name, slug: payload.slug || "", users: [] };
    }
    const res = await apiFetch<{ unit: Unit }>(
      "/api/units",
      { method: "POST", body: JSON.stringify(payload) },
      token
    );
    return res.unit;
  },

  async updateUnit(
    token: string,
    payload: { id: number; name?: string; slug?: string; parent_id?: number | null }
  ): Promise<Unit> {
    if (USE_MOCK) {
      return { id: payload.id, name: payload.name || "", slug: payload.slug || "", users: [] };
    }
    const res = await apiFetch<{ unit: Unit }>(
      "/api/units",
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    );
    return res.unit;
  },

  async deleteUnit(token: string, id: number): Promise<void> {
    if (USE_MOCK) return;
    await apiFetch(`/api/units?id=${id}`, { method: "DELETE" }, token);
  },

  async getCommunications(token?: string, projectId?: number): Promise<Communication[]> {
    if (USE_MOCK) {
      const items = mockData.communications as Communication[];
      return projectId ? items.filter((c) => c.project_id === projectId) : items;
    }

    return readOrFallback(async () => {
      const path = projectId
        ? `/api/projects/communications?project_id=${projectId}`
        : "/api/projects/communications";
      const res = await apiFetch<{ communications: ApiCommunicationRaw[] }>(path, {}, token);
      return (res.communications || []).map(mapApiCommunication);
    }, []);
  },

  async createCommunication(
    token: string,
    payload: CommunicationWritePayload
  ): Promise<Communication> {
    if (USE_MOCK) {
      return {
        id: Date.now(),
        project_id: payload.project_id,
        direction: (payload.direction as Communication["direction"]) || "incoming",
        subject: payload.subject || payload.title || "",
        institution: payload.institution || "",
        date: payload.date || new Date().toISOString(),
      };
    }
    const res = await apiFetch<{ communication: ApiCommunicationRaw }>(
      "/api/projects/communications",
      { method: "POST", body: JSON.stringify(payload) },
      token
    );
    return mapApiCommunication(res.communication);
  },

  async updateCommunication(
    id: number,
    token: string,
    payload: Partial<CommunicationWritePayload>
  ): Promise<Communication> {
    if (USE_MOCK) {
      return {
        id,
        project_id: payload.project_id,
        direction: "incoming",
        subject: payload.subject || payload.title || "",
        institution: payload.institution || "",
        date: payload.date || "",
      };
    }
    const res = await apiFetch<{ communication: ApiCommunicationRaw }>(
      `/api/projects/communications/${id}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    );
    return mapApiCommunication(res.communication);
  },

  async getTasks(token?: string, projectId?: number): Promise<Task[]> {
    if (USE_MOCK) {
      const items = (mockData.tasks as Task[]).map((t) => ({
        ...t,
        project:
          t.project_id != null
            ? {
                id: t.project_id,
                name: mockData.projects.find((p) => p.id === t.project_id)?.name || "",
              }
            : undefined,
      }));
      return projectId ? items.filter((t) => t.project_id === projectId) : items;
    }

    try {
      const path = projectId ? `/api/projects/tasks?project_id=${projectId}` : "/api/projects/tasks";
      const res = await apiFetch<{ tasks: ApiTaskRaw[] }>(path, {}, token);
      return (res.tasks || []).map((task) => mapApiTask(task));
    } catch (error) {
      if (isAuthExpiredError(error)) logoutAndRedirect();
      return readOrFallback(async () => {
        const projects = await fetchProjectsRaw(token);
        const tasks = projects.flatMap((raw) => {
          const project = mapApiProject(raw);
          return mapApiTasksFromProject(raw).map((task) => ({
            ...task,
            project: { id: project.id, name: project.name, alter_no: project.alter_no || null },
          }));
        });
        return projectId ? tasks.filter((t) => t.project_id === projectId) : tasks;
      }, []);
    }
  },

  async createTask(token: string, payload: TaskWritePayload): Promise<Task> {
    if (USE_MOCK) {
      return {
        id: Date.now(),
        project_id: payload.project_id || 0,
        group_name: payload.group_name || "Genel",
        title: payload.title || payload.name || "Görev",
        status: "open",
        comments_count: 0,
        assignee_ids: payload.user_id ? [payload.user_id] : [],
      };
    }
    const res = await apiFetch<{ task: ApiTaskRaw }>(
      "/api/projects/tasks",
      { method: "POST", body: JSON.stringify(payload) },
      token
    );
    return mapApiTask(res.task);
  },

  async updateTask(
    id: number,
    token: string,
    payload: Partial<TaskWritePayload> & { status?: string; complete_note?: string }
  ): Promise<Task> {
    if (USE_MOCK) {
      return {
        id,
        project_id: payload.project_id || 0,
        group_name: payload.group_name || "Genel",
        title: payload.title || payload.name || "Görev",
        status:
          payload.status === "completed"
            ? "completed"
            : payload.status === "cancelled"
              ? "cancelled"
              : "open",
        assignee_ids: [],
      };
    }
    const res = await apiFetch<{ task: ApiTaskRaw }>(
      `/api/projects/tasks/${id}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    );
    return mapApiTask(res.task);
  },

  async deleteTask(id: number, token: string): Promise<void> {
    if (USE_MOCK) return;
    await apiFetch(`/api/projects/tasks/${id}`, { method: "DELETE" }, token);
  },

  async getFiles(token?: string, projectId?: number): Promise<PortalFile[]> {
    if (USE_MOCK) {
      const items = mockData.files as PortalFile[];
      return projectId ? items.filter((f) => f.project_id === projectId) : items;
    }
    return readOrFallback(async () => {
      const path = projectId ? `/api/projects/files?project_id=${projectId}` : "/api/projects/files";
      const res = await apiFetch<{ files: ApiPortalFileRaw[] }>(path, {}, token);
      return (res.files || []).map(mapApiPortalFile);
    }, []);
  },

  async getFile(id: number, token?: string): Promise<PortalFile | null> {
    if (USE_MOCK) {
      return (mockData.files as PortalFile[]).find((f) => f.id === id) || null;
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ file: ApiPortalFileRaw }>(`/api/projects/files/${id}`, {}, token);
      return mapApiPortalFile(res.file);
    }, null);
  },

  async getProjectFiles(projectId: number, token?: string): Promise<PortalFile[]> {
    if (USE_MOCK) {
      return (mockData.files as PortalFile[]).filter((f) => f.project_id === projectId);
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ files: ApiPortalFileRaw[] }>(
        `/api/projects/${projectId}/files`,
        {},
        token
      );
      return (res.files || []).map(mapApiPortalFile);
    }, []);
  },

  async uploadFile(
    token: string,
    formData: FormData
  ): Promise<PortalFile> {
    if (USE_MOCK) {
      const note = String(formData.get("note") || formData.get("version_note") || "").trim();
      return {
        id: Date.now(),
        name: String(formData.get("title") || formData.get("name") || "Dosya"),
        type: "file",
        versions: [
          {
            version: 1,
            uploaded_at: new Date().toISOString(),
            uploaded_by: "Siz",
            url: "",
            size: "—",
            note,
            is_current: true,
          },
        ],
        updated_at: new Date().toISOString(),
        current_version: 1,
      };
    }
    const res = await apiFetch<{ file: ApiPortalFileRaw }>(
      "/api/projects/files",
      { method: "POST", body: formData },
      token
    );
    return mapApiPortalFile(res.file);
  },

  async getFileDownloadPath(_id: number): Promise<string> {
    void _id;
    return "";
  },

  async getForms(token?: string, locale = "tr"): Promise<{ forms: FormSummary[]; can_manage: boolean }> {
    if (USE_MOCK) {
      const forms = (mockData.forms as FormDetail[]).map(
        ({ static_fields, dynamic_fields, ...form }) => {
          void static_fields;
          void dynamic_fields;
          return form;
        }
      );
      return { forms, can_manage: false };
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ forms: FormSummary[]; can_manage?: boolean }>(
        "/api/forms",
        { headers: { "X-Locale": locale } },
        token
      );
      return {
        forms: res.forms || [],
        can_manage: Boolean(res.can_manage),
      };
    }, { forms: [], can_manage: false });
  },

  async getForm(code: string, token?: string, locale = "tr"): Promise<FormDetail | null> {
    if (USE_MOCK) {
      return (mockData.forms as FormDetail[]).find((f) => f.code === code) || null;
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ form: ApiFormDetailRaw }>(`/api/forms/${code}`, {
        headers: { "X-Locale": locale },
      }, token);
      return mapApiFormDetail(res.form);
    }, null);
  },

  async submitForm(
    code: string,
    token: string,
    payload: Record<string, unknown>,
    locale = "tr"
  ): Promise<{ success: boolean; message?: string; submission?: FormSubmission }> {
    if (USE_MOCK) {
      return { success: true, message: "Form başarıyla gönderildi" };
    }
    const res = await apiFetch<{
      success: boolean;
      message?: string;
      submission?: ApiSubmissionRaw;
    }>(
      `/api/forms/${code}`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "X-Locale": locale },
      },
      token
    );
    return {
      success: res.success,
      message: res.message,
      submission: res.submission ? mapApiSubmission(res.submission) : undefined,
    };
  },

  async getSubmissions(token?: string): Promise<FormSubmission[]> {
    const buckets = await this.getSubmissionBuckets(token);
    const byId = new Map<number, FormSubmission>();
    for (const item of [...buckets.mine, ...buckets.pending_approvals]) {
      byId.set(item.id, item);
    }
    return Array.from(byId.values());
  },

  async getSubmissionBuckets(token?: string): Promise<SubmissionBuckets> {
    if (USE_MOCK) {
      const list = mockData.submissions as FormSubmission[];
      return { mine: list, pending_approvals: list.filter((s) => s.can_approve), my_actions: [] };
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{
        submissions: { mine?: ApiSubmissionRaw[]; pending_approvals?: ApiSubmissionRaw[]; my_actions?: ApiSubmissionRaw[] };
      }>("/api/forms/submissions", {}, token);
      return {
        mine: (res.submissions?.mine || []).map(mapApiSubmission),
        pending_approvals: (res.submissions?.pending_approvals || []).map(mapApiSubmission),
        my_actions: (res.submissions?.my_actions || []).map(mapApiSubmission),
      };
    }, { mine: [], pending_approvals: [], my_actions: [] });
  },

  async getArchivedSubmissions(token?: string): Promise<FormSubmission[]> {
    if (USE_MOCK) return [];
    return readOrFallback(async () => {
      const res = await apiFetch<{
        submissions: { mine?: ApiSubmissionRaw[]; pending_approvals?: ApiSubmissionRaw[] };
      }>("/api/forms/submissions?archived_only=1", {}, token);
      const mine = res.submissions?.mine || [];
      const related = res.submissions?.pending_approvals || [];
      const byId = new Map<number, ApiSubmissionRaw>();
      for (const item of [...mine, ...related]) {
        byId.set(item.id, item);
      }
      return Array.from(byId.values()).map(mapApiSubmission);
    }, []);
  },

  async getSubmission(
    id: number,
    token?: string
  ): Promise<FormSubmission | null> {
    if (USE_MOCK) {
      return (mockData.submissions as FormSubmission[]).find((s) => s.id === id) || null;
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ submission: ApiSubmissionRaw }>(
        `/api/forms/submissions/${id}`,
        {},
        token
      );
      return mapApiSubmission(res.submission);
    }, null);
  },

  async actOnSubmission(
    id: number,
    token: string,
    action: "approve" | "reject" | "cancel" | "archive",
    note?: string
  ): Promise<void> {
    if (USE_MOCK) return;
    await apiFetch(
      `/api/forms/submissions/${id}`,
      { method: "POST", body: JSON.stringify({ action, note }) },
      token
    );
  },

  async getWorkPlan(projectId: number, token?: string): Promise<WorkPlanItem[]> {
    if (USE_MOCK) {
      return (mockData.workPlans as WorkPlanItem[]).filter((w) => w.project_id === projectId);
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ work_plan: ApiWorkPlanItemRaw[] }>(
        `/api/projects/${projectId}/work-plan`,
        {},
        token
      );
      return (res.work_plan || []).map(mapApiWorkPlanItem);
    }, []);
  },

  async createWorkPlanItem(
    projectId: number,
    token: string,
    payload: WorkPlanWritePayload
  ): Promise<WorkPlanItem> {
    if (USE_MOCK) {
      return {
        id: Date.now(),
        project_id: projectId,
        phase: payload.phase || "Genel",
        task: payload.task || payload.name || "",
        status: "pending",
        due_date: payload.due_date || null,
      };
    }
    const res = await apiFetch<{ item: ApiWorkPlanItemRaw }>(
      `/api/projects/${projectId}/work-plan`,
      { method: "POST", body: JSON.stringify(payload) },
      token
    );
    return mapApiWorkPlanItem(res.item);
  },

  async updateWorkPlanItem(
    projectId: number,
    token: string,
    payload: WorkPlanWritePayload & { id: number }
  ): Promise<WorkPlanItem> {
    if (USE_MOCK) {
      return {
        id: payload.id,
        project_id: projectId,
        phase: payload.phase || "Genel",
        task: payload.task || "",
        status: "pending",
        due_date: payload.due_date || null,
      };
    }
    const res = await apiFetch<{ item: ApiWorkPlanItemRaw }>(
      `/api/projects/${projectId}/work-plan`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    );
    return mapApiWorkPlanItem(res.item);
  },

  async deleteWorkPlanItem(
    projectId: number,
    token: string,
    itemId: number
  ): Promise<void> {
    if (USE_MOCK) return;
    await apiFetch(
      `/api/projects/${projectId}/work-plan?item_id=${itemId}`,
      { method: "DELETE", body: JSON.stringify({ id: itemId }) },
      token
    );
  },

  async getOnboarding(token: string): Promise<OnboardingStatus> {
    if (USE_MOCK) {
      const user = mockData.currentUser as User;
      return {
        success: true,
        onboarded: Boolean(user.onboarded),
        onboarding_step: user.onboarded ? ONBOARDING_STEPS.length : 1,
        total_steps: ONBOARDING_STEPS.length,
        steps: ONBOARDING_STEPS.map((step) => ({ ...step })),
        user,
        missing_fields: [],
      };
    }

    const res = await apiFetch<OnboardingStatus>("/api/auth/onboarding", {}, token);
    return {
      ...res,
      user: mapApiUser(res.user),
    };
  },

  async submitOnboarding(
    token: string,
    payload: Record<string, unknown> | FormData
  ): Promise<OnboardingSubmitResponse> {
    if (USE_MOCK) {
      const step = payload instanceof FormData
        ? Number(payload.get("step") || 1)
        : Number((payload as Record<string, unknown>).step || 1);
      const current = mockData.currentUser as User;
      const nextStep = Math.max(Number(current.onboarding_step || 1), step);
      const finished = step >= ONBOARDING_STEPS.length;
      const user: User = {
        ...current,
        onboarding_step: nextStep,
        onboarded: finished ? 1 : 0,
      };

      if (payload instanceof FormData && step === 7) {
        const assetsRaw = payload.get("assets");
        if (typeof assetsRaw === "string" && assetsRaw && assetsRaw !== "[]") {
          try {
            const assets = JSON.parse(assetsRaw) as Array<{ id: string; name: string }>;
            const existing = user.inventories || [];
            const created = assets.map((asset, index) => ({
              id: Date.now() + index,
              name: asset.name,
              photo_url: null,
            }));
            user.inventories = [...existing, ...created];
          } catch {
            // ignore invalid assets payload in mock mode
          }
        }
      }

      return {
        success: true,
        message: finished
          ? "Onboarding bilgileri başarıyla güncellendi"
          : "Kaydedildi",
        onboarded: finished,
        onboarding_step: nextStep,
        total_steps: ONBOARDING_STEPS.length,
        steps: ONBOARDING_STEPS.map((stepDef) => ({ ...stepDef })),
        user,
      };
    }

    const body = payload instanceof FormData ? payload : JSON.stringify(payload);
    const res = await apiFetch<OnboardingSubmitResponse>(
      "/api/auth/onboarding",
      { method: "POST", body },
      token
    );

    return {
      ...res,
      user: mapApiUser(res.user),
      onboarded: Boolean(res.onboarded),
    };
  },

  async skipOnboarding(token: string): Promise<OnboardingSubmitResponse> {
    if (USE_MOCK) {
      const user = { ...(mockData.currentUser as User), onboarded: 1, onboarding_step: ONBOARDING_STEPS.length };
      return {
        success: true,
        message: "Onboarding atlandı",
        onboarded: true,
        onboarding_step: ONBOARDING_STEPS.length,
        total_steps: ONBOARDING_STEPS.length,
        steps: [],
        user,
      };
    }

    try {
      const res = await apiFetch<OnboardingSubmitResponse>(
        "/api/auth/onboarding/skip",
        { method: "POST" },
        token
      );
      return {
        ...res,
        user: mapApiUser(res.user),
        onboarded: Boolean(res.onboarded ?? true),
      };
    } catch (error) {
      if (isAuthExpiredError(error)) logoutAndRedirect();
      // Canlıda /skip henüz yoksa mevcut /api/auth/onboarding üzerinden atla
      const res = await apiFetch<OnboardingSubmitResponse>(
        "/api/auth/onboarding",
        { method: "POST", body: JSON.stringify({ skip: true }) },
        token
      );
      return {
        ...res,
        user: mapApiUser(res.user),
        onboarded: Boolean(res.onboarded ?? true),
      };
    }
  },

  async changePassword(
    token: string,
    payload: {
      user_id: number;
      current_password: string;
      password: string;
      password_confirmation: string;
    }
  ): Promise<{ success: boolean; message: string }> {
    if (USE_MOCK) {
      return { success: true, message: "Şifre başarıyla güncellendi" };
    }

    return apiFetch("/api/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }, token);
  },

  async getDashboardStats(token?: string): Promise<DashboardStats> {
    if (USE_MOCK) {
      const [projects, tasks, communications] = await Promise.all([
        this.getProjects(token),
        this.getTasks(token),
        this.getCommunications(token),
      ]);
      return {
        activeProjects: projects.filter((p) =>
          ["ongoing", "completed-supervision"].includes(canonicalProjectStatus(p.status))
        ).length,
        pendingTasks: tasks.filter((t) => t.status === "open").length,
        newCommunications: communications.filter(
          (c) => new Date(c.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).length,
        projectCount: projects.length,
      };
    }

    try {
      const res = await apiFetch<{
        dashboard: {
          active_projects: number;
          pending_tasks: number;
          new_communications: number;
          project_count: number;
        };
      }>("/api/dashboard", {}, token);
      return {
        activeProjects: res.dashboard.active_projects,
        pendingTasks: res.dashboard.pending_tasks,
        newCommunications: res.dashboard.new_communications,
        projectCount: res.dashboard.project_count,
      };
    } catch (error) {
      if (isAuthExpiredError(error)) logoutAndRedirect();
    }

    try {
      const [projects, tasks, communications] = await Promise.all([
        this.getProjects(token),
        this.getTasks(token),
        this.getCommunications(token),
      ]);
      return {
        activeProjects: projects.filter((p) =>
          ["ongoing", "completed-supervision"].includes(canonicalProjectStatus(p.status))
        ).length,
        pendingTasks: tasks.filter((t) => t.status === "open").length,
        newCommunications: communications.filter(
          (c) => new Date(c.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).length,
        projectCount: projects.length,
      };
    } catch (error) {
      return rethrowAuthOrFallback(error, EMPTY_DASHBOARD);
    }
  },

  async getSubcontractors(token?: string): Promise<Subcontractor[]> {
    if (USE_MOCK) return [];
    return readOrFallback(async () => {
      const res = await apiFetch<{ subcontractors: Subcontractor[] }>(
        "/api/projects/subcontractors",
        {},
        token
      );
      return res.subcontractors || [];
    }, []);
  },

  async getInventory(token?: string): Promise<{ items: InventoryItem[]; canSeeAll: boolean }> {
    if (USE_MOCK) return { items: [], canSeeAll: false };
    return readOrFallback(async () => {
      const res = await apiFetch<{ inventories: InventoryItem[]; can_see_all?: boolean }>(
        "/api/inventory",
        {},
        token
      );
      return { items: res.inventories || [], canSeeAll: Boolean(res.can_see_all) };
    }, { items: [], canSeeAll: false });
  },

  async getDashboardWidgets(token?: string): Promise<DashboardWidgets> {
    const empty: DashboardWidgets = {
      is_management: false,
      today: { travel_count: 0, meeting_count: 0, birthdays: [] },
      work_program: { overdue_tasks: [], overdue_count: 0, active_tasklists: 0 },
      upcoming_tasks: [],
      pending_approvals: [],
      management_tasks: [],
      assigned_management_tasks: [],
    };
    if (USE_MOCK) return empty;
    return readOrFallback(async () => {
      const res = await apiFetch<{ widgets: DashboardWidgets }>("/api/dashboard/widgets", {}, token);
      const w = res.widgets;
      return {
        ...empty,
        ...w,
        upcoming_tasks: (w.upcoming_tasks || []).map((t) =>
          mapApiTask(t as unknown as ApiTaskRaw)
        ),
        work_program: {
          ...empty.work_program,
          ...(w.work_program || {}),
          overdue_tasks: (w.work_program?.overdue_tasks || []).map((t) =>
            mapApiTask(t as unknown as ApiTaskRaw)
          ),
        },
        management_tasks: (w.management_tasks || []).map((t) =>
          mapApiTask(t as unknown as ApiTaskRaw)
        ),
        assigned_management_tasks: (w.assigned_management_tasks || []).map((t) =>
          mapApiTask(t as unknown as ApiTaskRaw)
        ),
      };
    }, empty);
  },

  async getCalendar(token?: string, from?: string, to?: string, locale = "tr"): Promise<{
    layers: CalendarLayer[];
    events: CalendarEvent[];
  }> {
    if (USE_MOCK) return { layers: [], events: [] };
    const qs = new URLSearchParams();
    if (from) qs.set("from", from);
    if (to) qs.set("to", to);
    const suffix = qs.toString() ? `?${qs}` : "";
    return readOrFallback(async () => {
      const res = await apiFetch<{ layers: CalendarLayer[]; events: CalendarEvent[] }>(
        `/api/calendar${suffix}`,
        { headers: { "X-Locale": locale } },
        token
      );
      return { layers: res.layers || [], events: res.events || [] };
    }, { layers: [], events: [] });
  },

  async getPortalAccess(token?: string): Promise<{
    vehicles: boolean;
    correspondence: boolean;
    records: boolean;
    subcontractors: boolean;
    request_logs: boolean;
  }> {
    if (USE_MOCK) {
      return { vehicles: true, correspondence: true, records: true, subcontractors: true, request_logs: true };
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{
        vehicles?: boolean;
        correspondence?: boolean;
        records?: boolean;
        subcontractors?: boolean;
        request_logs?: boolean;
      }>("/api/auth/access", {}, token);
      return {
        vehicles: Boolean(res.vehicles),
        correspondence: Boolean(res.correspondence),
        records: Boolean(res.records),
        subcontractors: Boolean(res.subcontractors),
        request_logs: Boolean(res.request_logs),
      };
    }, {
      vehicles: false,
      correspondence: false,
      records: false,
      subcontractors: false,
      request_logs: false,
    });
  },

  async canViewVehicles(token?: string): Promise<boolean> {
    const access = await this.getPortalAccess(token);
    return access.vehicles;
  },

  async getVehicles(token?: string): Promise<FleetVehicle[]> {
    if (USE_MOCK) return [];
    return readOrFallback(async () => {
      const res = await apiFetch<{ vehicles: FleetVehicle[] }>("/api/vehicles", {}, token);
      return res.vehicles || [];
    }, []);
  },

  async getReservations(token?: string): Promise<VehicleReservation[]> {
    if (USE_MOCK) return [];
    return readOrFallback(async () => {
      const res = await apiFetch<{ reservations: VehicleReservation[] }>(
        "/api/vehicles/reservations",
        {},
        token
      );
      return res.reservations || [];
    }, []);
  },

  async getVehicleCalendar(token?: string): Promise<{
    vehicles: FleetVehicle[];
    events: VehicleReservation[];
  }> {
    if (USE_MOCK) return { vehicles: [], events: [] };
    return readOrFallback(async () => {
      const res = await apiFetch<{ vehicles: FleetVehicle[]; events: VehicleReservation[] }>(
        "/api/vehicles/calendar",
        {},
        token
      );
      return { vehicles: res.vehicles || [], events: res.events || [] };
    }, { vehicles: [], events: [] });
  },

  async getWorklogs(token?: string, q?: string): Promise<GlobalWorklog[]> {
    if (USE_MOCK) return [];
    const suffix = q ? `?q=${encodeURIComponent(q)}` : "";
    return readOrFallback(async () => {
      const res = await apiFetch<{ worklogs: GlobalWorklog[] }>(
        `/api/projects/worklogs${suffix}`,
        {},
        token
      );
      return res.worklogs || [];
    }, []);
  },

  async createInventory(
    token: string,
    payload: { name?: string; title?: string; description?: string } | FormData
  ): Promise<InventoryItem> {
    if (USE_MOCK) {
      return {
        id: Date.now(),
        name:
          payload instanceof FormData
            ? String(payload.get("name") || payload.get("title") || "")
            : payload.name || payload.title || "",
      };
    }
    const body = payload instanceof FormData ? payload : JSON.stringify(payload);
    const res = await apiFetch<{ inventory: InventoryItem }>(
      "/api/inventory",
      { method: "POST", body },
      token
    );
    return res.inventory;
  },

  async getDashboardActivity(token?: string): Promise<DashboardActivity[]> {
    if (USE_MOCK) {
      return [
        {
          id: 1,
          type: "communication",
          title: "Yeni yazışma eklendi",
          description: "Hakediş yazışması",
          created_at: new Date().toISOString(),
          link: "/correspondence",
        },
        {
          id: 2,
          type: "task",
          title: "Görev tamamlandı",
          description: "İş programı revizyonu",
          created_at: new Date(Date.now() - 86400000).toISOString(),
          link: "/tasks",
        },
      ];
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{
        activity?: Array<{
          id?: number;
          type?: string;
          title?: string;
          at?: string;
          status?: string;
          project_id?: number;
        }>;
      }>("/api/dashboard/activity", {}, token);

      return (res.activity || []).map((item, index) => {
        const type = item.type || "unknown";
        const id = item.id ?? index;
        let link: string | null = null;
        if (type === "communication") link = "/correspondence";
        else if (type === "task") link = "/tasks";
        else if (type === "submission") link = "/submissions";

        const title =
          item.title ||
          (type === "submission"
            ? `Başvuru #${id}`
            : type === "task"
              ? `Görev #${id}`
              : type === "communication"
                ? `Yazışma #${id}`
                : `${type} #${id}`);

        return {
          id,
          type,
          title,
          description: item.status || null,
          created_at: item.at || new Date().toISOString(),
          link,
        };
      });
    }, []);
  },

  async getDashboardCharts(token?: string): Promise<DashboardCharts> {
    const empty: DashboardCharts = { monthly: [] };

    if (USE_MOCK) {
      const months = ["2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08"];
      return {
        monthly: months.map((month, i) => ({
          month,
          communications: 3 + i * 2,
          tasks: 5 + i,
        })),
      };
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{
        charts?: {
          monthly?: Array<{ month: string; communications?: number; tasks?: number }>;
          communications?: Array<{ month: string; count?: number }>;
          tasks?: Array<{ month: string; count?: number }>;
        };
      }>("/api/dashboard/charts", {}, token);

      const raw = res.charts;
      if (!raw) return empty;

      if (Array.isArray(raw.monthly)) {
        return {
          monthly: raw.monthly.map((point) => ({
            month: point.month,
            communications: point.communications ?? 0,
            tasks: point.tasks ?? 0,
          })),
        };
      }

      // Legacy/alternate shape from older client versions
      const comms = raw.communications || [];
      const tasks = raw.tasks || [];
      const monthSet = new Set([
        ...comms.map((c) => c.month),
        ...tasks.map((t) => t.month),
      ]);
      return {
        monthly: Array.from(monthSet).map((month) => ({
          month,
          communications: comms.find((c) => c.month === month)?.count ?? 0,
          tasks: tasks.find((t) => t.month === month)?.count ?? 0,
        })),
      };
    }, empty);
  },

  async getNotifications(token?: string): Promise<Notification[]> {
    if (USE_MOCK) {
      return [
        {
          id: 1,
          title: "Onay bekleyen başvuru",
          message: "İzin formu onayınızı bekliyor",
          type: "form",
          level: "action",
          read: false,
          created_at: new Date().toISOString(),
          link: "/submissions",
        },
      ];
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ notifications: Notification[] }>(
        "/api/settings/notifications",
        {},
        token
      );
      return (res.notifications || []).map((note) => ({
        ...note,
        body: note.body || note.message || null,
        message: note.message || note.body || null,
      }));
    }, []);
  },

  async search(token: string | undefined, q: string, types?: string): Promise<SearchResults> {
    if (USE_MOCK) {
      const [projects, users, files, communications, tasks] = await Promise.all([
        this.getProjects(token),
        this.getUsers(token),
        this.getFiles(token),
        this.getCommunications(token),
        this.getTasks(token),
      ]);
      const query = q.toLowerCase();
      const match = (text?: string | null) => (text || "").toLowerCase().includes(query);
      const items = [
        ...projects
          .filter((p) => match(p.name) || match(p.client))
          .map((p) => ({
            type: "project" as const,
            id: p.id,
            title: p.name,
            subtitle: p.client || "",
            href: `/projects/${p.id}`,
          })),
        ...users
          .filter((u) => match(u.first_name) || match(u.last_name) || match(u.email))
          .map((u) => ({
            type: "person" as const,
            id: u.id,
            title: `${u.first_name || ""} ${u.last_name || ""}`.trim(),
            subtitle: u.email || "",
            href: `/people/${u.id}`,
          })),
        ...communications
          .filter((c) => match(c.subject) || match(c.institution))
          .map((c) => ({
            type: "communication" as const,
            id: c.id,
            title: c.subject,
            subtitle: c.institution || "",
            href: `/correspondence?open=${c.id}`,
          })),
        ...files
          .filter((f) => match(f.name))
          .map((f) => ({
            type: "file" as const,
            id: f.id,
            title: f.name,
            subtitle: f.project_name || "",
            href: `/files?open=${f.id}`,
          })),
        ...tasks
          .filter((t) => match(t.title))
          .map((t) => ({
            type: "task" as const,
            id: t.id,
            title: t.title,
            subtitle: t.project?.name || "",
            href: `/tasks?open=${t.id}`,
          })),
      ];
      return {
        items,
        projects: projects.filter((p) => match(p.name) || match(p.client)),
        users: users.filter(
          (u) => match(u.first_name) || match(u.last_name) || match(u.email)
        ),
        files: files.filter((f) => match(f.name)),
        communications: communications.filter((c) => match(c.subject)),
        tasks: tasks.filter((t) => match(t.title)),
      };
    }
    const params = new URLSearchParams({ q });
    if (types) params.set("types", types);
    return readOrFallback(async () => {
      const res = await apiFetch<SearchResults & { results?: SearchResults; items?: SearchResults["items"] }>(
        `/api/system/search?${params.toString()}`,
        {},
        token
      );
      return {
        ...(res.results || {}),
        items: res.items || res.results?.items || [],
      };
    }, { items: [] });
  },

  async getHealth(token?: string): Promise<HealthStatus | null> {
    if (USE_MOCK) {
      return { status: "ok", version: "1.0.0", database: "connected", queue: "ok" };
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ health: HealthStatus }>("/api/system/health", {}, token);
      return res.health;
    }, null);
  },

  async getAudit(token?: string, limit = 50): Promise<AuditEntry[]> {
    if (USE_MOCK) {
      return [
        {
          id: 1,
          action: "update",
          entity_type: "project",
          entity_id: 1,
          user_name: "Admin",
          created_at: new Date().toISOString(),
        },
      ];
    }
    return readOrFallback(async () => {
      const res = await apiFetch<{ audit: AuditEntry[] }>(
        `/api/system/audit?limit=${limit}`,
        {},
        token
      );
      return res.audit || [];
    }, []);
  },

  async getRequestLogs(
    token: string | undefined,
    params: {
      page?: number;
      limit?: number;
      user_id?: number | string;
      method?: string;
      path?: string;
      q?: string;
      date_from?: string;
      date_to?: string;
      group_by?: string;
    } = {}
  ): Promise<ApiRequestLogsResult> {
    const empty: ApiRequestLogsResult = {
      logs: [],
      groups: [],
      meta: { total: 0, page: 1, limit: params.limit || 50, group_by: params.group_by || "none" },
    };
    if (USE_MOCK) {
      return {
        logs: [
          {
            id: 1,
            user_id: 1,
            user_name: "Demo Kullanıcı",
            user_email: "demo@ornek.com",
            method: "GET",
            path: "/api/projects",
            status_code: 200,
            duration_ms: 42,
            ip: "127.0.0.1",
            created_at: new Date().toISOString(),
          },
        ],
        groups: [{ key: "1", label: "Demo Kullanıcı", count: 1 }],
        meta: { total: 1, page: 1, limit: 50, group_by: params.group_by || "none" },
      };
    }
    return readOrFallback(async () => {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") return;
        query.set(key, String(value));
      });
      const qs = query.toString();
      const res = await apiFetch<ApiRequestLogsResult & { success?: boolean }>(
        `/api/system/request-logs${qs ? `?${qs}` : ""}`,
        {},
        token
      );
      return {
        logs: res.logs || [],
        groups: res.groups || [],
        meta: res.meta || empty.meta,
      };
    }, empty);
  },
};
