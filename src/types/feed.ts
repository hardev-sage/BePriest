import type { Tag } from "./tag";

export type ContentSource = "platform" | "discord" | "x";

/** Normalized content object. The UI never branches on where an item came from. */
export interface ContentItem {
  id: string;
  source: ContentSource;
  authorId: string | null;
  authorName: string;
  body: string;
  url: string | null;
  tags: Tag[];
  createdAt: string;
}
