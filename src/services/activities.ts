import { getSupabase, isMockMode } from "@/lib/supabase";
import { mockDb, resolvePeople } from "@/mock/mockDb";
import type { Activity, NewActivity } from "@/types/activity";
import type { PersonSummary } from "@/types/profile";
import type { Tag } from "@/types/tag";
import {
  PERSON_COLUMNS, flattenTags, isDuplicateError, toPerson, unwrapOne, type PersonRowDb,
} from "./mappers";

interface ActivityRow {
  id: string;
  title: string;
  description: string | null;
  creator_id: string;
  group_id: string;
  starts_at: string;
  ends_at: string | null;
  groups: { name: string } | { name: string }[] | null;
  activity_tags: { tags: Tag | Tag[] | null }[];
  activity_participants: { user_id: string }[];
}

export async function listActivities(userId: string): Promise<Activity[]> {
  if (isMockMode) {
    return mockDb.activities.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      creatorId: a.creatorId,
      groupId: a.groupId,
      groupName: mockDb.groups.find((g) => g.id === a.groupId)?.name ?? "Unknown group",
      tags: a.tags,
      startsAt: a.startsAt,
      endsAt: a.endsAt,
      participantCount: a.participants.size,
      isParticipant: a.participants.has(userId),
    }));
  }
  const { data, error } = await getSupabase()
    .from("activities")
    .select(
      "id, title, description, creator_id, group_id, starts_at, ends_at, groups(name), activity_tags(tags(id, name, slug)), activity_participants(user_id)",
    )
    .order("starts_at", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as ActivityRow[]).map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description ?? "",
    creatorId: a.creator_id,
    groupId: a.group_id,
    groupName: unwrapOne(a.groups)?.name ?? "Unknown group",
    tags: flattenTags(a.activity_tags),
    startsAt: a.starts_at,
    endsAt: a.ends_at,
    participantCount: a.activity_participants.length,
    isParticipant: a.activity_participants.some((p) => p.user_id === userId),
  }));
}

/** Creates the activity, its tags, and joins the creator. Not atomic; a backend RPC would be safer. */
export async function createActivity(userId: string, input: NewActivity): Promise<void> {
  if (isMockMode) {
    mockDb.activities.push({
      id: `a-${Date.now()}`,
      title: input.title,
      description: input.description,
      creatorId: userId,
      groupId: input.groupId,
      tags: mockDb.tags.filter((t) => input.tagIds.includes(t.id)),
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      participants: new Set([userId]),
    });
    return;
  }
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("activities")
    .insert({
      title: input.title,
      description: input.description,
      group_id: input.groupId,
      creator_id: userId,
      starts_at: input.startsAt,
      ends_at: input.endsAt,
    })
    .select("id")
    .single();
  if (error) throw error;
  const { error: tagError } = await supabase
    .from("activity_tags")
    .insert(input.tagIds.map((tag_id) => ({ activity_id: data.id, tag_id })));
  if (tagError) throw tagError;
  await joinActivity(userId, data.id);
}

export async function joinActivity(userId: string, activityId: string): Promise<void> {
  if (isMockMode) {
    mockDb.activities.find((a) => a.id === activityId)?.participants.add(userId);
    return;
  }
  const { error } = await getSupabase()
    .from("activity_participants")
    .insert({ activity_id: activityId, user_id: userId });
  if (error && !isDuplicateError(error)) throw error;
}

export async function leaveActivity(userId: string, activityId: string): Promise<void> {
  if (isMockMode) {
    mockDb.activities.find((a) => a.id === activityId)?.participants.delete(userId);
    return;
  }
  const { error } = await getSupabase()
    .from("activity_participants")
    .delete()
    .eq("activity_id", activityId)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function listParticipants(activityId: string): Promise<PersonSummary[]> {
  if (isMockMode) {
    return resolvePeople(mockDb.activities.find((a) => a.id === activityId)?.participants ?? []);
  }
  const { data, error } = await getSupabase()
    .from("activity_participants")
    .select(`profiles(${PERSON_COLUMNS})`)
    .eq("activity_id", activityId);
  if (error) throw error;
  return ((data ?? []) as { profiles: PersonRowDb | PersonRowDb[] | null }[]).flatMap((r) => {
    const p = unwrapOne(r.profiles);
    return p ? [toPerson(p)] : [];
  });
}
