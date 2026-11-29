import { getSupabase, isMockMode } from "@/lib/supabase";
import { mockDb } from "@/mock/mockDb";
import type { Tag } from "@/types/tag";

export async function listTags(): Promise<Tag[]> {
  if (isMockMode) return mockDb.tags;
  const { data, error } = await getSupabase().from("tags").select("id, name, slug").order("name");
  if (error) throw error;
  return (data ?? []) as Tag[];
}
