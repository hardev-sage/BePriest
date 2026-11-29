import { SITE } from "@/config/site";
import { getSupabase, isMockMode } from "@/lib/supabase";
import { activityStatus } from "@/lib/time";
import { rankForUser } from "@/lib/relevance";
import { mockDb } from "@/mock/mockDb";
import type { ContentItem, ContentSource } from "@/types/feed";
import type { Tag } from "@/types/tag";
import { listActivities } from "./activities";
import { getFollowingIds } from "./follows";
import { flattenTags } from "./mappers";
import { getProfile } from "./profiles";

interface ContentRow {
  id: string;
  source: ContentSource;
  author_id: string | null;
  author_name: string;
  body: string;
  url: string | null;
  created_at: string;
  content_tags: { tags: Tag | Tag[] | null }[];
}

const CONTENT_SELECT =
  "id, source, author_id, author_name, body, url, created_at, content_tags(tags(id, name, slug))";

const toItem = (r: ContentRow): ContentItem => ({
  id: r.id,
  source: r.source,
  authorId: r.author_id,
  authorName: r.author_name,
  body: r.body,
  url: r.url,
  createdAt: r.created_at,
  tags: flattenTags(r.content_tags),
});

async function fetchCandidates(): Promise<ContentItem[]> {
  if (isMockMode) return mockDb.content;
  const { data, error } = await getSupabase()
    .from("content_items")
    .select(CONTENT_SELECT)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return ((data ?? []) as ContentRow[]).map(toItem);
}

/** Main personalized feed: finite, capped at SITE.feedDailyLimit. */
export async function getFeed(userId: string): Promise<ContentItem[]> {
  const [profile, activities, followedIds, candidates] = await Promise.all([
    getProfile(userId),
    listActivities(userId),
    getFollowingIds(userId),
    fetchCandidates(),
  ]);
  const activitySlugs = new Set(
    activities
      .filter((a) => a.isParticipant && activityStatus(a) !== "ended")
      .flatMap((a) => a.tags.map((t) => t.slug)),
  );
  return rankForUser(
    candidates,
    {
      interestSlugs: new Set(profile.tags.map((t) => t.slug)),
      activitySlugs,
      followedIds: new Set(followedIds),
    },
    SITE.feedDailyLimit,
  );
}

/** Following feed: only content from followed users, newest first. No recommendation engine. */
export async function getFollowingFeed(userId: string): Promise<ContentItem[]> {
  const ids = await getFollowingIds(userId);
  if (ids.length === 0) return [];
  if (isMockMode) {
    return mockDb.content
      .filter((c) => c.authorId && ids.includes(c.authorId))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, SITE.feedDailyLimit);
  }
  const { data, error } = await getSupabase()
    .from("content_items")
    .select(CONTENT_SELECT)
    .in("author_id", ids)
    .order("created_at", { ascending: false })
    .limit(SITE.feedDailyLimit);
  if (error) throw error;
  return ((data ?? []) as ContentRow[]).map(toItem);
}
