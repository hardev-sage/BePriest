import type { ContentItem } from "@/types/feed";
import { FeedCard } from "./FeedCard";
import { FeedEndNotice } from "./FeedEndNotice";

/** Renders a finite list. There is deliberately no pagination or infinite scroll. */
export function FeedList({ items }: { items: ContentItem[] }) {
  return (
    <div>
      <ol className="space-y-4">
        {items.map((item) => <li key={item.id}><FeedCard item={item} /></li>)}
      </ol>
      <FeedEndNotice />
    </div>
  );
}
