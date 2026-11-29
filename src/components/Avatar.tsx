interface Props {
  name: string;
  url: string | null;
  size?: number;
}

export function Avatar({ name, url, size = 40 }: Props) {
  const style = { width: size, height: size };
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" style={style} className="rounded-full border border-gold/40 object-cover" />;
  }
  return (
    <span
      aria-hidden="true"
      style={style}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-ink text-sm text-paper"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
