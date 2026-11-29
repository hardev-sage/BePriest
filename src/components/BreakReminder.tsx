import { SITE } from "@/config/site";

interface Props {
  minutes: number;
  onDismiss: () => void;
}

export function BreakReminder({ minutes, onDismiss }: Props) {
  return (
    <aside
      role="status"
      className="fixed right-4 bottom-20 left-4 z-30 mx-auto max-w-md rounded-sm border border-gold bg-paper-soft p-5 shadow-lg md:right-8 md:bottom-8 md:left-auto"
    >
      <p className="font-semibold">Time for a pause</p>
      <p className="mt-1 text-sm text-sumi/70">
        You&apos;ve spent about {minutes} minutes in the feed today. Consider stepping away for tea or a walk.
      </p>
      <button type="button" className="btn btn-ghost mt-4" onClick={onDismiss}>
        Remind me in {SITE.breakSnoozeMinutes} minutes
      </button>
    </aside>
  );
}
