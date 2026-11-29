import type { OnboardingStatus } from "@/types/onboarding";
import { listActivities } from "./activities";
import { listGroups } from "./groups";
import { getProfile } from "./profiles";

export async function getOnboardingStatus(userId: string): Promise<OnboardingStatus> {
  const [groups, profile, activities] = await Promise.all([
    listGroups(userId),
    getProfile(userId),
    listActivities(userId),
  ]);
  const hasGroup = groups.some((g) => g.isMember);
  const hasInterests = profile.tags.length > 0;
  const hasActivity = activities.some((a) => a.isParticipant);
  return { hasGroup, hasInterests, hasActivity, complete: hasGroup && hasInterests && hasActivity };
}
