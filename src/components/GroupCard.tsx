"use client";

import { useState } from "react";
import { listGroupMembers } from "@/services/groups";
import type { Group } from "@/types/group";
import { PeopleList } from "./PeopleList";

interface Props {
  group: Group;
  busy: boolean;
  onJoin: () => void;
  onLeave: () => void;
}

export function GroupCard({ group, busy, onJoin, onLeave }: Props) {
  const [showMembers, setShowMembers] = useState(false);
  return (
    <article className="panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{group.name}</h3>
          <p className="mt-1 text-sm text-sumi/70">{group.description}</p>
        </div>
        {group.isMember ? (
          <button type="button" className="btn btn-ghost shrink-0" disabled={busy} onClick={onLeave}>Leave</button>
        ) : (
          <button type="button" className="btn btn-primary shrink-0" disabled={busy} onClick={onJoin}>Join</button>
        )}
      </div>
      <button
        type="button"
        className="mt-3 text-xs text-indigo-ink underline"
        aria-expanded={showMembers}
        onClick={() => setShowMembers((v) => !v)}
      >
        {group.memberCount} {group.memberCount === 1 ? "member" : "members"}
      </button>
      {showMembers && <PeopleList depKey={`${group.id}:${group.memberCount}`} loader={() => listGroupMembers(group.id)} />}
    </article>
  );
}
