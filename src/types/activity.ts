import type { Tag } from "./tag";

export type ActivityStatus = "active" | "upcoming" | "ended";

export interface Activity {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  groupId: string;
  groupName: string;
  tags: Tag[];
  startsAt: string;
  endsAt: string | null;
  participantCount: number;
  isParticipant: boolean;
}

export interface NewActivity {
  title: string;
  description: string;
  groupId: string;
  tagIds: string[];
  startsAt: string;
  endsAt: string | null;
}
