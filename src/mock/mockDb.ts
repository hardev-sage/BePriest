import type { Tag } from "@/types/tag";
import type { PersonSummary } from "@/types/profile";
import type { ContentItem, ContentSource } from "@/types/feed";

/** In-memory stand-in for Supabase. Only imported by services when isMockMode is true. */

export const MOCK_USER_ID = "demo-user";

const slugOf = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const hoursFromNow = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();

const tags: Tag[] = [
  "Guitar", "Music", "Computer Science", "Data Science", "Godot", "Game Development",
  "Programming", "Ink Painting", "Calligraphy", "Photography", "Hiking", "Tea",
].map((name) => ({ id: slugOf(name), name, slug: slugOf(name) }));

const pick = (...names: string[]) => tags.filter((t) => names.includes(t.name));

const people: PersonSummary[] = [
  ["p-hana", "hana", "Hana"],
  ["p-ren", "ren", "Ren"],
  ["p-kaito", "kaito", "Kaito"],
  ["p-mio", "mio", "Mio"],
].map(([id, username, displayName]) => ({ id, username, displayName, avatarUrl: null }));

const me = {
  id: MOCK_USER_ID,
  username: "demo",
  displayName: "Demo Traveller",
  avatarUrl: null as string | null,
  bio: "",
};

interface MockGroup {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  members: Set<string>;
}

interface MockActivity {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  groupId: string;
  tags: Tag[];
  startsAt: string;
  endsAt: string | null;
  participants: Set<string>;
}

const groups: MockGroup[] = [
  { id: "g-makers", name: "Quiet Makers", description: "Musicians and craftspeople sharing slow work.", ownerId: "p-hana", members: new Set(["p-hana", "p-mio"]) },
  { id: "g-coders", name: "Late Night Coders", description: "Small projects, honest debugging.", ownerId: "p-ren", members: new Set(["p-ren", "p-kaito"]) },
  { id: "g-sumi", name: "Sumi-e Circle", description: "Ink painting and calligraphy practice.", ownerId: "p-mio", members: new Set(["p-mio", "p-hana"]) },
];

const activities: MockActivity[] = [
  { id: "a-godot", title: "Build a Godot Game", description: "Prototype a small platformer together.", creatorId: "p-ren", groupId: "g-coders", tags: pick("Godot", "Game Development", "Programming"), startsAt: hoursAgo(2), endsAt: hoursFromNow(6), participants: new Set(["p-ren"]) },
  { id: "a-guitar", title: "Guitar Practice", description: "Slow blues, shared tabs.", creatorId: "p-hana", groupId: "g-makers", tags: pick("Guitar", "Music"), startsAt: hoursFromNow(3), endsAt: hoursFromNow(4), participants: new Set(["p-hana"]) },
  { id: "a-ink", title: "Morning Ink Study", description: "Bamboo and plum, ten strokes each.", creatorId: "p-mio", groupId: "g-sumi", tags: pick("Ink Painting", "Calligraphy"), startsAt: hoursAgo(30), endsAt: hoursAgo(28), participants: new Set(["p-mio"]) },
];

type Seed = [string, ContentSource, string | null, string, string, string[], number];

const contentSeeds: Seed[] = [
  ["c1", "platform", "p-hana", "Hana", "Day 12 of fingerstyle. The thumb finally stopped fighting the melody.", ["Guitar", "Music"], 1],
  ["c2", "discord", null, "Late Night Coders · #share", "Weekly thread: what a 'quick refactor' really means.", ["Programming", "Computer Science"], 2],
  ["c3", "x", null, "@gamedev_notes", "Prototype your core loop in a day before drawing a single sprite.", ["Godot", "Game Development"], 3],
  ["c4", "platform", "p-ren", "Ren", "Gradient descent explained with a hill and a fog. Sketch attached.", ["Data Science", "Computer Science"], 4],
  ["c5", "x", null, "@sumi_daily", "Grinding ink is a meditation. Ten minutes before the brush changes everything.", ["Ink Painting", "Calligraphy"], 5],
  ["c6", "platform", "p-mio", "Mio", "A quiet ridge trail before sunrise. Mist in every valley.", ["Hiking", "Photography"], 6],
  ["c7", "discord", null, "Late Night Coders · #show-and-tell", "Shipped a tiny CLI that sorts my bookmarks by mood.", ["Programming"], 8],
  ["c8", "platform", "p-kaito", "Kaito", "Sencha at 4pm, no phone. Recommended before a stubborn bug.", ["Tea"], 9],
  ["c9", "x", null, "@theory_notes", "Big-O describes growth, not how fast it runs on your laptop today.", ["Computer Science"], 12],
  ["c10", "platform", "p-hana", "Hana", "Chord shapes for a slow blues in E. Tabs in the thread.", ["Guitar", "Music"], 14],
  ["c11", "discord", null, "Sumi-e Circle · #critique", "Critique of the week: leave more of the paper alone.", ["Ink Painting"], 20],
  ["c12", "platform", "p-ren", "Ren", "Visualizing a messy dataset with three honest charts.", ["Data Science"], 26],
];

const content: ContentItem[] = contentSeeds.map(([id, source, authorId, authorName, body, tagNames, h]) => ({
  id, source, authorId, authorName, body, url: null, tags: pick(...tagNames), createdAt: hoursAgo(h),
}));

export function resolvePeople(ids: Iterable<string>): PersonSummary[] {
  const everyone: PersonSummary[] = [...people, { ...me }];
  return [...ids].flatMap((id) => everyone.filter((p) => p.id === id));
}

export const mockDb = {
  tags,
  me,
  myTagIds: new Set<string>(),
  people,
  groups,
  activities,
  following: new Set<string>(),
  content,
};
