import { timeAgo } from "@/lib/time";
import type { ContentItem, ContentSource } from "@/types/feed";

const SOURCE_LABEL: Record<ContentSource, string> = {
  platform: "Platform",
  discord: "Discord",
  x: "X",
};

export function FeedCard({ item }: { item: ContentItem }) {
  return (
    <article className="panel">
      <div className="flex items-center justify-between gap-3 text-xs text-sumi/60">
        <span className="font-semibold text-sumi">{item.authorName}</span>
        <span className="flex items-center gap-2">
          <span className="rounded-sm border border-gold/60 px-1.5 py-0.5 tracking-widest uppercase">
            {SOURCE_LABEL[item.source]}
          </span>
          <time dateTime={item.createdAt}>{timeAgo(item.createdAt)}</time>
        </span>
      </div>
      <p className="mt-3 leading-relaxed">{item.body}</p>
      {item.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {item.tags.map((t) => <li key={t.id} className="chip">{t.name}</li>)}
        </ul>
      )}
      {item.url && (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-vermillion underline">
          Open original
        </a>
      )}
    </article>
  );
}
