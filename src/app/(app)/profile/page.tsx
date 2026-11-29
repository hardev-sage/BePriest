"use client";

import { ErrorState } from "@/components/ErrorState";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { ProfileCard } from "@/components/ProfileCard";
import { ProfileForm } from "@/components/ProfileForm";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useAuth } from "@/providers/AuthProvider";
import { getProfile } from "@/services/profiles";
import { listTags } from "@/services/tags";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const userId = user?.id ?? "";
  const { data, error, loading, reload } = useAsyncData(
    () => Promise.all([getProfile(userId), listTags()]),
    [userId],
  );

  return (
    <>
      <PageHeader
        title="About you"
        subtitle="Your profile is permanent. Activities are temporary context."
      />
      {loading && <LoadingState label="Unrolling the scroll…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className="space-y-6">
          <ProfileCard profile={data[0]} />
          <ProfileForm profile={data[0]} allTags={data[1]} onSaved={reload} />
          <button type="button" className="btn btn-ghost" onClick={() => void signOut()}>
            Sign out
          </button>
        </div>
      )}
    </>
  );
}
