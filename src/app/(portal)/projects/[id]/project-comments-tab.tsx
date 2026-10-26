"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { portalApi } from "@/lib/portal-client";
import { formatDate } from "@/lib/utils";
import type { ProjectComment, User } from "@/types";

function personName(user?: User | null) {
  if (!user) return "—";
  return `${user.first_name || ""} ${user.last_name || ""}`.trim() || `#${user.id}`;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function mentionQueryAt(text: string, caret: number) {
  const before = text.slice(0, caret);
  const match = before.match(/(^|[\s([{])@([^\n@]*)$/);
  if (!match) return null;
  return { start: caret - match[2].length - 1, query: match[2] };
}

function filterMentionUsers(users: User[], query: string) {
  const needle = query.trim().toLocaleLowerCase("tr");
  return users
    .filter((user) => user.is_active !== 0)
    .filter((user) => {
      if (!needle) return true;
      const hay = `${user.first_name || ""} ${user.last_name || ""} ${user.email || ""}`.toLocaleLowerCase("tr");
      return hay.includes(needle);
    })
    .slice(0, 8);
}

function parseAtMentionIds(text: string, users: User[]) {
  const ids: number[] = [];
  const sorted = users
    .filter((user) => personName(user) !== "—" && personName(user) !== `#${user.id}`)
    .slice()
    .sort((a, b) => personName(b).length - personName(a).length);

  sorted.forEach((user) => {
    const name = personName(user);
    const re = new RegExp(`@${escapeRegExp(name)}(?=$|\\s|[.,;:!?])`, "giu");
    if (re.test(text)) ids.push(user.id);
  });

  return [...new Set(ids)];
}

type CommentPart = { text: string; user?: User };

function splitCommentMentions(text: string, users: User[]): CommentPart[] {
  if (!text) return [{ text: "" }];
  const catalog = users
    .filter((user) => personName(user) !== "—" && personName(user) !== `#${user.id}`)
    .slice()
    .sort((a, b) => personName(b).length - personName(a).length);

  if (!catalog.length) return [{ text }];

  const pattern = catalog.map((user) => escapeRegExp(personName(user))).join("|");
  const re = new RegExp(`@(${pattern})`, "giu");
  const parts: CommentPart[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      parts.push({ text: text.slice(last, match.index) });
    }
    const mentioned = catalog.find(
      (user) => personName(user).toLocaleLowerCase("tr") === match![1].toLocaleLowerCase("tr")
    );
    parts.push({ text: match[0], user: mentioned });
    last = match.index + match[0].length;
  }

  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts.length ? parts : [{ text }];
}

function PersonLink({ user, children }: { user?: User | null; children: React.ReactNode }) {
  if (!user?.id) return <>{children}</>;
  return (
    <Link href={`/people/${user.id}`} className="font-medium text-primary hover:underline">
      {children}
    </Link>
  );
}

function CommentBody({ text, users }: { text: string; users: User[] }) {
  const parts = splitCommentMentions(text, users);
  return (
    <p className="whitespace-pre-wrap text-sm">
      {parts.map((part, index) =>
        part.user ? (
          <PersonLink key={`${part.user.id}-${index}`} user={part.user}>
            {part.text}
          </PersonLink>
        ) : (
          <span key={index}>{part.text}</span>
        )
      )}
    </p>
  );
}

export function ProjectCommentsTab({
  projectId,
  initialComments,
  users,
  teamUsers,
}: {
  projectId: number;
  initialComments: ProjectComment[];
  users: User[];
  teamUsers?: User[];
}) {
  const { t } = useI18n();
  const [comments, setComments] = useState(initialComments);
  const [text, setText] = useState("");
  const [mentionIds, setMentionIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [caret, setCaret] = useState(0);
  const [highlight, setHighlight] = useState(0);
  const [mentionDismissed, setMentionDismissed] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();

  useEffect(() => {
    setComments(initialComments);
  }, [initialComments]);

  const mentionable = useMemo(
    () => users.filter((user) => user.is_active !== 0),
    [users]
  );

  const query = mentionQueryAt(text, caret);
  const suggestions = query && !mentionDismissed ? filterMentionUsers(mentionable, query.query) : [];

  const updateText = (value: string, nextCaret?: number) => {
    setText(value);
    if (nextCaret != null) setCaret(nextCaret);
    setHighlight(0);
    setMentionDismissed(false);
  };

  const insertMention = (user: User) => {
    if (!query) return;
    const token = `@${personName(user)} `;
    const next = text.slice(0, query.start) + token + text.slice(caret);
    const nextCaret = query.start + token.length;
    setMentionIds((prev) => (prev.includes(user.id) ? prev : [...prev, user.id]));
    updateText(next, nextCaret);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    try {
      const ids = [...new Set([...mentionIds, ...parseAtMentionIds(text, mentionable)])];
      const result = await portalApi.createProjectComment(projectId, {
        comment: text.trim(),
        mention_user_ids: ids,
      });
      setComments((prev) => [result.comment as ProjectComment, ...prev]);
      setText("");
      setMentionIds([]);
      setCaret(0);
      toast.success(t("tasks", "commentAdded"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("orgChart", "memberAddFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ProjectComment) => {
    if (!window.confirm("Yorum silinsin mi?")) return;
    try {
      await portalApi.deleteProjectComment(projectId, item.id);
      setComments((prev) => prev.filter((c) => c.id !== item.id));
      toast.success(t("projects", "commentDeleted"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    }
  };

  const toggleMention = (user: User) => {
    setMentionIds((prev) => {
      if (prev.includes(user.id)) {
        const name = personName(user);
        setText((current) =>
          current.replace(new RegExp(`@${escapeRegExp(name)}\\s?`, "giu"), "").trimStart()
        );
        return prev.filter((id) => id !== user.id);
      }
      setText((current) => {
        const token = `@${personName(user)}`;
        if (current.toLocaleLowerCase("tr").includes(token.toLocaleLowerCase("tr"))) return current;
        return current.trim() ? `${current.replace(/\s+$/, "")} ${token} ` : `${token} `;
      });
      return [...prev, user.id];
    });
  };

  const directoryUsers = useMemo(() => {
    const byId = new Map<number, User>();
    mentionable.forEach((user) => byId.set(user.id, user));
    comments.forEach((item) => {
      if (item.user?.id) byId.set(item.user.id, item.user);
      (item.mentions || []).forEach((mention) => {
        if (mention.user?.id) byId.set(mention.user.id, mention.user);
      });
    });
    return Array.from(byId.values());
  }, [comments, mentionable]);

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="space-y-3 rounded-lg border p-4">
        <div className="space-y-2">
          <Label>{t("fields", "comment")}</Label>
          <div className="relative">
            <Textarea
              ref={textareaRef}
              value={text}
              rows={3}
              required
              placeholder={t("projects", "mentionHint")}
              onChange={(e) => updateText(e.target.value, e.target.selectionStart || 0)}
              onClick={(e) => setCaret(e.currentTarget.selectionStart || 0)}
              onKeyUp={(e) => setCaret(e.currentTarget.selectionStart || 0)}
              onKeyDown={(e) => {
                if (!suggestions.length) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setHighlight((prev) => (prev + 1) % suggestions.length);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setHighlight((prev) => (prev - 1 + suggestions.length) % suggestions.length);
                } else if (e.key === "Enter" || e.key === "Tab") {
                  e.preventDefault();
                  insertMention(suggestions[highlight] || suggestions[0]);
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setMentionDismissed(true);
                }
              }}
            />
            {suggestions.length > 0 && (
              <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md border bg-background p-1 shadow-md">
                {suggestions.map((user, index) => (
                  <li key={user.id}>
                    <button
                      type="button"
                      className={`flex w-full flex-col rounded-sm px-3 py-2 text-left text-sm ${
                        index === highlight ? "bg-accent" : "hover:bg-muted"
                      }`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        insertMention(user);
                      }}
                    >
                      <span className="font-medium">{personName(user)}</span>
                      <span className="text-xs text-muted-foreground">{user.title || user.email}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {mentionable.length > 0 && (
          <div className="space-y-2">
            <Label>{t("fields", "attention")}</Label>
            <p className="text-xs text-muted-foreground">
              Yorumun içinde @ yazarak rehberden kişi çağırabilirsiniz.
            </p>
            <div className="flex flex-wrap gap-2">
              {(teamUsers && teamUsers.length ? teamUsers : mentionable).filter((user) => user.is_active !== 0).map((u) => (
                <Button
                  key={u.id}
                  type="button"
                  size="sm"
                  variant={mentionIds.includes(u.id) ? "default" : "outline"}
                  onClick={() => toggleMention(u)}
                >
                  {personName(u)}
                </Button>
              ))}
            </div>
          </div>
        )}
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={saving}>
            <Plus className="mr-1 h-4 w-4" />
            {saving ? t("projects", "adding") : t("common", "add")}
          </Button>
        </div>
      </form>

      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("projects", "noComments")}</p>
      ) : (
        <div className="space-y-3">
          {comments.map((item) => {
            const attention = (item.mentions || [])
              .map((mention) => mention.user)
              .filter((user): user is User => Boolean(user?.id));
            return (
              <div key={item.id} className="rounded-lg border p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      <PersonLink user={item.user}>{personName(item.user)}</PersonLink>
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(item.created_at)}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => handleDelete(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CommentBody text={item.comment || ""} users={directoryUsers} />
                {attention.length > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Şu kişilerin dikkatine:{" "}
                    {attention.map((user, index) => (
                      <span key={user.id}>
                        {index > 0 ? ", " : ""}
                        <PersonLink user={user}>{personName(user)}</PersonLink>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
