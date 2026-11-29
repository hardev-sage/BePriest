import type { Tag } from "./tag";

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string;
  tags: Tag[];
}

export interface ProfileUpdate {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string;
}

/** Lightweight person reference used in member, participant and follow lists. */
export interface PersonSummary {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}
