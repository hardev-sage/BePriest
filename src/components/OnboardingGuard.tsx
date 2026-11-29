"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useAuth } from "@/providers/AuthProvider";
import { getOnboardingStatus } from "@/services/onboarding";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";

/** Sends users who haven't finished group → interests → activity to /onboarding. */
export function OnboardingGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const userId = user?.id ?? "";
  const status = useAsyncData(() => getOnboardingStatus(userId), [userId]);

  useEffect(() => {
    if (status.data && !status.data.complete) router.replace("/onboarding");
  }, [status.data, router]);

  if (status.error) {
    return <div className="mx-auto max-w-xl p-8"><ErrorState message={status.error} onRetry={status.reload} /></div>;
  }
  if (status.loading || !status.data?.complete) return <LoadingState label="Preparing your space…" />;
  return <>{children}</>;
}
