"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn, getInitials } from "@/lib/utils";
import { portalApi } from "@/lib/portal-client";
import { useI18n } from "@/i18n/context";
import type { User } from "@/types";

const TURKISH_ALPHABET = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ".split("");

function withCurrentUser(users: User[], currentUser?: User | null) {
  if (!currentUser?.id) return users;
  if (users.some((user) => Number(user.id) === Number(currentUser.id))) return users;
  return [currentUser, ...users];
}

export function PeopleClient({
  users: initialUsers,
  isAdmin = false,
  currentUser = null,
}: {
  users: User[];
  isAdmin?: boolean;
  currentUser?: User | null;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [users, setUsers] = useState(() => withCurrentUser(initialUsers, currentUser));
  const [search, setSearch] = useState("");
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [showInactive, setShowInactive] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteFirstName, setInviteFirstName] = useState("");
  const [inviteLastName, setInviteLastName] = useState("");
  const [inviting, setInviting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users
      .filter((u) => {
        if (!showInactive && u.is_active === 0) return false;
        const matchesSearch =
          !q ||
          u.first_name.toLowerCase().includes(q) ||
          u.last_name.toLowerCase().includes(q) ||
          (u.title || "").toLowerCase().includes(q) ||
          (u.location || "").toLowerCase().includes(q) ||
          (u.extension || "").toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q);
        const matchesLetter =
          !activeLetter ||
          u.last_name.charAt(0).toLocaleUpperCase("tr-TR") === activeLetter;
        return matchesSearch && matchesLetter;
      })
      .sort((a, b) => a.last_name.localeCompare(b.last_name, "tr"));
  }, [users, search, activeLetter, showInactive]);

  const availableLetters = useMemo(() => {
    return new Set(
      users
        .filter((u) => showInactive || u.is_active !== 0)
        .map((u) => u.last_name.charAt(0).toLocaleUpperCase("tr-TR"))
    );
  }, [users, showInactive]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !inviteFirstName.trim() || !inviteLastName.trim()) return;
    setInviting(true);
    try {
      const result = await portalApi.inviteUser({
        email: inviteEmail.trim(),
        first_name: inviteFirstName.trim(),
        last_name: inviteLastName.trim(),
      });
      const created = result.user as User;
      setUsers((prev) => [...prev, created]);
      setInviteOpen(false);
      setInviteEmail("");
      setInviteFirstName("");
      setInviteLastName("");
      toast.success(t("people", "inviteSuccess"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("people", "inviteFailed"));
    } finally {
      setInviting(false);
    }
  };

  const handleToggleActive = async (user: User, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextActive = user.is_active === 0 ? 1 : 0;
    try {
      await portalApi.updateUser(user.id, { is_active: nextActive });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: nextActive } : u))
      );
      toast.success(nextActive ? t("people", "activated") : t("people", "deactivated"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("people", "updateFailed"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("people", "pageTitle")} subtitle={t("people", "subtitle")}>
        {isAdmin && (
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="mr-1 h-4 w-4" />
            {t("people", "invite")}
          </Button>
        )}
      </PageHeader>

      {currentUser?.id && (
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback>{getInitials(currentUser.first_name, currentUser.last_name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {currentUser.first_name} {currentUser.last_name}
              </p>
              <p className="text-sm text-muted-foreground">{currentUser.title || currentUser.email}</p>
              {currentUser.extension && (
                <p className="text-xs text-muted-foreground">
                  {t("people", "extension")}: {currentUser.extension}
                </p>
              )}
              {currentUser.location && (
                <p className="text-xs text-muted-foreground">{currentUser.location}</p>
              )}
            </div>
            <Button variant="outline" onClick={() => router.push(`/people/${currentUser.id}`)}>
              {t("people", "myCard")}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("people", "search")}
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="rounded border"
          />
          {t("people", "showInactive")}
        </label>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5 border-y py-4">
        <button
          type="button"
          onClick={() => setActiveLetter(null)}
          className={cn(
            "flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-xs font-bold transition-colors hover:bg-muted",
            !activeLetter && "bg-primary text-primary-foreground"
          )}
        >
          *
        </button>
        {TURKISH_ALPHABET.map((letter) => (
          <button
            key={letter}
            type="button"
            disabled={!availableLetters.has(letter)}
            onClick={() => setActiveLetter(letter)}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold transition-colors hover:bg-muted disabled:opacity-30",
              activeLetter === letter && "bg-primary text-primary-foreground"
            )}
          >
            {letter}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3">{t("people", "member")}</th>
              <th className="px-4 py-3">{t("people", "firstName")}</th>
              <th className="px-4 py-3">{t("people", "lastName")}</th>
              <th className="hidden px-4 py-3 md:table-cell">{t("people", "email")}</th>
              <th className="hidden px-4 py-3 sm:table-cell">{t("people", "jobTitle")}</th>
              <th className="hidden px-4 py-3 md:table-cell">{t("people", "extension")}</th>
              <th className="hidden px-4 py-3 lg:table-cell">{t("people", "location")}</th>
              {isAdmin && <th className="px-4 py-3 text-right">{t("people", "status")}</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr
                key={user.id}
                className={cn(
                  "cursor-pointer border-b transition-colors hover:bg-primary/5",
                  user.is_active === 0 && "opacity-50",
                  currentUser && Number(user.id) === Number(currentUser.id) && "bg-primary/5"
                )}
                onClick={() => router.push(`/people/${user.id}`)}
              >
                <td className="px-4 py-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-[10px]">
                      {getInitials(user.first_name, user.last_name)}
                    </AvatarFallback>
                  </Avatar>
                </td>
                <td className="px-4 py-3 font-medium">{user.first_name}</td>
                <td className="px-4 py-3">{user.last_name}</td>
                <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">{user.email}</td>
                <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{user.title || "—"}</td>
                <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">{user.extension || "—"}</td>
                <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">{user.location || "—"}</td>
                {isAdmin && (
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => handleToggleActive(user, e)}
                    >
                      {user.is_active === 0 ? (
                        <Badge variant="secondary">{t("people", "inactive")}</Badge>
                      ) : (
                        t("people", "deactivate")
                      )}
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">{t("common", "noResults")}</p>
        )}
      </div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("people", "invite")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("people", "email")} *</Label>
              <Input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{t("people", "firstName")} *</Label>
                <Input value={inviteFirstName} onChange={(e) => setInviteFirstName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>{t("people", "lastName")} *</Label>
                <Input value={inviteLastName} onChange={(e) => setInviteLastName(e.target.value)} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>
                {t("common", "cancel")}
              </Button>
              <Button type="submit" disabled={inviting}>
                {inviting ? t("common", "loading") : t("people", "invite")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
