"use client";

import { FeedScreen } from "@/components/FeedScreen";
import { useAuth } from "@/providers/AuthProvider";
import { getFeed } from "@/services/feed";

export default function FeedPage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <FeedScreen
      title="Today's feed"
      subtitle="A finite selection shaped by your interests and activities."
      fetcher={() => getFeed(user.id)}
      deps={[user.id]}
      emptyTitle="Nothing matches yet"
      emptyBody="Join an activity or add interests, and relevant posts will gather here."
      emptyHref="/activities"
      emptyCta="Browse activities"
    />
  );
}
