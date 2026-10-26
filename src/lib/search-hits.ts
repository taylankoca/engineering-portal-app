import type { SearchHit, SearchHitType, SearchResults, User } from "@/types";

const TYPE_ORDER: SearchHitType[] = ["project", "person", "communication", "file", "task"];

function personHit(user: User): SearchHit {
  const title = `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.email || `#${user.id}`;
  const subtitle = [user.title, user.location, user.extension, user.email].filter(Boolean).join(" · ");
  return {
    type: "person",
    id: user.id,
    title,
    subtitle: subtitle || null,
    href: `/people/${user.id}`,
  };
}

/** Prefer API items; rebuild from bucketed results when person hits are missing. */
export function normalizeSearchHits(payload: {
  items?: SearchHit[] | null;
  results?: SearchResults | null;
} | null): SearchHit[] {
  if (!payload) return [];

  const fromItems = Array.isArray(payload.items) ? payload.items.filter((item) => item?.href) : [];
  const hasPerson = fromItems.some((item) => item.type === "person");
  const users = payload.results?.users || (payload as SearchResults).users || [];

  let hits = fromItems;
  if (!hasPerson && Array.isArray(users) && users.length > 0) {
    hits = [...fromItems, ...users.map(personHit)];
  }

  return [...hits].sort((left, right) => {
    const leftRank = TYPE_ORDER.indexOf(left.type);
    const rightRank = TYPE_ORDER.indexOf(right.type);
    const a = leftRank === -1 ? TYPE_ORDER.length : leftRank;
    const b = rightRank === -1 ? TYPE_ORDER.length : rightRank;
    if (a !== b) return a - b;
    return String(left.title).localeCompare(String(right.title), "tr");
  });
}

export function groupSearchHits(items: SearchHit[]) {
  return TYPE_ORDER.map((type) => ({
    type,
    items: items.filter((item) => item.type === type),
  })).filter((group) => group.items.length > 0);
}
