"use client";

import { useAsyncData } from "@/hooks/useAsyncData";
import type { PersonSummary } from "@/types/profile";
import { PersonRow } from "./PersonRow";

/** Lazily loads and lists people (group members, activity participants). */
export function PeopleList({ loader, depKey }: { loader: () => Promise<PersonSummary[]>; depKey: string }) {
  const { data, error, loading } = useAsyncData(loader, [depKey]);
  if (loading) return <p role="status" className="py-2 text-sm text-sumi/60">Loading…</p>;
  if (error) return <p role="alert" className="py-2 text-sm text-vermillion">{error}</p>;
  if (!data?.length) return <p className="py-2 text-sm text-sumi/60">No one yet.</p>;
  return (
    <div className="divide-y divide-sumi/10">
      {data.map((p) => <PersonRow key={p.id} person={p} />)}
    </div>
  );
}
