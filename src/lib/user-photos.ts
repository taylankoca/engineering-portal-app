import type { ProjectMember, User } from "@/types";

/** Merge catalog photo_url onto a user when the nested payload omitted it. */
export function withPhotoUrl<T extends { id?: number | null; photo_url?: string | null }>(
  user: T | null | undefined,
  catalog?: Map<number, User> | User[] | null,
): T | null | undefined {
  if (!user) return user;
  if (user.photo_url?.trim()) return user;
  const id = Number(user.id);
  if (!Number.isFinite(id) || id <= 0 || !catalog) return user;
  const match = Array.isArray(catalog)
    ? catalog.find((row) => Number(row.id) === id)
    : catalog.get(id);
  const photo = match?.photo_url?.trim();
  if (!photo) return user;
  return { ...user, photo_url: photo };
}

export function usersById(users: User[] | null | undefined): Map<number, User> {
  const map = new Map<number, User>();
  for (const user of users || []) {
    map.set(Number(user.id), user);
  }
  return map;
}

export function membersWithPhotos(
  members: ProjectMember[] | null | undefined,
  catalog: Map<number, User> | User[],
): ProjectMember[] {
  const byId = Array.isArray(catalog) ? usersById(catalog) : catalog;
  return (members || []).map((member) => {
    const nested = withPhotoUrl(member.user, byId);
    const fromRoster = byId.get(Number(member.user_id));
    if (!nested && !fromRoster) return member;
    return {
      ...member,
      user: (nested || fromRoster)
        ? ({
            ...(fromRoster || {}),
            ...(nested || {}),
            photo_url: nested?.photo_url || fromRoster?.photo_url || null,
          } as User)
        : member.user,
    };
  });
}
