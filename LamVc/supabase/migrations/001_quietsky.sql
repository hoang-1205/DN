-- Run once on a fresh Supabase project. No password or service key is stored here.
begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.areas(id text primary key, name text not null);
insert into public.areas values ('binh-son','Bình Sơn'),('long-phuoc','Long Phước'),('loc-an','Lộc An');
create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check(char_length(display_name) between 1 and 80),
  area_id text not null references public.areas,
  account_type text not null check(account_type in ('resident','school')),
  created_at timestamptz not null default now()
);
create function private.create_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,display_name,area_id,account_type) values(
    new.id,left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''),'Người dùng'),80),
    case when exists(select 1 from public.areas where id=new.raw_user_meta_data->>'area_id') then new.raw_user_meta_data->>'area_id' else 'binh-son' end,
    case when new.raw_user_meta_data->>'account_type'='school' then 'school' else 'resident' end
  ); return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.create_profile();

create table public.homes(
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null check(char_length(name) between 1 and 80), area_id text not null references public.areas,
 home jsonb not null check(jsonb_typeof(home)='object' and octet_length(home::text)<=16000),
 source text not null check(source in ('simulation','manual')), schema_version integer not null default 1 check(schema_version=1),
 created_at timestamptz not null default now()
);
-- Future readings: no device endpoint and no client writes in this release.
create table public.stations(
 id text primary key,area_id text not null references public.areas,name text not null,
 latitude double precision not null,longitude double precision not null,source text not null check(source='simulation')
);
insert into public.stations values
 ('demo-1','binh-son','Trạm mẫu Bình Sơn',10.80,107.00,'simulation'),
 ('demo-2','long-phuoc','Trạm mẫu Long Phước',10.75,106.97,'simulation'),
 ('demo-3','loc-an','Trạm mẫu Lộc An',10.78,106.94,'simulation');
create table public.measurements(
 id bigint generated always as identity primary key,station_id text not null references public.stations,
 observed_at timestamptz not null,interval_seconds integer not null check(interval_seconds>0),
 laeq_dba numeric not null check(laeq_dba between 0 and 140),max_dba numeric not null check(max_dba between laeq_dba and 160),
 source text not null check(source in ('simulation','measurement')),
 quality text not null check(quality in ('valid','rain','wind','missing')),method text not null
);
insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method) values
 ('demo-1',now(),60,61.2,74.1,'simulation','valid','Kịch bản mẫu'),
 ('demo-2',now(),60,53.8,65.3,'simulation','valid','Kịch bản mẫu'),
 ('demo-3',now()-interval '7 minutes',60,68.4,79.2,'simulation','missing','Kịch bản mất kết nối');
create index on public.measurements(station_id,observed_at desc);

create table public.reflections(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,
 area_id text not null references public.areas,occurred_at timestamptz not null,
 annoyance integer not null check(annoyance between 1 and 5),content text not null check(char_length(trim(content)) between 10 and 1000),
 attach_context boolean not null default false,station_snapshot jsonb,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 source text not null default 'subjective' check(source='subjective'),created_at timestamptz not null default now()
);
create index on public.reflections(user_id,created_at desc);
create index on public.reflections(area_id,status);
create table private.daily_quota(user_id uuid references auth.users on delete cascade,day date,used integer not null check(used between 1 and 5),primary key(user_id,day));
create function private.guard_reflection() returns trigger language plpgsql security definer set search_path='' as $$
declare quota integer;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'AUTH_REQUIRED' using errcode='42501'; end if;
 if new.occurred_at>now()+interval '1 minute' or new.occurred_at<now()-interval '30 days' then raise exception 'INVALID_TIME' using errcode='22023'; end if;
 -- Atomic upsert serializes concurrent submissions, including direct Data API calls.
 insert into private.daily_quota(user_id,day,used) values(auth.uid(),(now() at time zone 'Asia/Ho_Chi_Minh')::date,1)
 on conflict(user_id,day) do update set used=private.daily_quota.used+1 where private.daily_quota.used<5
 returning used into quota;
 if quota is null then raise exception 'DAILY_LIMIT' using errcode='P0001'; end if;
 new.created_at=now();new.status='pending';new.source='subjective';new.station_snapshot=null;
 if new.attach_context then
   select jsonb_build_object('stationId',s.id,'areaId',s.area_id,'observedAt',m.observed_at,'laeqDba',m.laeq_dba,'maxDba',m.max_dba,'source',m.source,'quality',m.quality,'status',case when m.observed_at<now()-interval '5 minutes' then 'offline' else 'online' end,'selection','Trạm đại diện khu vực, không định vị nhà')
   into new.station_snapshot from public.stations s join public.measurements m on m.station_id=s.id
   where s.area_id=new.area_id order by m.observed_at desc limit 1;
 end if;
 return new;
end $$;
create trigger guard_reflection before insert on public.reflections for each row execute function private.guard_reflection();

-- Only approved counts; no names, addresses, free text, timestamps of individual reports.
create table public.reflection_summary(area_id text primary key references public.areas,total bigint not null,updated_at timestamptz not null);
create function private.refresh_summary() returns trigger language plpgsql security definer set search_path='' as $$
begin
 -- Serialize aggregation to avoid concurrent moderation leaving a stale count.
 perform pg_advisory_xact_lock(360360);
 delete from public.reflection_summary where true;
 insert into public.reflection_summary
 select area_id,count(*),now() from public.reflections where status='approved'
 group by area_id having count(distinct user_id)>=3;
 return null;
end $$;
create trigger refresh_summary after insert or update or delete on public.reflections for each statement execute function private.refresh_summary();

alter table public.areas enable row level security;
alter table public.profiles enable row level security;
alter table public.homes enable row level security;
alter table public.stations enable row level security;
alter table public.measurements enable row level security;
alter table public.reflections enable row level security;
alter table public.reflection_summary enable row level security;
alter table private.daily_quota enable row level security;

revoke all on public.areas,public.profiles,public.homes,public.stations,public.measurements,public.reflections,public.reflection_summary from anon,authenticated;
grant select on public.areas,public.stations,public.measurements,public.reflection_summary to anon,authenticated;
grant select on public.profiles,public.homes,public.reflections to authenticated;
grant insert(user_id,name,area_id,home,source,schema_version) on public.homes to authenticated;
grant delete on public.homes to authenticated;
grant update(display_name,area_id,account_type) on public.profiles to authenticated;
grant insert(user_id,area_id,occurred_at,annoyance,content,attach_context) on public.reflections to authenticated;

create policy areas_read on public.areas for select to anon,authenticated using(true);
create policy stations_read on public.stations for select to anon,authenticated using(true);
create policy measurements_read on public.measurements for select to anon,authenticated using(source='simulation');
create policy summary_read on public.reflection_summary for select to anon,authenticated using(true);
create policy profiles_own_read on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profiles_own_update on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy homes_own_read on public.homes for select to authenticated using(user_id=(select auth.uid()));
create policy homes_own_insert on public.homes for insert to authenticated with check(user_id=(select auth.uid()));
create policy homes_own_delete on public.homes for delete to authenticated using(user_id=(select auth.uid()));
create policy reflections_own_read on public.reflections for select to authenticated using(user_id=(select auth.uid()));
create policy reflections_own_insert on public.reflections for insert to authenticated with check(user_id=(select auth.uid()) and status='pending');
revoke all on all functions in schema private from public,anon,authenticated;
revoke all on all tables in schema private from public,anon,authenticated;
commit;
