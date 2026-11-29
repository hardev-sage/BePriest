import { getSupabase, isMockMode } from "@/lib/supabase";
import { mockDb, resolvePeople } from "@/mock/mockDb";
import type { PersonSummary } from "@/types/profile";
import { PERSON_COLUMNS, isDuplicateError, toPerson, type PersonRowDb } from "./mappers";

export async function getFollowingIds(userId: string): Promise<string[]> {
  if (isMockMode) return [...mockDb.following];
  const { data, error } = await getSupabase()
    .from("follows")
    .select("followee_id")
    .eq("follower_id", userId);
  if (error) throw error;
  return ((data ?? []) as { followee_id: string }[]).map((r) => r.followee_id);
}

async function fetchPeople(ids: string[]): Promise<PersonSummary[]> {
  if (ids.length === 0) return [];
  const { data, error } = await getSupabase().from("profiles").select(PERSON_COLUMNS).in("id", ids);
  if (error) throw error;
  return ((data ?? []) as PersonRowDb[]).map(toPerson);
}

export async function listFollowing(userId: string): Promise<PersonSummary[]> {
  if (isMockMode) return resolvePeople(mockDb.following);
  return fetchPeople(await getFollowingIds(userId));
}

export async function listSuggestedPeople(userId: string): Promise<PersonSummary[]> {
  if (isMockMode) return mockDb.people.filter((p) => !mockDb.following.has(p.id));
  const followed = new Set(await getFollowingIds(userId));
  const { data, error } = await getSupabase()
    .from("profiles")
    .select(PERSON_COLUMNS)
    .neq("id", userId)
    .limit(30);
  if (error) throw error;
  return ((data ?? []) as PersonRowDb[]).map(toPerson).filter((p) => !followed.has(p.id)).slice(0, 8);
}

export async function follow(userId: string, targetId: string): Promise<void> {
  if (isMockMode) {
    mockDb.following.add(targetId);
    return;
  }
  const { error } = await getSupabase()
    .from("follows")
    .insert({ follower_id: userId, followee_id: targetId });
  if (error && !isDuplicateError(error)) throw error;
}

export async function unfollow(userId: string, targetId: string): Promise<void> {
  if (isMockMode) {
    mockDb.following.delete(targetId);
    return;
  }
  const { error } = await getSupabase()
    .from("follows")
    .delete()
    .eq("follower_id", userId)
    .eq("followee_id", targetId);
  if (error) throw error;
}
