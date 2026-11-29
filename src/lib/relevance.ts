import type { ContentItem } from "@/types/feed";

export interface RelevanceSignals {
  interestSlugs: Set<string>;
  activitySlugs: Set<string>;
  followedIds: Set<string>;
}

const ACTIVITY_WEIGHT = 3;
const INTEREST_WEIGHT = 2;
const FOLLOWED_WEIGHT = 2;

function affinity(item: ContentItem, s: RelevanceSignals): number {
  let score = 0;
  for (const tag of item.tags) {
    if (s.activitySlugs.has(tag.slug)) score += ACTIVITY_WEIGHT;
    if (s.interestSlugs.has(tag.slug)) score += INTEREST_WEIGHT;
  }
  if (item.authorId && s.followedIds.has(item.authorId)) score += FOLLOWED_WEIGHT;
  return score;
}

/**
 * Ranks by tag/activity/follow affinity, then recency.
 * Items with no affinity are dropped so unrelated content never dominates.
 * Temporary client-side ranking: the backend should eventually own this.
 */
export function rankForUser(
  items: ContentItem[],
  signals: RelevanceSignals,
  limit: number,
  now = Date.now(),
): ContentItem[] {
  return items
    .map((item) => {
      const base = affinity(item, signals);
      const ageHours = (now - Date.parse(item.createdAt)) / 3_600_000;
      return { item, base, score: base + Math.max(0, 1 - ageHours / 72) };
    })
    .filter((entry) => entry.base > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}
