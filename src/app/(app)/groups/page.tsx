"use client";

import { GroupPanel } from "@/components/GroupPanel";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/providers/AuthProvider";

export default function GroupsPage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <>
      <PageHeader title="Groups" subtitle="Small, focused communities." />
      <GroupPanel userId={user.id} />
    </>
  );
}
