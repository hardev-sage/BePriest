"use client";

import { useAction } from "@/hooks/useAction";
import { useAsyncData } from "@/hooks/useAsyncData";
import { joinGroup, leaveGroup, listGroups } from "@/services/groups";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { GroupCard } from "./GroupCard";
import { GroupCreator } from "./GroupCreator";
import { LoadingState } from "./LoadingState";

export function GroupPanel({ userId, onChanged }: { userId: string; onChanged?: () => void }) {
  const { data, error, loading, reload } = useAsyncData(() => listGroups(userId), [userId]);
  const refresh = () => {
    reload();
    onChanged?.();
  };
  const action = useAction(refresh);

  const groups = [...(data ?? [])].sort((a, b) => Number(b.isMember) - Number(a.isMember));

  return (
    <div className="space-y-6">
      <GroupCreator userId={userId} onCreated={refresh} />
      {action.error && <p role="alert" className="text-sm text-vermillion">{action.error}</p>}
      {loading && !data && <LoadingState label="Finding groups…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && groups.length === 0 && (
        <EmptyState title="No groups yet" body="Be the first to create one." />
      )}
      {groups.map((g) => (
        <GroupCard
          key={g.id}
          group={g}
          busy={action.busyKey === g.id}
          onJoin={() => void action.run(g.id, () => joinGroup(userId, g.id))}
          onLeave={() => void action.run(g.id, () => leaveGroup(userId, g.id))}
        />
      ))}
    </div>
  );
}
