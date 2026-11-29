"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { errorMessage } from "@/lib/errors";
import { toLocalInputValue } from "@/lib/time";
import { createActivity } from "@/services/activities";
import type { Group } from "@/types/group";
import type { Tag } from "@/types/tag";
import { TagSelector } from "./TagSelector";

interface Props {
  userId: string;
  groups: Group[];
  tags: Tag[];
  defaultOpen?: boolean;
  onCreated: () => void;
}

const MAX_TAGS = 5;

export function ActivityCreator({ userId, groups, tags, defaultOpen = false, onCreated }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [groupId, setGroupId] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [startsAt, setStartsAt] = useState(() => toLocalInputValue());
  const [endsAt, setEndsAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) {
    return <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>New activity</button>;
  }

  if (groups.length === 0) {
    return (
      <div className="panel">
        <p>Activities belong to a group. <Link href="/groups" className="text-vermillion underline">Join or create a group</Link> first.</p>
      </div>
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 3 || trimmed.length > 80) return setError("Title must be 3 to 80 characters.");
    if (!groupId) return setError("Choose a group.");
    if (tagIds.length === 0) return setError("Select at least one tag.");
    if (endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) return setError("The end must be after the start.");
    setSaving(true);
    setError(null);
    try {
      await createActivity(userId, {
        title: trimmed,
        description: description.trim(),
        groupId,
        tagIds,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: endsAt ? new Date(endsAt).toISOString() : null,
      });
      setTitle("");
      setDescription("");
      setTagIds([]);
      setEndsAt("");
      setOpen(false);
      onCreated();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="panel space-y-4">
      <h2 className="text-lg font-semibold">New activity</h2>
      <div>
        <label htmlFor="act-title" className="label">Title</label>
        <input id="act-title" className="input" placeholder="Build a Godot Game" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label htmlFor="act-desc" className="label">Description</label>
        <textarea id="act-desc" rows={2} className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label htmlFor="act-group" className="label">Group</label>
        <select id="act-group" className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
          <option value="">Select a group…</option>
          {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="act-start" className="label">Starts</label>
          <input id="act-start" type="datetime-local" className="input" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
        </div>
        <div>
          <label htmlFor="act-end" className="label">Ends (optional)</label>
          <input id="act-end" type="datetime-local" className="input" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
        </div>
      </div>
      <div>
        <span className="label">Tags (up to {MAX_TAGS})</span>
        <TagSelector tags={tags} selectedIds={tagIds} onChange={setTagIds} max={MAX_TAGS} />
      </div>
      {error && <p role="alert" className="text-sm text-vermillion">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Creating…" : "Create activity"}</button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
