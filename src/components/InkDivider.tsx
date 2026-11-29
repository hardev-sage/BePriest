export function InkDivider({ centered = false }: { centered?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`h-[3px] rounded-full opacity-70 ${centered ? "mx-auto w-40" : "w-24"}`}
      style={{
        background: centered
          ? "linear-gradient(90deg, transparent, #1c1b1a, transparent)"
          : "linear-gradient(90deg, #1c1b1a, transparent)",
      }}
    />
  );
}
