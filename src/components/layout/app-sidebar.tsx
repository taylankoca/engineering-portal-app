"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  CalendarDays,
  Car,
  CheckSquare,
  Clock,
  FileCheck,
  FileText,
  Folder,
  FolderKanban,
  HardHat,
  Home,
  Mail,
  MessageSquare,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Package,
  ScrollText,
  Settings,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AlterLogo } from "@/components/shared/alter-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { portalApi } from "@/lib/portal-client";
import { useI18n } from "@/i18n/context";
import { useUnreadNotifications } from "@/components/layout/unread-notifications-context";

const navGroups = [
  {
    labelKey: "groupWork",
    items: [
      { href: "/dashboard", icon: Home, key: "dashboard" },
      { href: "/notifications", icon: Bell, key: "notifications" },
      { href: "/calendar", icon: CalendarDays, key: "calendar" },
      { href: "/projects", icon: FolderKanban, key: "projects" },
      { href: "/tasks", icon: CheckSquare, key: "tasks" },
      { href: "/work-logs", icon: Clock, key: "workLogs" },
    ],
  },
  {
    labelKey: "groupPeople",
    items: [
      { href: "/people", icon: Users, key: "people" },
      { href: "/org-chart", icon: Network, key: "orgChart" },
    ],
  },
  {
    labelKey: "groupRecords",
    items: [
      { href: "/forms", icon: FileText, key: "forms" },
      { href: "/submissions", icon: FileCheck, key: "submissions" },
      { href: "/correspondence", icon: Mail, key: "correspondence" },
      { href: "/files", icon: Folder, key: "files" },
      { href: "/vehicles", icon: Car, key: "vehicles" },
      { href: "/subcontractors", icon: HardHat, key: "subcontractors" },
      { href: "/inventory", icon: Package, key: "inventory" },
    ],
  },
];

interface AppSidebarProps {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onCollapse: () => void;
  onExpand: () => void;
  canViewVehicles: boolean;
  canViewRequestLogs: boolean;
}

export function AppSidebar({
  open,
  collapsed,
  onClose,
  onCollapse,
  onExpand,
  canViewVehicles,
  canViewRequestLogs,
}: AppSidebarProps) {
  const pathname = usePathname();
  const { t } = useI18n();
  const { unreadCount } = useUnreadNotifications();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [sending, setSending] = useState(false);

  const sendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    setSending(true);
    try {
      const result = await portalApi.sendFeedback(feedback.trim());
      toast.success(result.message || t("shell", "feedbackThanks"));
      setFeedback("");
      setFeedbackOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("shell", "sendFailed"));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-white transition-all duration-200 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full",
          collapsed ? "md:w-16 md:translate-x-0" : "md:translate-x-0"
        )}
      >
        <div className={cn("flex items-center justify-between border-b px-4 py-4", collapsed && "md:justify-center md:px-2")}>
          <AlterLogo href="/dashboard" width={96} height={26} className={cn(collapsed && "md:h-7 md:w-7")} />
          <button
            type="button"
            className={cn(
              "rounded-md p-1 text-muted-foreground hover:bg-muted",
              collapsed ? "hidden" : "hidden md:inline-flex"
            )}
            onClick={onCollapse}
            aria-label={t("shell", "closeMenu")}
          >
            <PanelLeftClose className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted md:hidden"
            onClick={onClose}
            aria-label={t("shell", "closeMenu")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => {
            const items = group.items.filter((item) => item.key !== "vehicles" || canViewVehicles);
            if (!items.length) return null;
            return (
              <div key={group.labelKey} className="space-y-1">
                <p className={cn("px-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground", collapsed && "md:sr-only")}>
                  {t("nav", group.labelKey)}
                </p>
                {items.map(({ href, icon: Icon, key }) => {
                  const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
                  const showUnread = key === "notifications" && unreadCount > 0;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={onClose}
                      title={t("nav", key)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        collapsed && "md:justify-center md:px-2",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <span className="relative shrink-0">
                        <Icon className="h-4 w-4" />
                        {showUnread && collapsed ? (
                          <Badge className="absolute -right-2 -top-2 hidden h-4 min-w-4 px-1 text-[9px] md:flex">
                            {unreadCount}
                          </Badge>
                        ) : null}
                      </span>
                      <span className={cn("min-w-0 flex-1 truncate", collapsed && "md:sr-only")}>
                        {t("nav", key)}
                      </span>
                      {showUnread ? (
                        <Badge
                          className={cn(
                            "ml-auto h-5 min-w-5 shrink-0 px-1 text-[10px]",
                            collapsed && "md:hidden",
                          )}
                        >
                          {unreadCount}
                        </Badge>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
        <div className="space-y-2 border-t p-3">
          <Link
            href="/settings"
            onClick={onClose}
            title={t("nav", "settings")}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
              collapsed && "md:justify-center md:px-2",
              (pathname === "/settings" || pathname.startsWith("/settings/")) && "bg-primary/10 text-primary"
            )}
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && "md:sr-only")}>{t("nav", "settings")}</span>
          </Link>
          {canViewRequestLogs ? (
            <Link
              href="/request-logs"
              onClick={onClose}
              title={t("nav", "requestLogs")}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                collapsed && "md:justify-center md:px-2",
                (pathname === "/request-logs" || pathname.startsWith("/request-logs/")) && "bg-primary/10 text-primary"
              )}
            >
              <ScrollText className="h-4 w-4 shrink-0" />
              <span className={cn(collapsed && "md:sr-only")}>{t("nav", "requestLogs")}</span>
            </Link>
          ) : null}
          <button
            type="button"
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
              collapsed && "md:justify-center md:px-2"
            )}
            onClick={() => setFeedbackOpen(true)}
            title={t("shell", "feedback")}
          >
            <MessageSquare className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && "md:sr-only")}>{t("shell", "feedback")}</span>
          </button>
          <button
            type="button"
            className={cn(
              "hidden w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground md:flex",
              collapsed ? "md:justify-center md:px-2" : ""
            )}
            onClick={collapsed ? onExpand : onCollapse}
            aria-label={collapsed ? t("shell", "menu") : t("shell", "closeMenu")}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            <span className={cn(collapsed && "md:sr-only")}>{t("shell", "closeMenu")}</span>
          </button>
        </div>
      </aside>

      <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("shell", "feedbackTitle")}</DialogTitle>
            <DialogDescription>{t("shell", "feedbackBody")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={sendFeedback} className="space-y-4">
            <Textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              required
              placeholder={t("shell", "feedbackPlaceholder")}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFeedbackOpen(false)}>
                {t("shell", "dismiss")}
              </Button>
              <Button type="submit" disabled={sending}>
                {sending ? t("shell", "sending") : t("shell", "send")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
