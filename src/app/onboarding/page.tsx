import { AuthGate } from "@/components/AuthGate";
import { OnboardingFlow } from "@/components/OnboardingFlow";

export default function OnboardingPage() {
  return (
    <AuthGate>
      <main className="mx-auto max-w-3xl px-5 py-12">
        <OnboardingFlow />
      </main>
    </AuthGate>
  );
}
