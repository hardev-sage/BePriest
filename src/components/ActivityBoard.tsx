"use client";

import { useAction } from "@/hooks/useAction";
import { useAsyncData } from "@/hooks/useAsyncData";
import { activityStatus } from "@/lib/time";
import { joinActivity, leaveActivity, listActivities } from "@/services/activities";
import { listGroups } from "@/services/groups";
import { listTags } from "@/services/tags";
import { ActivityCard } from "./ActivityCard";
import { ActivityCreator } from "./ActivityCreator";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";

export function ActivityBoard({ userId, onChanged }: { userId: string; onChanged?: () => void }) {
  const { data, error, loading, reload } = useAsyncData(
    () => Promise.all([listActivities(userId), listGroups(userId), listTags()]),
    [userId],
  );
  const refresh = () => {
    reload();
    onChanged?.();
  };
  const action = useAction(refresh);

  if (loading && !data) return <LoadingState label="Gathering activities…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  const [activities, groups, tags] = data;
  const sections = [
    { title: "Active now", items: activities.filter((a) => activityStatus(a) === "active") },
    { title: "Upcoming", items: activities.filter((a) => activityStatus(a) === "upcoming") },
    { title: "Past", items: activities.filter((a) => activityStatus(a) === "ended") },
  ].filter((s) => s.items.length > 0);

  return (
    <div className="space-y-8">
      <ActivityCreator
        userId={userId}
        groups={groups.filter((g) => g.isMember)}
        tags={tags}
        defaultOpen={!activities.some((a) => a.isParticipant)}
        onCreated={refresh}
      />
      {action.error && <p role="alert" className="text-sm text-vermillion">{action.error}</p>}
      {sections.length === 0 && (
        <EmptyState title="No activities yet" body="Start the first one and invite others to join." />
      )}
      {sections.map((section) => (
        <section key={section.title} className="space-y-4">
          <h2 className="label">{section.title}</h2>
          {section.items.map((a) => (
            <ActivityCard
              key={a.id}
              activity={a}
              busy={action.busyKey === a.id}
              onJoin={() => void action.run(a.id, () => joinActivity(userId, a.id))}
              onLeave={() => void action.run(a.id, () => leaveActivity(userId, a.id))}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
