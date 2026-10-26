"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, Info, LogOut, Menu, RotateCcw, Search, Settings, Shield } from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CountryFlag } from "@/components/ui/country-flag";
import { HeaderSearch } from "@/components/search/header-search";
import { portalApi } from "@/lib/portal-client";
import { emptyView, readViewCookie, writeViewCookie, type ViewOmit } from "@/lib/view-as";
import { localeTag } from "@/i18n/translations";
import { cn, formatDateTime } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import { useUnreadNotifications } from "@/components/layout/unread-notifications-context";
import type { Notification, User } from "@/types";

const DEMO_HOSTS = new Set([
  "engineering-portal-demo.livstag.com",
  "engineering-portal-demo-igsxy.ondigitalocean.app",
]);

interface AppHeaderProps {
  user: User;
  onMenuClick: () => void;
}

export function AppHeader({ user, onMenuClick }: AppHeaderProps) {
  const router = useRouter();
  const { t, locale, setLocale, locales } = useI18n();
  const { setUnreadCount } = useUnreadNotifications();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [memberships, setMemberships] = useState<{
    groups: { id: number; name: string }[];
    units: { id: number; name: string; role?: string | null }[];
  } | null>(null);
  const [omitted, setOmitted] = useState<ViewOmit>(emptyView);
  const [membershipError, setMembershipError] = useState(false);
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const [demoPortal, setDemoPortal] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setDemoPortal(DEMO_HOSTS.has(window.location.hostname));
  }, []);

  const loadMemberships = () => {
    setOmitted(readViewCookie());
    setMembershipError(false);
    portalApi
      .getMemberships()
      .then((res) => setMemberships({ groups: res.groups || [], units: res.units || [] }))
      .catch(() => {
        setMemberships(null);
        setMembershipError(true);
      });
  };

  const toggleMembership = (kind: "group" | "unit", id: number, checked: boolean) => {
    setOmitted((current) => {
      const key = kind === "group" ? "groups" : "units";
      const next: ViewOmit = {
        ...current,
        [key]: checked ? current[key].filter((item) => item !== id) : Array.from(new Set([...current[key], id])),
      };
      writeViewCookie(next);
      return next;
    });
    router.refresh();
  };

  useEffect(() => {
    portalApi
      .getNotifications()
      .then((res) => setNotifications((res.notifications || []) as Notification[]))
      .catch(() => {
        // endpoint may not exist yet
      });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      event.preventDefault();
      setSearchOpen(true);
      window.requestAnimationFrame(() => document.getElementById("portal-search")?.focus());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    setUnreadCount(unreadCount);
  }, [unreadCount, setUnreadCount]);

  const bellItems = [...notifications]
    .sort((a, b) => {
      const aWaiting = a.level === "action" && !a.read ? 1 : 0;
      const bWaiting = b.level === "action" && !b.read ? 1 : 0;
      if (aWaiting !== bWaiting) return bWaiting - aWaiting;
      return a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : b.id - a.id;
    })
    .slice(0, 8);

  const handleResetDatabase = async () => {
    setResetting(true);
    try {
      await portalApi.resetDemoDatabase();
      window.location.assign("/dashboard");
    } catch (error) {
      setResetting(false);
      toast.error(error instanceof Error ? error.message : t("nav", "resetDatabaseFailed"));
    }
  };

  const handleLogout = async () => {
    writeViewCookie(emptyView());
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success(t("nav", "logout"));
    router.push("/login");
    router.refresh();
  };

  const handleMarkRead = async (notification: Notification) => {
    try {
      await portalApi.markNotificationRead(notification.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
      );
      if (notification.link) router.push(notification.link);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("notifications", "markReadFailed"));
    }
  };

  const currentLocale = locales.find((l) => l.code === locale);

  const headerTriggerClass =
    "flex h-10 w-10 items-center justify-center gap-2 rounded-md border bg-background px-2 text-sm transition-colors hover:bg-muted md:w-44 md:justify-between md:px-3";

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b bg-white/80 px-4 backdrop-blur-sm md:gap-3 md:px-6">
      <Button variant="ghost" size="icon" onClick={onMenuClick} aria-label={t("shell", "menu")}>
        <Menu className="h-5 w-5" />
      </Button>

      <HeaderSearch forceOpen={searchOpen} />

      <div className="ml-auto flex items-center gap-2 md:gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => {
            setSearchOpen((open) => !open);
            window.requestAnimationFrame(() => document.getElementById("portal-search")?.focus());
          }}
          aria-label={t("nav", "search")}
        >
          <Search className="h-4 w-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="relative h-10 w-10">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 min-w-5 px-1 text-[10px]">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="px-3 py-2 text-sm font-semibold">{t("notifications", "title")}</div>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                {t("notifications", "empty")}
              </p>
            ) : (
              bellItems.map((n) => {
                const body = (n.body || n.message || "").trim();
                return (
                  <DropdownMenuItem
                    key={n.id}
                    className={cn("flex flex-col items-start gap-1", !n.read && "bg-primary/5")}
                    onClick={() => handleMarkRead(n)}
                  >
                    <span className="font-medium">{n.title}</span>
                    {body ? (
                      <span className="line-clamp-2 text-xs text-muted-foreground">{body}</span>
                    ) : null}
                    <span className="text-[10px] text-muted-foreground">
                      {formatDateTime(n.created_at, localeTag(locale))}
                    </span>
                  </DropdownMenuItem>
                );
              })
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/notifications")}>
              {t("notifications", "viewAll")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={headerTriggerClass}>
              <span className="flex min-w-0 items-center gap-2 truncate">
                <CountryFlag code={currentLocale?.country} title={currentLocale?.label} />
                <span className="hidden truncate md:inline">{currentLocale?.label}</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 shrink-0 text-muted-foreground md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {locales.map((l) => (
              <DropdownMenuItem
                key={l.code}
                onClick={() => {
                  setLocale(l.code);
                  router.refresh();
                }}
              >
                <CountryFlag code={l.country} title={l.label} className="mr-2" />
                {l.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={cn(headerTriggerClass, "font-medium")}>
              <span className="flex min-w-0 items-center gap-2 truncate">
                <UserAvatar user={user} className="h-7 w-7 shrink-0" fallbackClassName="text-[10px]" />
                <span className="hidden truncate md:inline">
                  {user.first_name} {user.last_name}
                </span>
              </span>
              <ChevronDown className="hidden h-4 w-4 shrink-0 text-muted-foreground md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              {t("nav", "settings")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                window.setTimeout(() => {
                  setPermissionsOpen(true);
                  loadMemberships();
                }, 0);
              }}
            >
              <Shield className="mr-2 h-4 w-4" />
              {t("memberships", "menu")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/version")}>
              <Info className="mr-2 h-4 w-4" />
              {t("about", "menu")}
            </DropdownMenuItem>
            {demoPortal ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={() => {
                    window.setTimeout(() => setResetOpen(true), 0);
                  }}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  {t("nav", "resetDatabase")}
                </DropdownMenuItem>
              </>
            ) : null}
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              {t("nav", "logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Dialog
          open={resetOpen}
          onOpenChange={(open) => {
            if (!resetting) setResetOpen(open);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("nav", "resetDatabaseTitle")}</DialogTitle>
              <DialogDescription className="text-left leading-6">
                {t("nav", "resetDatabaseBody")}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setResetOpen(false)} disabled={resetting}>
                {t("common", "cancel")}
              </Button>
              <Button variant="destructive" onClick={handleResetDatabase} disabled={resetting}>
                {resetting ? t("nav", "resetDatabaseWorking") : t("nav", "resetDatabaseConfirm")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={permissionsOpen} onOpenChange={setPermissionsOpen}>
          <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t("memberships", "title")}</DialogTitle>
              <DialogDescription className="text-left leading-6">
                {t("memberships", "intro")}
              </DialogDescription>
            </DialogHeader>
            {membershipError ? (
              <p className="text-sm text-muted-foreground">{t("memberships", "loadFailed")}</p>
            ) : !memberships ? (
              <p className="text-sm text-muted-foreground">{t("common", "loading")}</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("memberships", "groups")}
                  </p>
                  {memberships.groups.length === 0 ? (
                    <p className="py-2 text-sm text-muted-foreground">{t("memberships", "empty")}</p>
                  ) : (
                    <div className="mt-1">
                      {memberships.groups.map((group) => (
                        <label
                          key={group.id}
                          className="flex cursor-pointer items-center gap-3 rounded-md px-1 py-2 text-sm hover:bg-muted"
                        >
                          <Checkbox
                            checked={!omitted.groups.includes(group.id)}
                            onCheckedChange={(checked) => toggleMembership("group", group.id, checked === true)}
                          />
                          <span className="min-w-0">{group.name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("memberships", "units")}
                  </p>
                  {memberships.units.length === 0 ? (
                    <p className="py-2 text-sm text-muted-foreground">{t("memberships", "empty")}</p>
                  ) : (
                    <div className="mt-1">
                      {memberships.units.map((unit) => (
                        <label
                          key={unit.id}
                          className="flex cursor-pointer items-center gap-3 rounded-md px-1 py-2 text-sm hover:bg-muted"
                        >
                          <Checkbox
                            checked={!omitted.units.includes(unit.id)}
                            onCheckedChange={(checked) => toggleMembership("unit", unit.id, checked === true)}
                          />
                          <span className="min-w-0">
                            {unit.name}
                            {unit.role ? <span className="text-muted-foreground"> · {unit.role}</span> : null}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
