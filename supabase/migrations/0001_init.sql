-- DynamoDB(Users/Posts/Config) -> Supabase. data 에 DynamoDB 아이템 전체(camelCase)를 넣고,
-- 추출 컬럼(user_id, email, role, post_id, type, publish_status, author_id, created_at, updated_at)은 data 와 항상 동기화한다.

create table public.users (
  user_id text primary key,
  email text not null unique,
  role text,
  data jsonb not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table public.posts (
  post_id text primary key,
  type text not null,
  publish_status text,
  author_id text,
  data jsonb not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create index posts_type_created_at_idx on public.posts (type, created_at desc);
create index posts_type_publish_status_idx on public.posts (type, publish_status);

create table public.config (
  config_key text primary key,
  data jsonb not null,
  updated_at timestamptz not null
);

-- 정책 없이 RLS 만 켠다: anon/authenticated 는 접근 불가, 서버는 service_role 키로만 접근(RLS 우회).
alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.config enable row level security;

-- 조회수 원자적 증가 (기존 DynamoDB: SET viewCount = if_not_exists(viewCount, 0) + 1, updatedAt 은 건드리지 않음)
create or replace function public.increment_post_view_count(p_post_id text)
returns jsonb
language sql
as $$
  update public.posts
  set data = jsonb_set(data, '{viewCount}', to_jsonb(coalesce((data->>'viewCount')::numeric, 0) + 1))
  where post_id = p_post_id
  returning data;
$$;

revoke all on function public.increment_post_view_count(text) from public, anon, authenticated;
grant execute on function public.increment_post_view_count(text) to service_role;
