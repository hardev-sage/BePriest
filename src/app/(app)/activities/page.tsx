"use client";

import { ActivityBoard } from "@/components/ActivityBoard";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/providers/AuthProvider";

export default function ActivitiesPage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <>
      <PageHeader
        title="Activities"
        subtitle="What you are doing shapes what you see. Start one or join one."
      />
      <ActivityBoard userId={user.id} />
    </>
  );
}
