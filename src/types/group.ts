export interface Group {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  memberCount: number;
  isMember: boolean;
}

export interface NewGroup {
  name: string;
  description: string;
}
