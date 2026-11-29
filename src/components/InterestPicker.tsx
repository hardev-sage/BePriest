"use client";

import { useEffect, useState } from "react";
import { useAsyncData } from "@/hooks/useAsyncData";
import { errorMessage } from "@/lib/errors";
import { getProfile, setUserTags } from "@/services/profiles";
import { listTags } from "@/services/tags";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { TagSelector } from "./TagSelector";

export function InterestPicker({ userId, onSaved }: { userId: string; onSaved: () => void }) {
  const { data, error, loading, reload } = useAsyncData(
    () => Promise.all([listTags(), getProfile(userId)]),
    [userId],
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (data) setSelected(data[1].tags.map((t) => t.id));
  }, [data]);

  async function save() {
    setSaving(true);
    setSaveError(null);
    try {
      await setUserTags(userId, selected);
      onSaved();
    } catch (e) {
      setSaveError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) return <LoadingState label="Loading interests…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="panel space-y-5">
      <TagSelector tags={data?.[0] ?? []} selectedIds={selected} onChange={setSelected} />
      {saveError && <p role="alert" className="text-sm text-vermillion">{saveError}</p>}
      <button type="button" className="btn btn-primary" disabled={saving || selected.length === 0} onClick={() => void save()}>
        {saving ? "Saving…" : "Continue"}
      </button>
    </div>
  );
}
