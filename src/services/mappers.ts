import type { PersonSummary } from "@/types/profile";
import type { Tag } from "@/types/tag";

export interface PersonRowDb {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

export const PERSON_COLUMNS = "id, username, display_name, avatar_url";

export const toPerson = (r: PersonRowDb): PersonSummary => ({
  id: r.id,
  username: r.username,
  displayName: r.display_name ?? r.username,
  avatarUrl: r.avatar_url,
});

/** Supabase embeds may come back as an object or a one-item array. */
export function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

export function flattenTags(rows: { tags: Tag | Tag[] | null }[] | null | undefined): Tag[] {
  return (rows ?? []).flatMap((r) => (Array.isArray(r.tags) ? r.tags : r.tags ? [r.tags] : []));
}

export const isDuplicateError = (e: { code?: string } | null) => e?.code === "23505";
