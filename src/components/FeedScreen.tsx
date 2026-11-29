"use client";

import { useAsyncData } from "@/hooks/useAsyncData";
import { useFeedSession } from "@/hooks/useFeedSession";
import type { ContentItem } from "@/types/feed";
import { BreakReminder } from "./BreakReminder";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { FeedList } from "./FeedList";
import { LoadingState } from "./LoadingState";
import { PageHeader } from "./PageHeader";

interface Props {
  title: string;
  subtitle: string;
  fetcher: () => Promise<ContentItem[]>;
  deps: readonly unknown[];
  emptyTitle: string;
  emptyBody: string;
  emptyHref?: string;
  emptyCta?: string;
}

export function FeedScreen({ title, subtitle, fetcher, deps, emptyTitle, emptyBody, emptyHref, emptyCta }: Props) {
  const { data, error, loading, reload } = useAsyncData(fetcher, deps);
  const { seconds, reminderDue, dismiss } = useFeedSession();
  const minutes = Math.floor(seconds / 60);

  return (
    <section>
      <PageHeader title={title} subtitle={subtitle}>
        <p className="mt-2 text-xs text-sumi/50">Time in feed today: {minutes} min</p>
      </PageHeader>
      {loading && <LoadingState label="Gathering today's posts…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState title={emptyTitle} body={emptyBody} href={emptyHref} cta={emptyCta} />
      )}
      {data && data.length > 0 && <FeedList items={data} />}
      {reminderDue && <BreakReminder minutes={minutes} onDismiss={dismiss} />}
    </section>
  );
}
