import type { Activity, ActivityStatus } from "@/types/activity";

export function activityStatus(
  activity: Pick<Activity, "startsAt" | "endsAt">,
  now = Date.now(),
): ActivityStatus {
  if (Date.parse(activity.startsAt) > now) return "upcoming";
  if (activity.endsAt && Date.parse(activity.endsAt) <= now) return "ended";
  return "active";
}

export function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(iso),
  );
}

export function timeAgo(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/** Value format required by <input type="datetime-local">. */
export function toLocalInputValue(date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}`;
}
