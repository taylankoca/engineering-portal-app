/** Client-side BFF/proxy wrapper — cookie auth, no token in browser. */

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) {
    throw new Error(data.message || res.statusText || "Request failed");
  }
  return data;
}

function filenameFromDisposition(header: string | null): string {
  if (!header) return "indir";
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain?.[1] || "indir";
}

const PREVIEW_MIME: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  txt: "text/plain",
  csv: "text/csv",
};

function previewBlob(blob: Blob, filename: string, contentType: string | null): Blob {
  const headerType = (contentType || blob.type || "").split(";")[0].trim().toLowerCase();
  const extension = filename.split(".").pop()?.toLowerCase() || "";
  const mapped = PREVIEW_MIME[extension];
  const type =
    headerType && headerType !== "application/octet-stream"
      ? headerType
      : mapped || headerType || "application/octet-stream";
  if (blob.type === type) return blob;
  return new Blob([blob], { type });
}

async function fetchDownloadTicket(body: Record<string, unknown>) {
  const response = await fetch("/api/download", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(data.message || "Dosya indirilemedi");
  }
  return response;
}

async function openDownloadTicket(body: Record<string, unknown>) {
  const response = await fetchDownloadTicket(body);
  const blob = await response.blob();
  const filename = filenameFromDisposition(response.headers.get("Content-Disposition"));
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

async function openPreviewTicket(body: Record<string, unknown>, preview: Window) {
  try {
    const response = await fetchDownloadTicket(body);
    const filename = filenameFromDisposition(response.headers.get("Content-Disposition"));
    const blob = previewBlob(
      await response.blob(),
      filename,
      response.headers.get("Content-Type")
    );
    const objectUrl = URL.createObjectURL(blob);
    try {
      preview.opener = null;
    } catch {
      // The preview window can still show the file.
    }
    preview.location.replace(objectUrl);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 120000);
  } catch (error) {
    preview.close();
    throw error;
  }
}

export async function portalJson<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(path, init);
  return parseJson<T>(res);
}

export async function portalProxy<T>(
  segments: string,
  init: RequestInit = {}
): Promise<T> {
  return portalJson<T>(`/api/proxy/${segments}`, init);
}

export const portalApi = {
  resetDemoDatabase: () =>
    portalProxy<{ success: boolean; message?: string }>("system/reset-demo", {
      method: "POST",
    }),

  refreshSession: () =>
    portalJson<{ success: boolean; expires_in?: number }>("/api/auth/refresh", {
      method: "POST",
    }),

  createProject: (body: Record<string, unknown>) =>
    portalJson<{ project: unknown; message?: string }>("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateProject: (id: number, body: Record<string, unknown>) =>
    portalJson<{ project: unknown; message?: string }>(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteProject: (id: number) =>
    portalJson<{ message?: string }>(`/api/projects/${id}`, { method: "DELETE" }),

  updateUser: (id: number, body: Record<string, unknown>) =>
    portalJson<{ user: unknown; message?: string }>(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  createTask: (body: Record<string, unknown>) =>
    portalProxy<{ task: unknown }>("projects/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  createTasklist: (projectId: number, body: { name: string; description?: string }) =>
    portalProxy<{ tasklist: unknown }>(`projects/${projectId}/tasklists`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateTask: (id: number, body: Record<string, unknown>) =>
    portalJson<{ task: unknown }>(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteTask: (id: number) =>
    portalJson<{ message?: string }>(`/api/tasks/${id}`, { method: "DELETE" }),

  transitionTask: (id: number, action: "cancel" | "reopen" | "complete", note: string) =>
    portalProxy<{ task: unknown; message?: string }>(`projects/tasks/${id}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    }),

  createCommunication: (body: Record<string, unknown> | FormData) => {
    const isFormData = body instanceof FormData;
    return portalProxy<{ communication: unknown }>("projects/communications", {
      method: "POST",
      ...(isFormData
        ? { body }
        : {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }),
    });
  },

  updateCommunication: (id: number, body: Record<string, unknown> | FormData) => {
    const isFormData = body instanceof FormData;
    return portalProxy<{ communication: unknown }>(`projects/communications/${id}`, {
      method: "PATCH",
      ...(isFormData
        ? { body }
        : {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }),
    });
  },

  downloadCommunication: (id: number, attachment?: number) => {
    const body: Record<string, unknown> = { resource: "communication", id };
    if (attachment != null) body.attachment = attachment;
    return openDownloadTicket(body);
  },

  viewCommunication: (id: number, attachment: number | undefined, preview: Window) => {
    const body: Record<string, unknown> = { resource: "communication", id };
    if (attachment != null) body.attachment = attachment;
    return openPreviewTicket(body, preview);
  },

  downloadFile: (id: number, version?: number) => {
    const body: Record<string, unknown> = { resource: "file", id };
    if (version != null) body.version = version;
    return openDownloadTicket(body);
  },

  viewFile: (id: number, version: number | undefined, preview: Window) => {
    const body: Record<string, unknown> = { resource: "file", id };
    if (version != null) body.version = version;
    return openPreviewTicket(body, preview);
  },

  downloadSubcontractorContract: (id: number) =>
    openDownloadTicket({ resource: "subcontractor_contract", id }),

  viewSubcontractorContract: (id: number, preview: Window) =>
    openPreviewTicket({ resource: "subcontractor_contract", id }, preview),

  createWorkPlanItem: (projectId: number, body: Record<string, unknown>) =>
    portalProxy<{ item: unknown }>(`projects/${projectId}/work-plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateWorkPlanItem: (projectId: number, body: Record<string, unknown>) =>
    portalProxy<{ item: unknown }>(`projects/${projectId}/work-plan`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteWorkPlanItem: (projectId: number, itemId: number) =>
    portalProxy<{ success?: boolean }>(
      `projects/${projectId}/work-plan?item_id=${itemId}`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: itemId }),
      }
    ),

  createWorkPlanEntry: (projectId: number, itemId: number, body: Record<string, unknown>) =>
    portalProxy<{ item: unknown }>(`projects/${projectId}/work-plan/${itemId}/entries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateWorkPlanEntry: (
    projectId: number,
    itemId: number,
    entryId: number,
    body: Record<string, unknown>
  ) =>
    portalProxy<{ item: unknown }>(`projects/${projectId}/work-plan/${itemId}/entries/${entryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteWorkPlanEntry: (projectId: number, itemId: number, entryId: number) =>
    portalProxy<{ item: unknown }>(`projects/${projectId}/work-plan/${itemId}/entries/${entryId}`, {
      method: "DELETE",
    }),

  createUnit: (body: Record<string, unknown>) =>
    portalProxy<{ unit: unknown }>("units", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateUnit: (body: Record<string, unknown>) =>
    portalProxy<{ unit: unknown }>("units", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteUnit: (id: number) =>
    portalProxy<{ success?: boolean }>(`units?id=${id}`, { method: "DELETE" }),

  uploadFile: (formData: FormData) =>
    portalJson<{ file: unknown; message?: string }>("/api/files", {
      method: "POST",
      body: formData,
    }),

  createInventory: (formData: FormData) =>
    portalProxy<{ inventory: unknown }>("inventory", {
      method: "POST",
      body: formData,
    }),

  getSubmission: (id: number) =>
    portalProxy<{ submission: unknown }>(`forms/submissions/${id}`),

  actOnSubmission: (
    id: number,
    action: "approve" | "reject" | "cancel" | "archive",
    note?: string
  ) =>
    portalProxy<{ message?: string }>(`forms/submissions/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, note }),
    }),

  downloadSubmissionPdf: (id: number) =>
    openDownloadTicket({ resource: "form_pdf", id }),

  viewSubmissionPdf: (id: number, preview: Window) =>
    openPreviewTicket({ resource: "form_pdf", id }, preview),

  exportSubmissions: () => openDownloadTicket({ resource: "form_export" }),

  createReservation: (body: Record<string, unknown>) =>
    portalProxy<{ reservation: unknown; message?: string }>("vehicles/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateReservation: (id: number, body: Record<string, unknown>) =>
    portalProxy<{ reservation: unknown }>(`vehicles/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  cancelReservation: (id: number, reason?: string) =>
    portalProxy<{ reservation: unknown; message?: string }>(`vehicles/reservations/${id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cancel_reason: reason || "" }),
    }),

  createManagementTask: (body: Record<string, unknown>) =>
    portalProxy<{ task: unknown; message?: string }>("projects/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  sendFeedback: (message: string) =>
    portalProxy<{ message?: string }>("settings/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    }),

  createSubcontractor: (body: Record<string, unknown>) =>
    portalProxy<{ subcontractor: unknown }>("projects/subcontractors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateSubcontractor: (id: number, body: Record<string, unknown>) =>
    portalProxy<{ subcontractor: unknown }>(`projects/subcontractors/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteSubcontractor: (id: number) =>
    portalProxy<{ message?: string }>(`projects/subcontractors/${id}`, { method: "DELETE" }),

  updateInventory: (id: number, formData: FormData) =>
    portalProxy<{ inventory: unknown }>(`inventory/${id}`, {
      method: "PATCH",
      body: formData,
    }),

  deleteInventory: (id: number) =>
    portalProxy<{ message?: string }>(`inventory/${id}`, { method: "DELETE" }),

  updateFile: (id: number, body: Record<string, unknown>) =>
    portalProxy<{ file: unknown }>(`projects/files/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteFile: (id: number) =>
    portalProxy<{ message?: string }>(`projects/files/${id}`, { method: "DELETE" }),

  uploadFileVersion: (id: number, formData: FormData) =>
    portalProxy<{ file: unknown }>(`projects/files/${id}/versions`, {
      method: "POST",
      body: formData,
    }),

  addProjectMember: (projectId: number, body: { user_id: number; role: string }) =>
    portalProxy<{ member: unknown }>(`projects/${projectId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateProjectMember: (projectId: number, memberId: number, body: { role: string }) =>
    portalProxy<{ member: unknown }>(`projects/${projectId}/members/${memberId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  removeProjectMember: (projectId: number, memberId: number) =>
    portalProxy<{ message?: string }>(
      `projects/${projectId}/members/${memberId}`,
      { method: "DELETE" }
    ),

  listProjectSites: (projectId: number) =>
    portalProxy<{ sites: unknown[] }>(`projects/${projectId}/sites`),

  addProjectSite: (
    projectId: number,
    body: { name: string; address?: string; location?: string; slug?: string }
  ) =>
    portalProxy<{ site: unknown }>(`projects/${projectId}/sites`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateProjectSite: (
    projectId: number,
    siteId: number,
    body: { name?: string; address?: string | null; location?: string | null; slug?: string }
  ) =>
    portalProxy<{ site: unknown }>(`projects/${projectId}/sites/${siteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  removeProjectSite: (projectId: number, siteId: number) =>
    portalProxy<{ message?: string }>(`projects/${projectId}/sites/${siteId}`, {
      method: "DELETE",
    }),

  addProjectSiteMember: (
    projectId: number,
    siteId: number,
    body: { user_id: number; role: string }
  ) =>
    portalProxy<{ member: unknown }>(`projects/${projectId}/sites/${siteId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateProjectSiteMember: (
    projectId: number,
    siteId: number,
    memberId: number,
    body: { role: string }
  ) =>
    portalProxy<{ member: unknown }>(
      `projects/${projectId}/sites/${siteId}/members/${memberId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    ),

  removeProjectSiteMember: (projectId: number, siteId: number, memberId: number) =>
    portalProxy<{ message?: string }>(
      `projects/${projectId}/sites/${siteId}/members/${memberId}`,
      { method: "DELETE" }
    ),

  attachProjectSubcontractor: (projectId: number, subcontractorId: number) =>
    portalProxy<{ subcontractor: unknown }>(`projects/${projectId}/subcontractors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subcontractor_id: subcontractorId }),
    }),

  addSubcontractorContract: (projectId: number, subcontractorId: number, body: FormData) =>
    portalProxy<{ contract: unknown }>(
      `projects/${projectId}/subcontractors/${subcontractorId}/contracts`,
      { method: "POST", body }
    ),

  deleteSubcontractorContract: (projectId: number, subcontractorId: number, contractId: number) =>
    portalProxy<{ message?: string }>(
      `projects/${projectId}/subcontractors/${subcontractorId}/contracts/${contractId}`,
      { method: "DELETE" }
    ),

  detachProjectSubcontractor: (projectId: number, subcontractorId: number) =>
    portalProxy<{ message?: string }>(
      `projects/${projectId}/subcontractors/${subcontractorId}`,
      { method: "DELETE" }
    ),

  createProjectComment: (projectId: number, body: { comment: string; mention_user_ids?: number[] }) =>
    portalProxy<{ comment: unknown }>(`projects/${projectId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteProjectComment: (projectId: number, commentId: number) =>
    portalProxy<{ message?: string }>(`projects/${projectId}/comments/${commentId}`, {
      method: "DELETE",
    }),

  createProjectWorklog: (projectId: number, body: Record<string, unknown>) =>
    portalProxy<{ worklog: unknown }>(`projects/${projectId}/worklogs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateProjectWorklog: (projectId: number, worklogId: number, body: Record<string, unknown>) =>
    portalProxy<{ worklog: unknown }>(`projects/${projectId}/worklogs/${worklogId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteProjectWorklog: (projectId: number, worklogId: number) =>
    portalProxy<{ message?: string }>(`projects/${projectId}/worklogs/${worklogId}`, {
      method: "DELETE",
    }),

  createProjectHistory: (projectId: number, body: { note: string }) =>
    portalProxy<{ history: unknown }>(`projects/${projectId}/history`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  deleteProjectHistory: (projectId: number, historyId: number) =>
    portalProxy<{ message?: string }>(`projects/${projectId}/history/${historyId}`, {
      method: "DELETE",
    }),

  createForm: (body: Record<string, unknown>) =>
    portalProxy<{ form: unknown }>("forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateForm: (code: string, body: Record<string, unknown>) =>
    portalProxy<{ form: unknown }>(`forms/${code}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  assignFormSubmitter: (code: string, body: Record<string, unknown>) =>
    portalProxy<{ message?: string }>(`forms/${code}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  inviteUser: (body: { email: string; first_name: string; last_name: string }) =>
    portalProxy<{ user: unknown }>("users/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  addUnitMember: (unitId: number, body: { user_id: number }) =>
    portalProxy<{ unit: unknown }>(`units/${unitId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  removeUnitMember: (unitId: number, userId: number) =>
    portalProxy<{ success?: boolean }>(
      `units/${unitId}/members/${userId}`,
      { method: "DELETE" }
    ),

  getTaskComments: (taskId: number) =>
    portalProxy<{ comments: unknown[] }>(`projects/tasks/${taskId}/comments`),

  createTaskComment: (taskId: number, body: { content?: string; body?: string }) =>
    portalProxy<{ comment: unknown }>(`projects/tasks/${taskId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: body.body || body.content || "" }),
    }),

  markNotificationRead: (id: number) =>
    portalProxy<{ notification: unknown }>(`settings/notifications/${id}/read`, {
      method: "PATCH",
    }),

  markAllNotificationsRead: () =>
    portalProxy<{ updated: number }>("settings/notifications/read-all", {
      method: "POST",
    }),

  getNotifications: () =>
    portalProxy<{ notifications: unknown[] }>("settings/notifications"),

  getReleases: () =>
    portalProxy<{
      releases: {
        id?: number | null;
        code: string;
        released_on: string | null;
        title: { tr?: string | null; en?: string | null; ru?: string | null; ur?: string | null };
        body: { tr?: string | null; en?: string | null; ru?: string | null; ur?: string | null };
        suggested_by: { id: number; name: string } | null;
      }[];
    }>("settings/releases"),

  getRuntime: () =>
    portalProxy<{
      plugins: { code: string; version: string | null; commit: string | null }[];
      theme: { code: string; version: string | null; commit: string | null } | null;
    }>("settings/runtime"),

  getMemberships: () =>
    portalProxy<{ groups: { id: number; name: string }[]; units: { id: number; name: string; role?: string | null }[] }>(
      "settings/memberships"
    ),

  search: (params: { q: string; types?: string }) => {
    const query = new URLSearchParams();
    query.set("q", params.q);
    if (params.types) query.set("types", params.types);
    return portalProxy<{
      items?: import("@/types").SearchHit[];
      results?: import("@/types").SearchResults;
      query?: string;
    }>(`system/search?${query.toString()}`);
  },

  getRequestLogs: (params: {
    page?: number;
    limit?: number;
    user_id?: number | string;
    method?: string;
    path?: string;
    q?: string;
    date_from?: string;
    date_to?: string;
    group_by?: string;
  } = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      query.set(key, String(value));
    });
    const qs = query.toString();
    return portalProxy<import("@/types").ApiRequestLogsResult>(
      `system/request-logs${qs ? `?${qs}` : ""}`
    );
  },
};
