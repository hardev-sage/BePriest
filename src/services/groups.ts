import { getSupabase, isMockMode } from "@/lib/supabase";
import { mockDb, resolvePeople } from "@/mock/mockDb";
import type { Group, NewGroup } from "@/types/group";
import type { PersonSummary } from "@/types/profile";
import { PERSON_COLUMNS, isDuplicateError, toPerson, unwrapOne, type PersonRowDb } from "./mappers";

interface GroupRow {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  group_members: { user_id: string }[];
}

export async function listGroups(userId: string): Promise<Group[]> {
  if (isMockMode) {
    return mockDb.groups.map((g) => ({
      id: g.id,
      name: g.name,
      description: g.description,
      ownerId: g.ownerId,
      memberCount: g.members.size,
      isMember: g.members.has(userId),
    }));
  }
  const { data, error } = await getSupabase()
    .from("groups")
    .select("id, name, description, owner_id, group_members(user_id)")
    .order("name");
  if (error) throw error;
  return ((data ?? []) as GroupRow[]).map((g) => ({
    id: g.id,
    name: g.name,
    description: g.description ?? "",
    ownerId: g.owner_id,
    memberCount: g.group_members.length,
    isMember: g.group_members.some((m) => m.user_id === userId),
  }));
}

export async function createGroup(userId: string, input: NewGroup): Promise<void> {
  if (isMockMode) {
    mockDb.groups.unshift({
      id: `g-${Date.now()}`,
      name: input.name,
      description: input.description,
      ownerId: userId,
      members: new Set([userId]),
    });
    return;
  }
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("groups")
    .insert({ name: input.name, description: input.description, owner_id: userId })
    .select("id")
    .single();
  if (error) throw error;
  // If a backend trigger already adds the owner as a member, the duplicate is ignored.
  const { error: memberError } = await supabase
    .from("group_members")
    .insert({ group_id: data.id, user_id: userId });
  if (memberError && !isDuplicateError(memberError)) throw memberError;
}

export async function joinGroup(userId: string, groupId: string): Promise<void> {
  if (isMockMode) {
    mockDb.groups.find((g) => g.id === groupId)?.members.add(userId);
    return;
  }
  const { error } = await getSupabase()
    .from("group_members")
    .insert({ group_id: groupId, user_id: userId });
  if (error && !isDuplicateError(error)) throw error;
}

export async function leaveGroup(userId: string, groupId: string): Promise<void> {
  if (isMockMode) {
    mockDb.groups.find((g) => g.id === groupId)?.members.delete(userId);
    return;
  }
  const { error } = await getSupabase()
    .from("group_members")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function listGroupMembers(groupId: string): Promise<PersonSummary[]> {
  if (isMockMode) {
    return resolvePeople(mockDb.groups.find((g) => g.id === groupId)?.members ?? []);
  }
  const { data, error } = await getSupabase()
    .from("group_members")
    .select(`profiles(${PERSON_COLUMNS})`)
    .eq("group_id", groupId);
  if (error) throw error;
  return ((data ?? []) as { profiles: PersonRowDb | PersonRowDb[] | null }[]).flatMap((r) => {
    const p = unwrapOne(r.profiles);
    return p ? [toPerson(p)] : [];
  });
}
