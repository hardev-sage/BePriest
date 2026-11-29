import Link from "next/link";
import { InkDivider } from "./InkDivider";

interface Props {
  title: string;
  body: string;
  href?: string;
  cta?: string;
}

export function EmptyState({ title, body, href, cta }: Props) {
  return (
    <div className="px-4 py-16 text-center">
      <InkDivider centered />
      <h2 className="mt-8 text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-sumi/70">{body}</p>
      {href && cta && (
        <Link href={href} className="btn btn-ink mt-6">
          {cta}
        </Link>
      )}
    </div>
  );
}
