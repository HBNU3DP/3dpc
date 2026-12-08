-- 신규 Supabase 프로젝트는 public 테이블 권한을 API 역할에 자동 부여하지 않는다.
-- 서버(service_role)만 접근한다. anon/authenticated 는 부여하지 않음.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.users, public.posts, public.config to service_role;
