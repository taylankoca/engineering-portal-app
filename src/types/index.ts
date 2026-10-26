export interface User {
  id: number;
  email: string;
  email_personal?: string | null;
  first_name: string;
  last_name: string;
  phone?: string | null;
  extension?: string | null;
  title?: string | null;
  location?: string | null;
  relation?: string | null;
  tckn?: string | null;
  onboarded: number;
  is_active: number;
  birthday?: string | null;
  employment_at?: string | null;
  blood_type?: string | null;
  home_address?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  photo_url?: string | null;
  cv_url?: string | null;
  diploma_document_url?: string | null;
  chamber_registration_document_url?: string | null;
  notarized_signature_statement_url?: string | null;
  work_experience_proof_documents_url?: string | null;
  inventories?: InventoryItem[];
  can_view_details?: boolean;
  can_view_inventory?: boolean;
  onboarding_step?: number;
  missing_fields?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface ProjectMember {
  id: number;
  project_id: number;
  user_id: number;
  role: "admin" | "member";
  user?: User | null;
}

export interface ProjectSiteMember {
  id: number;
  project_site_id: number;
  user_id: number;
  role: "manager" | "member";
  user?: User | null;
  created_at?: string | null;
}

export interface ProjectSite {
  id: number;
  project_id: number;
  name: string;
  slug: string;
  address?: string | null;
  location?: string | null;
  members?: ProjectSiteMember[];
  created_at?: string | null;
  updated_at?: string | null;
}

export interface Project {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  status: "active" | "completed" | "cancelled" | "on_hold" | string;
  alter_no?: string;
  client?: string;
  location?: string;
  physical_progress?: number;
  physical_progress_in_progress?: number;
  financial_progress?: number;
  can_view_progress?: boolean;
  cover_image?: string | null;
  members: ProjectMember[];
  sites?: ProjectSite[];
  subcontractors?: Subcontractor[];
  comments?: ProjectComment[];
  worklogs?: ProjectWorklog[];
  history?: ProjectHistoryNote[];
  short_name?: string | null;
  type?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  country?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectCommentMention {
  id: number;
  comment_id: number;
  user_id?: number | null;
  user?: User | null;
}

export interface ProjectComment {
  id: number;
  project_id?: number | null;
  user_id?: number | null;
  comment?: string | null;
  user?: User | null;
  mentions?: ProjectCommentMention[];
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ProjectWorklog {
  id: number;
  project_id?: number | null;
  user_id?: number | null;
  type?: "day" | "halfday" | "hours" | string | null;
  hours?: number | null;
  description?: string | null;
  worked_at?: string | null;
  user?: User | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ProjectHistoryNote {
  id: number;
  project_id?: number | null;
  user_id?: number | null;
  note?: string | null;
  user?: User | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ProjectWritePayload {
  name: string;
  slug?: string;
  short_name?: string;
  description?: string | null;
  status?: string;
  type?: string;
  alter_project_no?: string;
  alter_no?: string;
  employer?: string;
  client?: string;
  start_date?: string;
  end_date?: string;
  location?: string;
  country?: string;
  data?: Record<string, unknown>;
}

export interface Unit {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  parent_id?: number | null;
  users: User[];
}

export interface CommunicationFileInfo {
  url?: string | null;
  name: string;
  extension?: string | null;
  available?: boolean;
}

export interface CommunicationTag {
  key: string;
  label: string;
  color: string;
}

export interface Communication {
  id: number;
  project_id?: number | null;
  direction: "incoming" | "outgoing";
  subject: string;
  institution: string;
  reference_no?: string | null;
  date: string;
  document_at?: string | null;
  commtype?: string | null;
  summary?: string | null;
  tags?: CommunicationTag[];
  can_tag?: boolean;
  letter_file?: CommunicationFileInfo | null;
  attachment_files?: CommunicationFileInfo[];
  attachment_url?: string | null;
  file_url?: string | null;
  attachment_urls?: string[];
  project?: { id: number; name: string; alter_no?: string | null } | null;
}

export interface CommunicationWritePayload {
  project_id: number;
  title?: string;
  subject?: string;
  institution?: string;
  direction?: "incoming" | "outgoing" | string;
  code?: string;
  reference_no?: string;
  commtype?: string;
  communicated_at?: string;
  date?: string;
  document_at?: string;
  summary?: string;
  is_private?: boolean;
  status?: string | Record<string, unknown>;
  raw?: string;
}

export interface Task {
  id: number;
  project_id: number | null;
  tasklist_id?: number | null;
  group_name: string;
  title: string;
  status: "open" | "completed" | "cancelled";
  assignee_ids: number[];
  note?: string | null;
  is_management?: boolean;
  comments_count?: number;
  cancel_note?: string | null;
  reopen_note?: string | null;
  deadline_at?: string | null;
  start_at?: string | null;
  can_comment?: boolean;
  can_transition?: boolean;
  can_manage?: boolean;
  user?: User | null;
  project?: { id: number; name: string; alter_no?: string | null };
}

export interface Tasklist {
  id: number;
  project_id: number | null;
  name: string;
  description?: string | null;
  status?: string;
  tasks: Task[];
}

export interface TaskWritePayload {
  tasklist_id?: number;
  project_id?: number;
  user_id?: number | null;
  name?: string;
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  deadline_at?: string;
  due_date?: string;
  start_at?: string;
  group_name?: string;
}

export interface FileVersion {
  version: number;
  uploaded_at: string;
  uploaded_by: string;
  url?: string | null;
  size: string;
  note: string;
  is_current?: boolean;
  available?: boolean;
}

export interface PortalFile {
  id: number;
  name: string;
  type: string;
  project_id?: number | null;
  project_name?: string | null;
  user_id?: number | null;
  can_manage?: boolean;
  can_upload_version?: boolean;
  versions: FileVersion[];
  updated_at: string;
  file_url?: string | null;
  download_url?: string | null;
  current_version?: number | null;
}

export type FormField = {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  read_only?: boolean;
  default?: string | null;
  options?: string[];
  option_labels?: string[];
};

export interface FormSummary {
  id: number;
  code: string;
  title: string;
  description?: string | null;
  requires_approval: boolean;
  can_submit: boolean;
  can_approve: boolean;
}

export interface FormDetail extends FormSummary {
  static_fields: FormField[];
  dynamic_fields: FormField[];
  fields?: FormField[];
}

export interface FormApproval {
  id: number;
  approver_id?: number | null;
  status?: string | null;
  note?: string | null;
  approved_at?: string | null;
}

export interface FormSubmission {
  id: number;
  form_code: string;
  form_title: string;
  form_number?: string | null;
  status: "pending" | "approved" | "rejected" | "cancelled";
  submitted_at: string;
  updated_at: string;
  is_archived?: boolean;
  can_approve?: boolean;
  can_archive?: boolean;
  can_cancel?: boolean;
  user?: { id: number; first_name?: string; last_name?: string; email?: string } | null;
  records?: Array<{ id?: number; field_name: string; value?: string | null }>;
  fields?: Record<string, unknown>;
  approvals?: FormApproval[];
  my_action?: { status?: string | null; note?: string | null; approved_at?: string | null } | null;
}

export interface SubmissionBuckets {
  mine: FormSubmission[];
  pending_approvals: FormSubmission[];
  my_actions: FormSubmission[];
}

export interface WorkPlanEntry {
  id: number;
  kind: "note" | "return" | "resubmit" | "approve" | string;
  body?: string | null;
  happened_on?: string | null;
  approval_days?: number | null;
  approved_on?: string | null;
  submitted_on?: string | null;
  previous_approval_days?: number | null;
  previous_approved_on?: string | null;
  user_name?: string | null;
  created_at?: string | null;
}

export interface WorkPlanItem {
  id: number;
  project_id: number;
  phase: string;
  task: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  due_date?: string | null;
  start_date?: string | null;
  start_actual_on?: string | null;
  item_no?: string | null;
  weight_percent?: number | null;
  amount?: number | null;
  delivery_days?: number | null;
  submitted_on?: string | null;
  submitted_actual_on?: string | null;
  approval_days?: number | null;
  approved_on?: string | null;
  approved_actual_on?: string | null;
  elapsed_days?: number | null;
  row_kind?: string | null;
  program_sort?: number | null;
  entries?: WorkPlanEntry[];
}

export interface WorkPlanWritePayload {
  id?: number;
  phase?: string;
  group_name?: string;
  task?: string;
  name?: string;
  title?: string;
  status?: string;
  due_date?: string;
  deadline_at?: string;
  user_id?: number;
}

export interface SubcontractorContract {
  id: number;
  project_id?: number;
  subcontractor_id?: number;
  note?: string | null;
  file_name?: string | null;
  file_url?: string | null;
  download_url?: string | null;
  created_at?: string | null;
  user?: { id?: number; first_name?: string | null; last_name?: string | null } | null;
}

export interface Subcontractor {
  id: number;
  name?: string | null;
  company?: string | null;
  expertise?: string | null;
  phone?: string | null;
  email?: string | null;
  tax_no?: string | null;
  address?: string | null;
  project_count?: number;
  assignment_id?: number;
  assigned_at?: string | null;
  contracts?: SubcontractorContract[];
  projects?: Array<{
    id: number;
    name?: string | null;
    short_name?: string | null;
    assignment_id?: number;
    assigned_at?: string | null;
  }>;
}

export interface InventoryItem {
  id: number;
  user_id?: number | null;
  name?: string | null;
  description?: string | null;
  location?: string | null;
  photo_url?: string | null;
  user?: {
    id?: number;
    first_name?: string | null;
    last_name?: string | null;
    location?: string | null;
  } | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface DashboardStats {
  activeProjects: number;
  pendingTasks: number;
  newCommunications: number;
  projectCount?: number;
}

export interface DashboardWidgets {
  is_management: boolean;
  today: {
    travel_count: number;
    meeting_count: number;
    birthdays: Array<{ id: number; first_name?: string; last_name?: string }>;
  };
  work_program: {
    overdue_tasks: Task[];
    overdue_count: number;
    active_tasklists: number;
  };
  upcoming_tasks: Task[];
  pending_approvals: Array<{
    id: number;
    form_title: string;
    user_name: string;
    submitted_at?: string | null;
  }>;
  management_tasks: Task[];
  assigned_management_tasks: Task[];
}

export interface CalendarLayer {
  id: number;
  title: string;
  slug?: string | null;
  color: string;
}

export interface CalendarEvent {
  id: number;
  layer_id?: number | null;
  title: string;
  start: string | null;
  end: string | null;
  all_day?: boolean;
  description?: string | null;
  link?: string | null;
  color?: string;
}

export interface FleetVehicle {
  id: number;
  title?: string | null;
  plate?: string | null;
  description?: string | null;
  last_dropoff_location?: string | null;
}

export interface VehicleReservation {
  id: number;
  vehicle_id: number | null;
  user_id: number | null;
  start_at: string | null;
  end_at: string | null;
  status: "upcoming" | "ongoing" | "completed" | "cancelled" | string;
  dropoff_location?: string | null;
  cancel_reason?: string | null;
  vehicle?: FleetVehicle | null;
  user?: { id?: number; first_name?: string; last_name?: string; email?: string } | null;
}

export interface GlobalWorklog {
  id: number;
  project_id?: number | null;
  project_name?: string | null;
  user_id?: number | null;
  type?: string | null;
  hours?: number | null;
  description?: string | null;
  worked_at?: string | null;
  user?: { first_name?: string; last_name?: string } | null;
  project?: { id: number; name?: string; alter_no?: string | null } | null;
}

export interface DashboardActivity {
  id: number;
  type: string;
  title: string;
  description?: string | null;
  created_at: string;
  link?: string | null;
}

export interface DashboardMonthlyPoint {
  month: string;
  communications: number;
  tasks: number;
}

export interface DashboardCharts {
  monthly: DashboardMonthlyPoint[];
}

export interface Notification {
  id: number;
  type?: string | null;
  title: string;
  body?: string | null;
  message?: string | null;
  level?: "action" | "info" | null;
  read: boolean;
  created_at: string;
  link?: string | null;
}

export interface TaskComment {
  id: number;
  task_id: number;
  user_id: number;
  content: string;
  created_at: string;
  user?: Pick<User, "id" | "first_name" | "last_name">;
}

export type SearchHitType = "project" | "person" | "communication" | "file" | "task";

export interface SearchHit {
  type: SearchHitType;
  id: number;
  title: string;
  subtitle?: string | null;
  href: string;
}

export interface SearchResults {
  projects?: Project[];
  users?: User[];
  files?: PortalFile[];
  communications?: Communication[];
  tasks?: Task[];
  items?: SearchHit[];
}

export interface HealthStatus {
  status: string;
  version?: string | null;
  database?: string | null;
  queue?: string | null;
  disk?: string | null;
}

export interface AuditEntry {
  id: number;
  action: string;
  entity_type: string;
  entity_id: number;
  user_name?: string | null;
  created_at: string;
}

export interface ApiRequestLogEntry {
  id: number;
  user_id?: number | null;
  user_email?: string | null;
  user_name?: string | null;
  method: string;
  path: string;
  query_string?: string | null;
  status_code?: number | null;
  duration_ms?: number | null;
  ip?: string | null;
  user_agent?: string | null;
  request_body?: string | null;
  created_at?: string | null;
}

export interface ApiRequestLogGroup {
  key: string;
  label: string;
  count: number;
}

export interface ApiRequestLogsResult {
  logs: ApiRequestLogEntry[];
  groups: ApiRequestLogGroup[];
  meta: {
    total: number;
    page: number;
    limit: number;
    group_by?: string;
  };
}

export interface LoginResponse {
  success: boolean;
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface OnboardingStep {
  key: string;
  title: string;
}

export interface OnboardingStatus {
  success: boolean;
  onboarded: boolean;
  onboarding_step: number;
  total_steps: number;
  steps: OnboardingStep[];
  user: User;
  missing_fields?: string[];
}

export interface OnboardingSubmitResponse extends OnboardingStatus {
  message: string;
  inventories_created?: InventoryItem[];
}
