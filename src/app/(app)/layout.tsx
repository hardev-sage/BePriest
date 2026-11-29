import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";
import { OnboardingGuard } from "@/components/OnboardingGuard";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <OnboardingGuard>
        <AppShell>{children}</AppShell>
      </OnboardingGuard>
    </AuthGate>
  );
}
