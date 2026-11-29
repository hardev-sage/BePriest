export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-4 py-20 text-sumi/60">
      <span aria-hidden="true" className="h-10 w-10 animate-pulse rounded-full border border-sumi/40 bg-sumi/10" />
      <p className="text-sm tracking-widest">{label}</p>
    </div>
  );
}
