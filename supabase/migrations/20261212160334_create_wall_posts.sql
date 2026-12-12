create table public.posts (
    id uuid primary key default gen_random_uuid(),
    submission_id uuid not null unique,
    author_name text not null check (char_length(btrim(author_name)) between 1 and 50),
    body text not null check (char_length(btrim(body)) between 1 and 280),
    image_path text,
    created_at timestamptz not null default now()
);

create index posts_created_idx on public.posts (created_at desc, id desc);

alter table public.posts enable row level security;

grant
select
    on public.posts to anon,
    authenticated;

create policy "Anyone can read posts" on public.posts for
select
    to anon,
    authenticated using (true);

insert into
    storage.buckets (
        id,
        name,
        public,
        file_size_limit,
        allowed_mime_types
    )
values
    (
        'wall-post-images',
        'wall-post-images',
        true,
        5242880,
        array['image/jpeg', 'image/png', 'image/webp']
    )
on conflict (id) do nothing;

alter publication supabase_realtime
add table public.posts;

create table public.wall_rate_limits (
    visitor_hash text primary key,
    window_started timestamptz not null default now(),
    attempts int not null default 1
);

alter table public.wall_rate_limits enable row level security;

create function public.wall_rate_limit (visitor text) returns boolean language plpgsql security invoker
set
    search_path = '' as $$
declare
    n int;
begin
    insert into public.wall_rate_limits (visitor_hash, window_started, attempts)
    values (visitor, now(), 1)
    on conflict (visitor_hash) do update set
        window_started = case when public.wall_rate_limits.window_started < now() - interval '1 minute' then now() else public.wall_rate_limits.window_started end,
        attempts = case when public.wall_rate_limits.window_started < now() - interval '1 minute' then 1 else public.wall_rate_limits.attempts + 1 end
    returning attempts into n;
    return n <= 5;
end;
$$;

revoke all on function public.wall_rate_limit (text)
from
    public,
    anon,
    authenticated;

grant
execute on function public.wall_rate_limit (text) to service_role;
