"use client";

import { useState } from "react";
import { FeedScreen } from "@/components/FeedScreen";
import { FollowPanel } from "@/components/FollowPanel";
import { useAuth } from "@/providers/AuthProvider";
import { getFollowingFeed } from "@/services/feed";

export default function FollowingPage() {
  const { user } = useAuth();
  const [version, setVersion] = useState(0);
  if (!user) return null;
  return (
    <div className="space-y-10">
      <FeedScreen
        title="Following"
        subtitle="Only the people you follow, newest first."
        fetcher={() => getFollowingFeed(user.id)}
        deps={[user.id, version]}
        emptyTitle="You aren't following anyone yet"
        emptyBody="Follow a few people below and their posts will appear here."
      />
      <FollowPanel userId={user.id} onChanged={() => setVersion((v) => v + 1)} />
    </div>
  );
}
