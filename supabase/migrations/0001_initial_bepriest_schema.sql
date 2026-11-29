create extension if not exists "pgcrypto";

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tags / interests
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table public.user_tags (
  user_id uuid not null references public.profiles(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, tag_id)
);

-- Groups
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

-- Activities
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  group_id uuid not null references public.groups(id) on delete cascade,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.activity_tags (
  activity_id uuid not null references public.activities(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (activity_id, tag_id)
);

create table public.activity_participants (
  activity_id uuid not null references public.activities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (activity_id, user_id)
);

-- Following
create table public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  followee_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  constraint follows_no_self_follow check (follower_id <> followee_id)
);

-- Feed content
create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('platform', 'discord', 'x')),
  author_id uuid references public.profiles(id) on delete set null,
  author_name text,
  body text,
  url text,
  created_at timestamptz not null default now()
);

create table public.content_tags (
  content_id uuid not null references public.content_items(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (content_id, tag_id)
);

-- Indexes
create index idx_profiles_username
  on public.profiles(username);

create index idx_user_tags_user_id
  on public.user_tags(user_id);

create index idx_user_tags_tag_id
  on public.user_tags(tag_id);

create index idx_groups_owner_id
  on public.groups(owner_id);

create index idx_group_members_user_id
  on public.group_members(user_id);

create index idx_activities_group_id
  on public.activities(group_id);

create index idx_activities_creator_id
  on public.activities(creator_id);

create index idx_activities_starts_at
  on public.activities(starts_at);

create index idx_activity_tags_tag_id
  on public.activity_tags(tag_id);

create index idx_activity_participants_user_id
  on public.activity_participants(user_id);

create index idx_follows_followee_id
  on public.follows(followee_id);

create index idx_content_items_author_id
  on public.content_items(author_id);

create index idx_content_items_created_at
  on public.content_items(created_at desc);

create index idx_content_tags_tag_id
  on public.content_tags(tag_id);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.tags enable row level security;
alter table public.user_tags enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.activities enable row level security;
alter table public.activity_tags enable row level security;
alter table public.activity_participants enable row level security;
alter table public.follows enable row level security;
alter table public.content_items enable row level security;
alter table public.content_tags enable row level security;

-- Profiles
create policy "Profiles are publicly readable"
on public.profiles
for select
to authenticated
using (true);

create policy "Users can create their own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Tags
create policy "Authenticated users can read tags"
on public.tags
for select
to authenticated
using (true);

-- User tags
create policy "Users can read user tags"
on public.user_tags
for select
to authenticated
using (true);

create policy "Users can manage their own tags"
on public.user_tags
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can delete their own tags"
on public.user_tags
for delete
to authenticated
using (auth.uid() = user_id);

-- Groups
create policy "Authenticated users can read groups"
on public.groups
for select
to authenticated
using (true);

create policy "Users can create groups"
on public.groups
for insert
to authenticated
with check (auth.uid() = owner_id);

create policy "Owners can update groups"
on public.groups
for update
to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Owners can delete groups"
on public.groups
for delete
to authenticated
using (auth.uid() = owner_id);

-- Group members
create policy "Authenticated users can read group members"
on public.group_members
for select
to authenticated
using (true);

create policy "Users can join groups"
on public.group_members
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can leave groups"
on public.group_members
for delete
to authenticated
using (auth.uid() = user_id);

-- Activities
create policy "Authenticated users can read activities"
on public.activities
for select
to authenticated
using (true);

create policy "Users can create activities"
on public.activities
for insert
to authenticated
with check (auth.uid() = creator_id);

create policy "Creators can update activities"
on public.activities
for update
to authenticated
using (auth.uid() = creator_id)
with check (auth.uid() = creator_id);

create policy "Creators can delete activities"
on public.activities
for delete
to authenticated
using (auth.uid() = creator_id);

-- Activity tags
create policy "Authenticated users can read activity tags"
on public.activity_tags
for select
to authenticated
using (true);

create policy "Activity creators can add tags"
on public.activity_tags
for insert
to authenticated
with check (
  exists (
    select 1
    from public.activities
    where id = activity_id
      and creator_id = auth.uid()
  )
);

create policy "Activity creators can remove tags"
on public.activity_tags
for delete
to authenticated
using (
  exists (
    select 1
    from public.activities
    where id = activity_id
      and creator_id = auth.uid()
  )
);

-- Activity participants
create policy "Authenticated users can read participants"
on public.activity_participants
for select
to authenticated
using (true);

create policy "Users can join activities"
on public.activity_participants
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can leave activities"
on public.activity_participants
for delete
to authenticated
using (auth.uid() = user_id);

-- Follows
create policy "Authenticated users can read follows"
on public.follows
for select
to authenticated
using (true);

create policy "Users can follow others"
on public.follows
for insert
to authenticated
with check (auth.uid() = follower_id);

create policy "Users can unfollow others"
on public.follows
for delete
to authenticated
using (auth.uid() = follower_id);

-- Content
create policy "Authenticated users can read content"
on public.content_items
for select
to authenticated
using (true);

create policy "Authenticated users can read content tags"
on public.content_tags
for select
to authenticated
using (true);

-- Seed initial tags
insert into public.tags (name)
values
  ('Guitar'),
  ('Music'),
  ('Computer Science'),
  ('Data Science'),
  ('Programming'),
  ('Game Development'),
  ('Godot'),
  ('Art'),
  ('Photography'),
  ('Gaming'),
  ('Writing'),
  ('Japanese')
on conflict (name) do nothing;
