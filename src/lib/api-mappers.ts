import type {
  Communication,
  CommunicationFileInfo,
  FormDetail,
  FormField,
  FormSubmission,
  PortalFile,
  Project,
  ProjectComment,
  ProjectHistoryNote,
  ProjectMember,
  ProjectSite,
  ProjectWorklog,
  Subcontractor,
  Task,
  TaskComment,
  Tasklist,
  User,
  WorkPlanItem,
} from "@/types";

type ParsedData = Record<string, string | number | undefined>;

export interface ApiProjectRaw {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  status: Project["status"];
  short_name?: string | null;
  type?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  country?: string | null;
  location?: string | null;
  employer?: string | null;
  alter_project_no?: string | null;
  physical_progress?: number | string | null;
  physical_progress_in_progress?: number | string | null;
  financial_progress?: number | string | null;
  can_view_progress?: boolean;
  parsed_data?: ParsedData;
  members?: ProjectMember[];
  sites?: ProjectSite[];
  subcontractors?: Subcontractor[];
  comments?: ProjectComment[];
  worklogs?: ProjectWorklog[];
  history?: ProjectHistoryNote[];
  tasklists?: Array<{ id?: number; name?: string; tasks?: ApiTaskRaw[] }>;
  tasks?: ApiTaskRaw[];
  communications?: ApiCommunicationRaw[];
  created_at?: string;
  updated_at?: string;
}

export interface ApiTaskRaw {
  id: number;
  project_id?: number;
  tasklist_id?: number;
  title?: string;
  name?: string;
  status?: string;
  user_id?: number;
  note?: string | null;
  group_name?: string | null;
  project?: {
    id: number;
    name: string;
    slug?: string;
    status?: string;
    alter_project_no?: string | null;
    alter_no?: string | null;
  } | null;
  user?: User | null;
  completed_at?: string | null;
  cancelled_at?: string | null;
  deadline_at?: string | null;
  start_at?: string | null;
  can_comment?: boolean;
  can_transition?: boolean;
  can_manage?: boolean;
  comments_count?: number;
  is_management?: boolean;
  cancel_note?: string | null;
  reopen_note?: string | null;
}

export interface ApiPortalFileRaw {
  id: number;
  name?: string | null;
  title?: string | null;
  type?: string | null;
  category?: string | null;
  project_id?: number | null;
  project_name?: string | null;
  user_id?: number | null;
  can_manage?: boolean;
  can_upload_version?: boolean;
  file_url?: string | null;
  download_url?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
  versions?: Array<{
    version?: number;
    uploaded_at?: string | null;
    uploaded_by?: string | null;
    note?: string | null;
    url?: string | null;
    size?: number | string | null;
    name?: string | null;
    is_current?: boolean;
    available?: boolean;
    download_url?: string | null;
  }>;
  current_version?: number | null;
}

export interface ApiSubmissionRaw {
  id: number;
  form?: { id?: number; code?: string; title?: string } | null;
  form_code?: string;
  form_title?: string;
  form_number?: string | null;
  status?: string;
  is_archived?: boolean;
  submitted_at?: string | null;
  updated_at?: string | null;
  can_approve?: boolean;
  can_archive?: boolean;
  can_cancel?: boolean;
  user?: { id: number; first_name?: string; last_name?: string; email?: string } | null;
  records?: Array<{ id?: number; field_name: string; value?: string | null }>;
  fields?: Record<string, unknown>;
  approvals?: Array<{
    id: number;
    approver_id?: number | null;
    status?: string | null;
    note?: string | null;
    approved_at?: string | null;
  }>;
  my_action?: { status?: string | null; note?: string | null; approved_at?: string | null } | null;
}

export interface ApiFormDetailRaw {
  id: number;
  code: string;
  title: string;
  description?: string | null;
  requires_approval: boolean;
  can_submit: boolean;
  can_approve: boolean;
  static_fields?: FormField[];
  fields?: FormField[];
  dynamic_fields?: FormField[];
}

export interface ApiWorkPlanItemRaw {
  id: number;
  project_id: number;
  phase?: string | null;
  task?: string | null;
  status?: string | null;
  due_date?: string | null;
  start_date?: string | null;
  item_no?: string | number | null;
  weight_percent?: number | string | null;
  amount?: number | string | null;
  delivery_days?: number | string | null;
  submitted_on?: string | null;
  submitted_actual_on?: string | null;
  start_actual_on?: string | null;
  approval_days?: number | string | null;
  approved_on?: string | null;
  approved_actual_on?: string | null;
  elapsed_days?: number | string | null;
  row_kind?: string | null;
  program_sort?: number | string | null;
  entries?: ApiWorkPlanEntryRaw[];
}

export interface ApiWorkPlanEntryRaw {
  id: number;
  kind?: string | null;
  body?: string | null;
  happened_on?: string | null;
  approval_days?: number | string | null;
  approved_on?: string | null;
  submitted_on?: string | null;
  previous_approval_days?: number | string | null;
  previous_approved_on?: string | null;
  user_name?: string | null;
  created_at?: string | null;
}

export interface ApiFileMetaRaw {
  url?: string | null;
  name?: string;
  extension?: string | null;
  available?: boolean;
}

export interface ApiCommunicationTagRaw {
  key?: string;
  label?: string;
  color?: string;
}

export interface ApiCommunicationRaw {
  id: number;
  project_id?: number | null;
  direction: "incoming" | "outgoing";
  title?: string;
  subject?: string;
  institution?: string;
  code?: string;
  reference_no?: string | null;
  communicated_at?: string;
  date?: string;
  document_at?: string | null;
  commtype?: string | null;
  summary?: string | null;
  tags?: ApiCommunicationTagRaw[];
  can_tag?: boolean;
  letter_file?: ApiFileMetaRaw | null;
  attachment_files?: ApiFileMetaRaw[];
  file_url?: string | null;
  attachment_urls?: string[];
  attachment_url?: string | null;
  file?: { file_name?: string; path?: string; extension?: string } | null;
  attachments?: Array<{ file_name?: string; path?: string; extension?: string }>;
  project?: {
    id: number;
    name: string;
    slug?: string;
    status?: string;
    alter_project_no?: string | null;
    alter_no?: string | null;
  } | null;
}

function projectBrief(raw?: {
  id: number;
  name: string;
  alter_project_no?: string | null;
  alter_no?: string | null;
} | null) {
  if (!raw?.id) return null;
  return {
    id: raw.id,
    name: raw.name,
    alter_no: raw.alter_project_no || raw.alter_no || null,
  };
}

function pickParsed(parsed: ParsedData | undefined, ...keys: string[]): string | undefined {
  if (!parsed) return undefined;
  for (const key of keys) {
    const value = parsed[key];
    if (value !== undefined && value !== null && value !== "") {
      return String(value);
    }
  }
  return undefined;
}

function toNumber(value: string | number | undefined, fallback = 0): number {
  if (value === undefined || value === null || value === "") return fallback;
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function mapApiUser(raw: User): User {
  return {
    ...raw,
    onboarded: Number(raw.onboarded) ? 1 : 0,
    is_active: Number(raw.is_active ?? 1),
  };
}

export function mapApiProject(raw: ApiProjectRaw): Project {
  const parsed = raw.parsed_data;

  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description,
    status: raw.status,
    short_name: raw.short_name,
    type: raw.type,
    start_date: raw.start_date || pickParsed(parsed, "start_date"),
    end_date: raw.end_date || pickParsed(parsed, "end_date"),
    country: raw.country || pickParsed(parsed, "country"),
    alter_no: raw.alter_project_no || pickParsed(parsed, "alter_project_no", "alter_no"),
    client: raw.employer || pickParsed(parsed, "employer", "client"),
    location: pickParsed(parsed, "location") || raw.location || undefined,
    physical_progress: toNumber(
      raw.physical_progress != null && raw.physical_progress !== ""
        ? raw.physical_progress
        : pickParsed(parsed, "physical_progress")
    ),
    physical_progress_in_progress: toNumber(
      raw.physical_progress_in_progress != null && raw.physical_progress_in_progress !== ""
        ? raw.physical_progress_in_progress
        : 0
    ),
    financial_progress: toNumber(
      raw.financial_progress != null && raw.financial_progress !== ""
        ? raw.financial_progress
        : pickParsed(parsed, "financial_progress")
    ),
    can_view_progress: Boolean(raw.can_view_progress),
    cover_image: null,
    members: (raw.members || []).map((member) => ({
      ...member,
      user: member.user ? mapApiUser(member.user) : member.user,
    })),
    sites: (raw.sites || []).map((site) => ({
      ...site,
      members: (site.members || []).map((member) => ({
        ...member,
        user: member.user ? mapApiUser(member.user) : member.user,
      })),
    })),
    subcontractors: raw.subcontractors || [],
    comments: raw.comments || [],
    worklogs: raw.worklogs || [],
    history: raw.history || [],
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
}

export function mapApiCommunication(raw: ApiCommunicationRaw): Communication {
  const letterFile = mapApiFileMeta(raw.letter_file, raw.file, raw.file_url);
  const attachmentFiles = mapApiAttachmentFiles(raw);
  const tags = (raw.tags || [])
    .map((tag) => ({
      key: String(tag.key || "").trim(),
      label: String(tag.label || tag.key || "").trim(),
      color: String(tag.color || "#64748B").trim() || "#64748B",
    }))
    .filter((tag) => tag.key);

  return {
    id: raw.id,
    project_id: raw.project_id,
    direction: raw.direction,
    subject: raw.title || raw.subject || "",
    institution: raw.institution || "",
    reference_no: raw.code || raw.reference_no || null,
    date: raw.communicated_at || raw.date || "",
    document_at: raw.document_at || null,
    commtype: raw.commtype || null,
    summary: normalizeCommunicationSummary(raw.summary),
    tags,
    can_tag: Boolean(raw.can_tag),
    letter_file: letterFile,
    attachment_files: attachmentFiles,
    file_url: null,
    attachment_url: null,
    attachment_urls: [],
    project: projectBrief(raw.project),
  };
}

function mapApiFileMeta(
  explicit: ApiFileMetaRaw | null | undefined,
  nested: ApiCommunicationRaw["file"],
  fallbackUrl?: string | null,
): CommunicationFileInfo | null {
  if (explicit && (explicit.name || explicit.available || explicit.url)) {
    return normalizeFileMeta(explicit);
  }

  if (nested && (nested.file_name || nested.extension || nested.path || fallbackUrl)) {
    return normalizeFileMeta({
      name: nested.file_name || "dosya",
      extension: nested.extension || null,
      available: true,
    });
  }

  if (fallbackUrl) {
    return normalizeFileMeta({
      name: parseFilenameFromUrl(fallbackUrl),
      available: true,
    });
  }

  return null;
}

function mapApiAttachmentFiles(raw: ApiCommunicationRaw): CommunicationFileInfo[] {
  if (raw.attachment_files?.length) {
    return raw.attachment_files
      .map((file) => normalizeFileMeta(file))
      .filter((file) => Boolean(file.name));
  }

  if (raw.attachments?.length) {
    return raw.attachments.map((attachment) =>
      normalizeFileMeta({
        name: attachment.file_name || "ek",
        extension: attachment.extension || null,
        available: true,
      }),
    );
  }

  return [];
}

function normalizeFileMeta(file: ApiFileMetaRaw): CommunicationFileInfo {
  const name = file.name || (file.url ? parseFilenameFromUrl(file.url) : "dosya");
  const extension =
    file.extension?.toUpperCase() || getExtensionFromName(name) || null;

  return {
    name,
    extension,
    available: file.available !== false,
  };
}

function parseFilenameFromUrl(url?: string | null): string {
  if (!url) return "dosya";
  const segment = url.split("/").pop()?.split("?")[0] || "dosya";
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function getExtensionFromName(name?: string | null): string {
  if (!name) return "";
  const match = name.match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toUpperCase() : "";
}

function normalizeCommunicationSummary(summary: string | null | undefined): string | null {
  if (!summary?.trim()) return null;
  const value = summary.trim();
  if (/\.(pdf|docx?|xlsx?|jpg|jpeg|png|kml)$/i.test(value) && /[\\/]/.test(value)) {
    return null;
  }
  return value;
}

export function mapApiTasksFromProject(raw: ApiProjectRaw): Task[] {
  const tasks: Task[] = [];
  const seen = new Set<number>();

  for (const tasklist of raw.tasklists || []) {
    const groupName = tasklist.name || "__default_list__";
    for (const task of tasklist.tasks || []) {
      const mapped = mapApiTask(task, raw.id, groupName);
      if (!seen.has(mapped.id)) {
        seen.add(mapped.id);
        tasks.push(mapped);
      }
    }
  }

  for (const task of raw.tasks || []) {
    const mapped = mapApiTask(task, raw.id, "");
    if (!seen.has(mapped.id)) {
      seen.add(mapped.id);
      tasks.push(mapped);
    }
  }

  return tasks;
}

export function mapApiTasklistsFromProject(raw: ApiProjectRaw): Tasklist[] {
  const lists = (raw.tasklists || []).map((tasklist) => {
    const name = tasklist.name || "__default_list__";
    return {
      id: Number(tasklist.id || 0),
      project_id: raw.id,
      name,
      tasks: (tasklist.tasks || []).map((task) => mapApiTask(task, raw.id, name)),
    };
  });

  const listedIds = new Set(lists.flatMap((list) => list.tasks.map((task) => task.id)));
  const orphans = (raw.tasks || [])
    .map((task) => mapApiTask(task, raw.id, ""))
    .filter((task) => !listedIds.has(task.id));

  if (orphans.length) {
    lists.push({
      id: 0,
      project_id: raw.id,
      name: "__other__",
      tasks: orphans,
    });
  }

  return lists;
}

export function mapApiTaskComment(raw: Record<string, unknown>): TaskComment {
  const user = raw.user as TaskComment["user"] | undefined;
  return {
    id: Number(raw.id),
    task_id: Number(raw.task_id),
    user_id: Number(raw.user_id || 0),
    content: String(raw.body || raw.content || ""),
    created_at: String(raw.created_at || ""),
    user,
  };
}

export function mapApiTask(raw: ApiTaskRaw, fallbackProjectId = 0, fallbackGroup = ""): Task {
  const title = raw.title || raw.name || "__task__";
  let status: Task["status"] = "open";
  if (raw.cancelled_at || raw.status === "cancelled" || raw.status === "canceled") {
    status = "cancelled";
  } else if (raw.completed_at || raw.status === "completed" || raw.status === "complete" || raw.status === "done") {
    status = "completed";
  } else {
    status = "open";
  }

  const projectId = raw.project_id ?? raw.project?.id ?? fallbackProjectId ?? null;

  return {
    id: raw.id,
    project_id: projectId || null,
    tasklist_id: raw.tasklist_id != null ? Number(raw.tasklist_id) : null,
    group_name:
      raw.group_name ||
      fallbackGroup ||
      (raw.tasklist_id ? "__default_list__" : "__mgmt_group__"),
    title,
    status,
    assignee_ids: raw.user_id ? [raw.user_id] : [],
    note: raw.note,
    is_management: raw.is_management ?? (!raw.tasklist_id && !projectId),
    comments_count: Number(raw.comments_count || 0),
    cancel_note: raw.cancel_note || null,
    reopen_note: raw.reopen_note || null,
    deadline_at: raw.deadline_at,
    start_at: raw.start_at,
    can_comment: raw.can_comment,
    can_transition: raw.can_transition,
    can_manage: raw.can_manage,
    user: raw.user || null,
    project: projectBrief(raw.project) || (projectId ? { id: projectId, name: "", alter_no: null } : undefined),
  };
}

export function mapApiFormDetail(raw: ApiFormDetailRaw): FormDetail {
  const dynamic = raw.dynamic_fields || raw.fields || [];
  return {
    id: raw.id,
    code: raw.code,
    title: raw.title,
    description: raw.description,
    requires_approval: Boolean(raw.requires_approval),
    can_submit: Boolean(raw.can_submit),
    can_approve: Boolean(raw.can_approve),
    static_fields: raw.static_fields || [],
    dynamic_fields: dynamic,
    fields: dynamic,
  };
}

export function mapApiSubmission(raw: ApiSubmissionRaw): FormSubmission {
  const status = (raw.status || "pending") as FormSubmission["status"];
  return {
    id: raw.id,
    form_code: raw.form?.code || raw.form_code || "",
    form_title: raw.form?.title || raw.form_title || "",
    form_number: raw.form_number ?? null,
    status: ["pending", "approved", "rejected", "cancelled"].includes(status)
      ? status
      : "pending",
    submitted_at: raw.submitted_at || "",
    updated_at: raw.updated_at || raw.submitted_at || "",
    is_archived: Boolean(raw.is_archived),
    can_approve: raw.can_approve,
    can_archive: raw.can_archive,
    can_cancel: raw.can_cancel,
    user: raw.user,
    records: raw.records,
    fields: raw.fields,
    approvals: raw.approvals || [],
    my_action: raw.my_action || null,
  };
}

export function mapApiPortalFile(raw: ApiPortalFileRaw): PortalFile {
  const name = raw.name || raw.title || "Dosya";
  const type = (raw.type || raw.category || "file").toLowerCase();
  const versions = (raw.versions || [])
    .map((v, index) => ({
      version: v.version ?? index + 1,
      uploaded_at: v.uploaded_at || raw.updated_at || raw.created_at || "",
      uploaded_by: v.uploaded_by || "—",
      note: (v.note || "").trim(),
      size: formatFileSize(v.size),
      is_current: Boolean(v.is_current),
      available: v.available !== false,
    }))
    .sort((a, b) => b.version - a.version);

  if (!versions.length) {
    versions.push({
      version: raw.current_version || 1,
      uploaded_at: raw.updated_at || raw.created_at || "",
      uploaded_by: "—",
      note: "",
      size: "—",
      is_current: true,
      available: true,
    });
  }

  return {
    id: raw.id,
    name,
    type,
    project_id: raw.project_id ? Number(raw.project_id) : null,
    project_name: raw.project_id ? raw.project_name : null,
    user_id: raw.user_id != null ? Number(raw.user_id) : null,
    can_manage: Boolean(raw.can_manage),
    can_upload_version: Boolean(raw.can_upload_version ?? raw.can_manage),
    versions,
    updated_at: raw.updated_at || raw.created_at || "",
    file_url: null,
    download_url: null,
    current_version: raw.current_version ?? versions[0]?.version ?? null,
  };
}

export function mapApiWorkPlanItem(raw: ApiWorkPlanItemRaw): WorkPlanItem {
  const statusRaw = (raw.status || "pending").toLowerCase();
  let status: WorkPlanItem["status"] = "pending";
  if (statusRaw === "completed" || statusRaw === "complete" || statusRaw === "done") {
    status = "completed";
  } else if (statusRaw === "in_progress" || statusRaw === "ongoing") {
    status = "in_progress";
  } else if (statusRaw === "cancelled" || statusRaw === "canceled") {
    status = "cancelled";
  }

  const numberOrNull = (value: number | string | null | undefined) => {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  };

  return {
    id: raw.id,
    project_id: raw.project_id,
    phase: raw.phase || "Genel",
    task: raw.task || "",
    status,
    due_date: raw.due_date || null,
    start_date: raw.start_date || null,
    item_no: raw.item_no === null || raw.item_no === undefined || raw.item_no === "" ? null : String(raw.item_no),
    weight_percent: numberOrNull(raw.weight_percent),
    amount: numberOrNull(raw.amount),
    delivery_days: numberOrNull(raw.delivery_days),
    submitted_on: raw.submitted_on || null,
    submitted_actual_on: raw.submitted_actual_on || null,
    start_actual_on: raw.start_actual_on || null,
    approval_days: numberOrNull(raw.approval_days),
    approved_on: raw.approved_on || null,
    approved_actual_on: raw.approved_actual_on || null,
    elapsed_days: numberOrNull(raw.elapsed_days),
    row_kind: raw.row_kind || null,
    program_sort: numberOrNull(raw.program_sort),
    entries: (raw.entries || []).map((entry) => ({
      id: entry.id,
      kind: entry.kind || "note",
      body: entry.body || null,
      happened_on: entry.happened_on || null,
      approval_days: numberOrNull(entry.approval_days),
      approved_on: entry.approved_on || null,
      submitted_on: entry.submitted_on || null,
      previous_approval_days: numberOrNull(entry.previous_approval_days),
      previous_approved_on: entry.previous_approved_on || null,
      user_name: entry.user_name || null,
      created_at: entry.created_at || null,
    })),
  };
}

function formatFileSize(size: number | string | null | undefined): string {
  if (size === null || size === undefined || size === "") return "—";
  if (typeof size === "string") return size;
  if (!Number.isFinite(size)) return "—";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
