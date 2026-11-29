"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useAuth } from "@/providers/AuthProvider";
import { getOnboardingStatus } from "@/services/onboarding";
import { ActivityBoard } from "./ActivityBoard";
import { Brand } from "./Brand";
import { ErrorState } from "./ErrorState";
import { GroupPanel } from "./GroupPanel";
import { InterestPicker } from "./InterestPicker";
import { LoadingState } from "./LoadingState";

const STEPS = [
  { title: "Find your group", body: "Join a community or start your own." },
  { title: "Choose your interests", body: "These shape what reaches your feed." },
  { title: "Join an activity", body: "Activities are the heart of Sumi. What you are doing now decides what you see." },
];

export function OnboardingFlow() {
  const { user } = useAuth();
  const router = useRouter();
  const userId = user?.id ?? "";
  const status = useAsyncData(() => getOnboardingStatus(userId), [userId]);

  useEffect(() => {
    if (status.data?.complete) router.replace("/feed");
  }, [status.data, router]);

  if (status.error) return <ErrorState message={status.error} onRetry={status.reload} />;
  if (!status.data) return <LoadingState label="Preparing your path…" />;

  const step = !status.data.hasGroup ? 0 : !status.data.hasInterests ? 1 : 2;

  return (
    <div className="space-y-8">
      <Brand light={false} />
      <ol className="flex gap-2" aria-label="Onboarding progress">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            aria-current={i === step ? "step" : undefined}
            className={`flex-1 border-t-2 pt-2 text-xs tracking-wide ${
              i < step ? "border-gold text-sumi/60" : i === step ? "border-vermillion font-semibold" : "border-sumi/20 text-sumi/40"
            }`}
          >
            {i + 1}. {s.title}
          </li>
        ))}
      </ol>
      <div>
        <h1 className="text-2xl font-semibold">{STEPS[step].title}</h1>
        <p className="mt-1 text-sumi/70">{STEPS[step].body}</p>
      </div>
      {step === 0 && <GroupPanel userId={userId} onChanged={status.reload} />}
      {step === 1 && <InterestPicker userId={userId} onSaved={status.reload} />}
      {step === 2 && <ActivityBoard userId={userId} onChanged={status.reload} />}
    </div>
  );
}
