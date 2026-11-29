import { SITE } from "@/config/site";

export function Brand({ light = true }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-sm bg-vermillion text-lg text-paper"
      >
        墨
      </span>
      <span className={`text-xl font-semibold tracking-[0.3em] ${light ? "text-paper" : "text-sumi"}`}>
        {SITE.name.toUpperCase()}
      </span>
    </div>
  );
}
