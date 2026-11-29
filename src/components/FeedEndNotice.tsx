import { InkDivider } from "./InkDivider";

export function FeedEndNotice() {
  return (
    <div role="status" className="py-14 text-center">
      <InkDivider centered />
      <p className="mt-8 text-lg font-semibold">You&apos;ve reached the end of today&apos;s feed.</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-sumi/70">
        There is nothing more until tomorrow. A good moment to step away.
      </p>
    </div>
  );
}
