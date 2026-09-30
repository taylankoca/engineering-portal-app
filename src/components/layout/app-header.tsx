"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, LogOut, Menu, Search, Settings, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { portalApi } from "@/lib/portal-client";
import { cn, formatDate, getInitials } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { Notification, User } from "@/types";

interface AppHeaderProps {
  user: User;
  onMenuClick: () => void;
}

export function AppHeader({ user, onMenuClick }: AppHeaderProps) {
  const router = useRouter();
  const { t, locale, setLocale, locales } = useI18n();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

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

  const handleLogout = async () => {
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const currentLocale = locales.find((l) => l.code === locale);

  const headerTriggerClass =
    "flex h-10 w-10 items-center justify-center gap-2 rounded-md border bg-background px-2 text-sm transition-colors hover:bg-muted md:w-44 md:justify-between md:px-3";

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b bg-white/80 px-4 backdrop-blur-sm md:gap-3 md:px-6">
      <Button variant="ghost" size="icon" onClick={onMenuClick} aria-label={t("shell", "menu")}>
        <Menu className="h-5 w-5" />
      </Button>

      <form
        onSubmit={handleSearch}
        className={cn(
          "relative min-w-0 flex-1 md:max-w-sm",
          searchOpen ? "flex" : "hidden md:block"
        )}
      >
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="portal-search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("search", "placeholder")}
          title={t("nav", "searchHint")}
          className="pl-9 pr-9"
        />
        {searchQuery ? (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            onClick={() => setSearchQuery("")}
            aria-label={t("projects", "resetFilter")}
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </form>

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
              notifications.slice(0, 10).map((n) => (
                <DropdownMenuItem
                  key={n.id}
                  className={cn("flex flex-col items-start gap-1", !n.read && "bg-primary/5")}
                  onClick={() => handleMarkRead(n)}
                >
                  <span className="font-medium">{n.title}</span>
                  {n.message && (
                    <span className="text-xs text-muted-foreground">{n.message}</span>
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    {formatDate(n.created_at)}
                  </span>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={headerTriggerClass}>
              <span className="flex min-w-0 items-center gap-2 truncate">
                <span className="shrink-0">{currentLocale?.flag}</span>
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
                <span className="mr-2">{l.flag}</span>
                {l.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={cn(headerTriggerClass, "font-medium")}>
              <span className="flex min-w-0 items-center gap-2 truncate">
                <Avatar className="h-7 w-7 shrink-0">
                  <AvatarFallback className="text-[10px]">
                    {getInitials(user.first_name, user.last_name)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden truncate md:inline">
                  {user.first_name} {user.last_name}
                </span>
              </span>
              <ChevronDown className="hidden h-4 w-4 shrink-0 text-muted-foreground md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              {t("nav", "settings")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              {t("nav", "logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
