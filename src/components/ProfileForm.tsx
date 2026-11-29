"use client";

import { useState, type FormEvent } from "react";
import { errorMessage } from "@/lib/errors";
import { setUserTags, updateProfile } from "@/services/profiles";
import type { Profile } from "@/types/profile";
import type { Tag } from "@/types/tag";
import { TagSelector } from "./TagSelector";

interface Props {
  profile: Profile;
  allTags: Tag[];
  onSaved: () => void;
}

const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;

export function ProfileForm({ profile, allTags, onSaved }: Props) {
  const [username, setUsername] = useState(profile.username);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");
  const [bio, setBio] = useState(profile.bio);
  const [tagIds, setTagIds] = useState(profile.tags.map((t) => t.id));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    if (!USERNAME_PATTERN.test(username)) {
      return setError("Username: 3 to 24 characters, lowercase letters, numbers and underscores.");
    }
    if (!displayName.trim()) return setError("Display name is required.");
    if (tagIds.length === 0) return setError("Keep at least one interest.");
    setSaving(true);
    setError(null);
    try {
      await updateProfile(profile.id, {
        username,
        displayName: displayName.trim(),
        avatarUrl: avatarUrl.trim() || null,
        bio: bio.trim(),
      });
      await setUserTags(profile.id, tagIds);
      setSaved(true);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="panel space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="p-username" className="label">Username</label>
          <input id="p-username" className="input" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} />
        </div>
        <div>
          <label htmlFor="p-display" className="label">Display name</label>
          <input id="p-display" className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
      </div>
      <div>
        <label htmlFor="p-avatar" className="label">Avatar URL</label>
        <input id="p-avatar" type="url" className="input" placeholder="https://…" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
      </div>
      <div>
        <label htmlFor="p-bio" className="label">Bio</label>
        <textarea id="p-bio" rows={3} maxLength={280} className="input" value={bio} onChange={(e) => setBio(e.target.value)} />
      </div>
      <div>
        <span className="label">Interests</span>
        <TagSelector tags={allTags} selectedIds={tagIds} onChange={setTagIds} />
      </div>
      {error && <p role="alert" className="text-sm text-vermillion">{error}</p>}
      {saved && <p role="status" className="text-sm text-indigo-ink">Saved.</p>}
      <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
