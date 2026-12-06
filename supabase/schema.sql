-- 마이정치 데이터베이스 스키마 (Supabase / PostgreSQL)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 한 번 실행하세요.

create extension if not exists pgcrypto;

-- ───────── 회원 프로필 ─────────
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  nick text not null,
  points integer not null default 0,
  grade text not null default '일반회원',
  ref_code text unique,
  referred_by text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, nick, ref_code, referred_by)
  values (new.id,
          coalesce(nullif(new.raw_user_meta_data->>'nick', ''), nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1), '회원'),
          lpad((floor(random() * 90000) + 10000)::text, 5, '0') || substr(new.id::text, 1, 3),
          nullif(new.raw_user_meta_data->>'ref_code_used', ''));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false)
$$;

-- 일반 회원이 자기 포인트·등급·관리자 여부를 직접 바꾸지 못하게 막습니다.
create or replace function guard_profile() returns trigger language plpgsql as $$
begin
  if current_setting('app.trusted', true) = '1' or is_admin() then return new; end if;
  new.points := old.points; new.grade := old.grade; new.is_admin := old.is_admin; new.ref_code := old.ref_code;
  return new;
end $$;
drop trigger if exists profiles_guard on profiles;
create trigger profiles_guard before update on profiles for each row execute function guard_profile();

-- ───────── 포인트 ─────────
create table if not exists point_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  delta integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create or replace function add_points(p_user uuid, p_delta integer, p_reason text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform set_config('app.trusted', '1', true);
  update profiles set points = points + p_delta where id = p_user;
  insert into point_ledger (user_id, delta, reason) values (p_user, p_delta, p_reason);
end $$;
revoke all on function add_points(uuid, integer, text) from public, anon, authenticated;

-- 활동 적립: 하루 2,000P 한도, 30초 간격 (한국시간 기준)
create or replace function award_activity(p_user uuid, p_len integer, p_min integer, p_points integer, p_reason text) returns void language plpgsql security definer set search_path = public as $$
declare today_sum integer; last_at timestamptz;
begin
  if p_len < p_min then return; end if;
  select coalesce(sum(delta), 0), max(created_at) into today_sum, last_at from point_ledger
   where user_id = p_user and delta > 0 and reason like '활동%'
     and (created_at at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date;
  if today_sum + p_points > 2000 then return; end if;
  if last_at is not null and now() - last_at < interval '30 seconds' then return; end if;
  perform add_points(p_user, p_points, p_reason);
end $$;
revoke all on function award_activity(uuid, integer, integer, integer, text) from public, anon, authenticated;

-- 글·댓글에 닉네임을 자동으로 채웁니다.
create or replace function set_nick() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.nick := coalesce((select nick from profiles where id = auth.uid()), '회원');
  return new;
end $$;

-- ───────── 게시글·댓글 ─────────
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete set null,
  nick text,
  board text not null,              -- community / itsme / cafe:<카페id>:<게시판>
  head text,
  title text not null check (char_length(title) between 1 and 100),
  body text not null check (char_length(body) between 1 and 20000),
  views integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists posts_board_idx on posts (board, created_at desc);
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete set null,
  nick text,
  post_id text not null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on comments (post_id, created_at);

create or replace function after_post() returns trigger language plpgsql security definer set search_path = public as $$
begin perform award_activity(new.user_id, char_length(regexp_replace(new.body, '\s', '', 'g')), 50, 100, '활동 적립 · 게시글'); return new; end $$;
create or replace function after_comment() returns trigger language plpgsql security definer set search_path = public as $$
begin perform award_activity(new.user_id, char_length(regexp_replace(new.body, '\s', '', 'g')), 15, 50, '활동 적립 · 댓글'); return new; end $$;

drop trigger if exists posts_nick on posts;        create trigger posts_nick before insert on posts for each row execute function set_nick();
drop trigger if exists posts_award on posts;       create trigger posts_award after insert on posts for each row execute function after_post();
drop trigger if exists comments_nick on comments;  create trigger comments_nick before insert on comments for each row execute function set_nick();
drop trigger if exists comments_award on comments; create trigger comments_award after insert on comments for each row execute function after_comment();

-- ───────── 케이지 ─────────
create table if not exists cages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete set null,
  nick text,
  title text not null,
  body text not null,
  fee integer not null,
  minutes integer not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table if not exists cage_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete set null,
  nick text,
  cage_id text not null,
  side text not null check (side in ('left', 'right')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists cage_entries_idx on cage_entries (cage_id, created_at desc);
drop trigger if exists cage_entries_nick on cage_entries;  create trigger cage_entries_nick before insert on cage_entries for each row execute function set_nick();
drop trigger if exists cage_entries_award on cage_entries; create trigger cage_entries_award after insert on cage_entries for each row execute function after_comment();

-- 포인트를 차감하고 케이지를 엽니다. (요금표는 여기서 검증)
create or replace function open_cage(p_title text, p_body text, p_fee integer, p_minutes integer) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); bal integer; new_id uuid;
begin
  if me is null then raise exception '로그인이 필요합니다.'; end if;
  if (p_fee, p_minutes) not in ((50000,30),(60000,36),(70000,42),(80000,48),(90000,54),(100000,60)) then raise exception '잘못된 요금입니다.'; end if;
  select points into bal from profiles where id = me for update;
  if bal < p_fee then raise exception '포인트가 부족합니다.'; end if;
  perform add_points(me, -p_fee, '케이지 개설');
  insert into cages (user_id, nick, title, body, fee, minutes, ends_at)
  values (me, (select nick from profiles where id = me), p_title, p_body, p_fee, p_minutes, now() + make_interval(mins => p_minutes))
  returning id into new_id;
  return new_id;
end $$;

-- ───────── 투표 ─────────
create table if not exists poll_votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  poll_id text not null,
  option_idx integer not null,
  created_at timestamptz not null default now(),
  unique (poll_id, user_id)
);
-- 누가 무엇을 골랐는지는 숨기고 합계만 공개합니다.
create or replace view poll_counts as
  select poll_id, option_idx, count(*)::int as votes, max(created_at) as created_at from poll_votes group by poll_id, option_idx;
grant select on poll_counts to anon, authenticated;

-- ───────── 즐겨찾기·응원 ─────────
create table if not exists favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  kind text not null, target_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, kind, target_id)
);
create table if not exists cheers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  politician_id text not null,
  created_at timestamptz not null default now()
);
create index if not exists cheers_idx on cheers (politician_id);
create table if not exists cheer_lines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete set null,
  nick text,
  politician_id text not null,
  body text not null check (char_length(body) between 1 and 60),
  created_at timestamptz not null default now()
);
drop trigger if exists cheer_lines_nick on cheer_lines; create trigger cheer_lines_nick before insert on cheer_lines for each row execute function set_nick();

-- ───────── 충전 신청 ─────────
create table if not exists charge_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete set null,
  nick text,
  points integer not null,
  amount integer not null,
  depositor text not null,
  status text not null default '입금 확인 대기',
  created_at timestamptz not null default now()
);
create or replace function charge_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.nick := coalesce((select nick from profiles where id = auth.uid()), '회원');
  new.status := '입금 확인 대기';
  if (new.amount, new.points) not in ((10000,100),(30000,300),(50000,500),(100000,1000),(500000,5250),(1000000,11000)) then raise exception '잘못된 충전 상품입니다.'; end if;
  return new;
end $$;
create or replace function charge_paid() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.status = '입금 확인 대기' and new.status = '지급 완료' then perform add_points(new.user_id, new.points, '충전'); end if;
  if old.status <> '입금 확인 대기' then new.status := old.status; end if;  -- 이미 처리된 건은 다시 못 바꿉니다
  return new;
end $$;
drop trigger if exists charge_guard_t on charge_requests; create trigger charge_guard_t before insert on charge_requests for each row execute function charge_guard();
drop trigger if exists charge_paid_t on charge_requests;  create trigger charge_paid_t before update on charge_requests for each row execute function charge_paid();

-- ───────── 접수형 게시판 ─────────
create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  title text not null, body text not null, is_private boolean not null default false,
  status text not null default '접수', created_at timestamptz not null default now()
);
create table if not exists politician_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  status text not null default '접수', created_at timestamptz not null default now()
);
create table if not exists partner_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null, tel text not null, intro text not null,
  created_at timestamptz not null default now()
);

-- ───────── 대나무숲 (익명) ─────────
create table if not exists bamboo (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now()
);
-- 매일 자정(한국시간) 전체 삭제: Database > Extensions 에서 pg_cron 을 켠 뒤 아래 한 줄을 실행하세요.
-- select cron.schedule('bamboo-reset', '0 15 * * *', 'delete from bamboo');

-- ───────── 카페 ─────────
create table if not exists cafes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete set null,
  nick text,
  name text not null check (char_length(name) between 1 and 40),
  intro text, topic text, open_scope text not null default '공개', join_type text not null default '자유가입',
  rule text, color text, boards text,
  created_at timestamptz not null default now()
);
drop trigger if exists cafes_nick on cafes; create trigger cafes_nick before insert on cafes for each row execute function set_nick();
create table if not exists cafe_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  cafe_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, cafe_id)
);

-- ───────── 접근 권한 (RLS) ─────────
alter table profiles enable row level security;
alter table point_ledger enable row level security;
alter table posts enable row level security;
alter table comments enable row level security;
alter table cages enable row level security;
alter table cage_entries enable row level security;
alter table poll_votes enable row level security;
alter table favorites enable row level security;
alter table cheers enable row level security;
alter table cheer_lines enable row level security;
alter table charge_requests enable row level security;
alter table inquiries enable row level security;
alter table politician_requests enable row level security;
alter table partner_applications enable row level security;
alter table bamboo enable row level security;
alter table cafes enable row level security;
alter table cafe_members enable row level security;

do $$ declare t text; begin
  -- 누구나 읽고, 로그인한 회원이 쓰고, 본인·관리자만 지우는 공개 게시물
  foreach t in array array['posts','comments','cage_entries','cheer_lines','cafes'] loop
    execute format('drop policy if exists "read all" on %I; create policy "read all" on %I for select using (true);', t, t);
    execute format('drop policy if exists "insert auth" on %I; create policy "insert auth" on %I for insert to authenticated with check (true);', t, t);
    execute format('drop policy if exists "delete own" on %I; create policy "delete own" on %I for delete to authenticated using (user_id = auth.uid() or is_admin());', t, t);
  end loop;
  -- 본인 것만 보고 쓰는 개인 기록
  foreach t in array array['poll_votes','favorites','cafe_members'] loop
    execute format('drop policy if exists "own select" on %I; create policy "own select" on %I for select to authenticated using (user_id = auth.uid());', t, t);
    execute format('drop policy if exists "own insert" on %I; create policy "own insert" on %I for insert to authenticated with check (user_id = auth.uid());', t, t);
    execute format('drop policy if exists "own delete" on %I; create policy "own delete" on %I for delete to authenticated using (user_id = auth.uid());', t, t);
  end loop;
end $$;

drop policy if exists "members public" on cafe_members; create policy "members public" on cafe_members for select using (true);

drop policy if exists "profiles read" on profiles;   create policy "profiles read" on profiles for select using (id = auth.uid() or is_admin());
drop policy if exists "profiles update" on profiles; create policy "profiles update" on profiles for update to authenticated using (id = auth.uid() or is_admin());

drop policy if exists "ledger own" on point_ledger; create policy "ledger own" on point_ledger for select to authenticated using (user_id = auth.uid() or is_admin());

drop policy if exists "cages read" on cages; create policy "cages read" on cages for select using (true);  -- 개설은 open_cage 함수로만

drop policy if exists "cheers read" on cheers;   create policy "cheers read" on cheers for select using (true);
drop policy if exists "cheers insert" on cheers; create policy "cheers insert" on cheers for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "charge select" on charge_requests; create policy "charge select" on charge_requests for select to authenticated using (user_id = auth.uid() or is_admin());
drop policy if exists "charge insert" on charge_requests; create policy "charge insert" on charge_requests for insert to authenticated with check (true);
drop policy if exists "charge admin" on charge_requests;  create policy "charge admin" on charge_requests for update to authenticated using (is_admin());

drop policy if exists "inq select" on inquiries; create policy "inq select" on inquiries for select using (not is_private or user_id = auth.uid() or is_admin());
drop policy if exists "inq insert" on inquiries; create policy "inq insert" on inquiries for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "req select" on politician_requests; create policy "req select" on politician_requests for select using (true);
drop policy if exists "req insert" on politician_requests; create policy "req insert" on politician_requests for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "req admin" on politician_requests;  create policy "req admin" on politician_requests for update to authenticated using (is_admin());

drop policy if exists "partner insert" on partner_applications; create policy "partner insert" on partner_applications for insert with check (true);
drop policy if exists "partner admin" on partner_applications;  create policy "partner admin" on partner_applications for select to authenticated using (is_admin());

drop policy if exists "bamboo read" on bamboo;   create policy "bamboo read" on bamboo for select using (true);
drop policy if exists "bamboo insert" on bamboo; create policy "bamboo insert" on bamboo for insert with check (true);

-- ───────── 첫 관리자 지정 ─────────
-- 가입한 뒤 본인 이메일로 한 번 실행하세요.
-- select set_config('app.trusted','1',false); update profiles set is_admin = true where id = (select id from auth.users where email = '내이메일@example.com');
