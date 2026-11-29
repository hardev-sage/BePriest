import { getSupabase, isMockMode } from "@/lib/supabase";
import { mockDb } from "@/mock/mockDb";
import type { Profile, ProfileUpdate } from "@/types/profile";
import type { Tag } from "@/types/tag";
import { flattenTags, isDuplicateError } from "./mappers";

interface ProfileRow {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  user_tags: { tags: Tag | Tag[] | null }[];
}

export async function getProfile(userId: string): Promise<Profile> {
  if (isMockMode) {
    return { ...mockDb.me, tags: mockDb.tags.filter((t) => mockDb.myTagIds.has(t.id)) };
  }
  const { data, error } = await getSupabase()
    .from("profiles")
    .select("id, username, display_name, avatar_url, bio, user_tags(tags(id, name, slug))")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) {
    throw new Error("Your profile row is missing. The backend must create a profile on sign-up.");
  }
  const row = data as ProfileRow;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name ?? row.username,
    avatarUrl: row.avatar_url,
    bio: row.bio ?? "",
    tags: flattenTags(row.user_tags),
  };
}

export async function updateProfile(userId: string, update: ProfileUpdate): Promise<void> {
  if (isMockMode) {
    Object.assign(mockDb.me, update);
    return;
  }
  const { error } = await getSupabase()
    .from("profiles")
    .update({
      username: update.username,
      display_name: update.displayName,
      avatar_url: update.avatarUrl,
      bio: update.bio,
    })
    .eq("id", userId);
  if (isDuplicateError(error)) throw new Error("That username is already taken.");
  if (error) throw error;
}

/** Replaces the user's interest tags. Not atomic; a backend RPC would be safer. */
export async function setUserTags(userId: string, tagIds: string[]): Promise<void> {
  if (isMockMode) {
    mockDb.myTagIds = new Set(tagIds);
    return;
  }
  const supabase = getSupabase();
  const { error: deleteError } = await supabase.from("user_tags").delete().eq("user_id", userId);
  if (deleteError) throw deleteError;
  if (tagIds.length === 0) return;
  const { error } = await supabase
    .from("user_tags")
    .insert(tagIds.map((tag_id) => ({ user_id: userId, tag_id })));
  if (error) throw error;
}
