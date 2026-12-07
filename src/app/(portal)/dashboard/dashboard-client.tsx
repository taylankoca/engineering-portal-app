"use client";

import Link from "next/link";
import {
  CheckSquare,
  FileText,
  FolderKanban,
  Mail,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { TaskScheduleFields } from "@/components/tasks/task-schedule-fields";
import { cn, composeTaskMoment, formatDate, formatTaskWhen } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import { portalApi } from "@/lib/portal-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DashboardActivity, DashboardCharts, DashboardWidgets, User } from "@/types";

const quickLinks = [
  { href: "/projects", icon: FolderKanban, key: "projects", color: "text-primary" },
  { href: "/people", icon: Users, key: "people", color: "text-blue-600" },
  { href: "/tasks", icon: CheckSquare, key: "tasks", color: "text-orange-500" },
  { href: "/correspondence", icon: Mail, key: "correspondence", color: "text-green-600" },
  { href: "/forms", icon: FileText, key: "forms", color: "text-purple-600" },
] as const;

interface DashboardClientProps {
  stats: {
    activeProjects: number;
    pendingTasks: number;
    newCommunications: number;
  };
  activity: DashboardActivity[];
  charts: DashboardCharts;
  widgets: DashboardWidgets;
  users: User[];
}

export function DashboardClient({ stats, activity, charts, widgets, users }: DashboardClientProps) {
  const { t } = useI18n();
  const router = useRouter();
  const [taskName, setTaskName] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [savingTask, setSavingTask] = useState(false);

  const createManagementTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim() || !assigneeId || !endDate) return;
    setSavingTask(true);
    try {
      await portalApi.createManagementTask({
        name: taskName.trim(),
        user_id: Number(assigneeId),
        start_at: composeTaskMoment(startDate, startTime),
        deadline_at: composeTaskMoment(endDate, endTime),
      });
      toast.success(t("dashboard", "mgmtTaskCreated"));
      setTaskName("");
      setAssigneeId("");
      setStartDate("");
      setStartTime("");
      setEndDate("");
      setEndTime("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("dashboard", "mgmtTaskFailed"));
    } finally {
      setSavingTask(false);
    }
  };

  const safeActivity = activity ?? [];
  const chartData = charts?.monthly ?? [];

  return (
    <div className="space-y-8">
      <PageHeader title={t("dashboard", "title")} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <StatCard
          title={t("dashboard", "activeProjects")}
          value={stats.activeProjects}
          href="/projects"
        />
        <StatCard
          title={t("dashboard", "pendingTasks")}
          value={stats.pendingTasks}
          colorClass="text-orange-500"
          href="/tasks"
        />
        <StatCard
          title={t("dashboard", "newCorrespondence")}
          value={stats.newCommunications}
          colorClass="text-green-600"
          href="/correspondence"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard", "today")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>{t("dashboard", "todayTravel", { count: widgets.today.travel_count })}</p>
            <p>{t("dashboard", "todayMeeting", { count: widgets.today.meeting_count })}</p>
            <p>{t("dashboard", "todayBirthday", { count: widgets.today.birthdays.length })}</p>
            {widgets.today.birthdays.map((person) => (
              <p key={person.id} className="text-muted-foreground">
                {person.first_name} {person.last_name}
              </p>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard", "workProgram")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>{t("dashboard", "overdueTasks", { count: widgets.work_program.overdue_count })}</p>
            <p>{t("dashboard", "activeTasklists", { count: widgets.work_program.active_tasklists })}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard", "upcomingTasks")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {widgets.upcoming_tasks.length === 0 && (
              <p className="text-muted-foreground">{t("dashboard", "noUpcomingTasks")}</p>
            )}
            {widgets.upcoming_tasks.map((task) => (
              <p key={task.id}>
                {task.title}
                {task.deadline_at ? ` – ${formatDate(task.deadline_at)}` : ""}
              </p>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Onay Bekleyen Formlar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {widgets.pending_approvals.length === 0 && (
              <p className="text-muted-foreground">Onay bekleyen form yok.</p>
            )}
            {widgets.pending_approvals.map((item) => (
              <Link key={item.id} href={`/submissions/${item.id}`} className="block hover:text-primary">
                {item.form_title} – {item.user_name}
              </Link>
            ))}
          </CardContent>
        </Card>
        {widgets.is_management && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("dashboard", "addManagementTask")}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={createManagementTask} className="space-y-3">
                <div className="space-y-1">
                  <Label>{t("fields", "task")}</Label>
                  <Input value={taskName} onChange={(e) => setTaskName(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label>{t("fields", "assignee")}</Label>
                  <Select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} required>
                    <option value="">{t("common", "select")}</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.first_name} {u.last_name}
                      </option>
                    ))}
                  </Select>
                </div>
                <TaskScheduleFields
                  startDate={startDate}
                  startTime={startTime}
                  endDate={endDate}
                  endTime={endTime}
                  onStartDate={(value) => {
                    setStartDate(value);
                    if (!value) setStartTime("");
                  }}
                  onStartTime={setStartTime}
                  onEndDate={setEndDate}
                  onEndTime={setEndTime}
                />
                <Button type="submit" disabled={savingTask}>
                  {savingTask ? "Kaydediliyor..." : "Ata"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>

      {widgets.is_management && widgets.management_tasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard", "managementTasks")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {widgets.management_tasks.slice(0, 12).map((task) => (
              <p key={task.id}>
                {task.title}
                {task.user ? ` → ${task.user.first_name} ${task.user.last_name}` : ""}
                {` · ${t("dashboard", "startLabel")}: ${formatTaskWhen(task.start_at) || "—"} · ${t("dashboard", "endPrefix")}: ${formatTaskWhen(task.deadline_at) || "—"}`}
              </p>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard", "activityFeed")}</CardTitle>
          </CardHeader>
          <CardContent>
            {safeActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("dashboard", "noActivity")}</p>
            ) : (
              <ul className="space-y-3">
                {safeActivity.map((item) => (
                  <li key={item.id} className="flex items-start gap-3 border-b pb-3 last:border-0">
                    <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <div className="flex-1">
                      {item.link ? (
                        <Link href={item.link} className="font-medium hover:text-primary">
                          {item.title}
                        </Link>
                      ) : (
                        <p className="font-medium">{item.title}</p>
                      )}
                      {item.description && (
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      )}
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(item.created_at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard", "monthlyTrend")}</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("dashboard", "noChartData")}</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="communications"
                    name={t("nav", "correspondence")}
                    stroke="#16a34a"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="tasks"
                    name={t("nav", "tasks")}
                    stroke="#f97316"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard", "monthlyBar")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="communications" name={t("nav", "correspondence")} fill="#16a34a" />
                <Bar dataKey="tasks" name={t("nav", "tasks")} fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="mb-4 text-lg font-semibold">{t("dashboard", "quickAccess")}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {quickLinks.map(({ href, icon: Icon, key, color }) => (
            <Link key={href} href={href}>
              <Card className="group h-full transition-all hover:border-primary/30 hover:shadow-md">
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <div className="rounded-full bg-muted p-3 transition-colors group-hover:bg-primary/10">
                    <Icon className={cn("h-6 w-6", color)} />
                  </div>
                  <span className="text-sm font-medium">{t("nav", key)}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
