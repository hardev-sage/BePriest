"use client";

import { useState } from "react";
import { activityStatus, formatWhen } from "@/lib/time";
import { listParticipants } from "@/services/activities";
import type { Activity, ActivityStatus } from "@/types/activity";
import { PeopleList } from "./PeopleList";

const STATUS_STYLE: Record<ActivityStatus, string> = {
  active: "border-vermillion text-vermillion",
  upcoming: "border-gold text-gold",
  ended: "border-sumi/30 text-sumi/50",
};

interface Props {
  activity: Activity;
  busy: boolean;
  onJoin: () => void;
  onLeave: () => void;
}

export function ActivityCard({ activity, busy, onJoin, onLeave }: Props) {
  const status = activityStatus(activity);
  const [showPeople, setShowPeople] = useState(false);

  return (
    <article className="panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs tracking-widest text-sumi/60 uppercase">{activity.groupName}</p>
          <h3 className="mt-1 text-lg font-semibold">{activity.title}</h3>
        </div>
        <span className={`rounded-sm border px-2 py-0.5 text-xs tracking-widest uppercase ${STATUS_STYLE[status]}`}>
          {status}
        </span>
      </div>
      {activity.description && <p className="mt-2 text-sm text-sumi/70">{activity.description}</p>}
      <p className="mt-3 text-xs text-sumi/60">
        {formatWhen(activity.startsAt)}
        {activity.endsAt ? ` – ${formatWhen(activity.endsAt)}` : ""}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {activity.tags.map((t) => <li key={t.id} className="chip">{t.name}</li>)}
      </ul>
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          className="text-xs text-indigo-ink underline"
          aria-expanded={showPeople}
          onClick={() => setShowPeople((v) => !v)}
        >
          {activity.participantCount} {activity.participantCount === 1 ? "participant" : "participants"}
        </button>
        {activity.isParticipant ? (
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={onLeave}>Leave</button>
        ) : (
          <button type="button" className="btn btn-primary" disabled={busy || status === "ended"} onClick={onJoin}>
            Join
          </button>
        )}
      </div>
      {showPeople && (
        <PeopleList depKey={`${activity.id}:${activity.participantCount}`} loader={() => listParticipants(activity.id)} />
      )}
    </article>
  );
}
