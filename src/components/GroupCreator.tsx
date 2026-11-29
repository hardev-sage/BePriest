"use client";

import { useState, type FormEvent } from "react";
import { errorMessage } from "@/lib/errors";
import { createGroup } from "@/services/groups";

export function GroupCreator({ userId, onCreated }: { userId: string; onCreated: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 3 || trimmed.length > 40) {
      setError("Group name must be 3 to 40 characters.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createGroup(userId, { name: trimmed, description: description.trim() });
      setName("");
      setDescription("");
      onCreated();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="panel space-y-4">
      <h2 className="text-lg font-semibold">Create a group</h2>
      <div>
        <label htmlFor="group-name" className="label">Name</label>
        <input id="group-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label htmlFor="group-desc" className="label">Description</label>
        <textarea id="group-desc" rows={2} className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-sm text-vermillion">{error}</p>}
      <button type="submit" className="btn btn-ink" disabled={saving}>
        {saving ? "Creating…" : "Create group"}
      </button>
    </form>
  );
}
