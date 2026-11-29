"use client";

import { useAsyncData } from "@/hooks/useAsyncData";
import { useAction } from "@/hooks/useAction";
import { follow, listFollowing, listSuggestedPeople, unfollow } from "@/services/follows";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { PersonRow } from "./PersonRow";

export function FollowPanel({ userId, onChanged }: { userId: string; onChanged: () => void }) {
  const { data, error, loading, reload } = useAsyncData(
    () => Promise.all([listFollowing(userId), listSuggestedPeople(userId)]),
    [userId],
  );
  const action = useAction(() => {
    reload();
    onChanged();
  });

  if (loading && !data) return <LoadingState label="Finding people…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const [following, suggested] = data ?? [[], []];

  return (
    <section className="panel space-y-6">
      {action.error && <p role="alert" className="text-sm text-vermillion">{action.error}</p>}
      <div>
        <h2 className="label">Following ({following.length})</h2>
        {following.length === 0 && <p className="text-sm text-sumi/60">No one yet.</p>}
        {following.map((p) => (
          <PersonRow
            key={p.id}
            person={p}
            action={
              <button
                type="button"
                className="btn btn-ghost"
                disabled={action.busyKey === p.id}
                onClick={() => void action.run(p.id, () => unfollow(userId, p.id))}
              >
                Unfollow
              </button>
            }
          />
        ))}
      </div>
      <div>
        <h2 className="label">Suggested</h2>
        {suggested.length === 0 && <p className="text-sm text-sumi/60">No suggestions right now.</p>}
        {suggested.map((p) => (
          <PersonRow
            key={p.id}
            person={p}
            action={
              <button
                type="button"
                className="btn btn-ink"
                disabled={action.busyKey === p.id}
                onClick={() => void action.run(p.id, () => follow(userId, p.id))}
              >
                Follow
              </button>
            }
          />
        ))}
      </div>
    </section>
  );
}
