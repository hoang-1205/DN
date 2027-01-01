-- Canonical Truc demo stations; original timestamps, never refreshed to now.
begin;
insert into public.areas(id,name) values ('binh-son','Bình Sơn') on conflict(id) do update set name=excluded.name;
insert into public.stations(id,area_id,name,latitude,longitude,source) values ('ST-LT-01','binh-son','Trạm mẫu Bình Sơn – Khu dân cư Bắc',10.8085,107.0182,'simulation') on conflict(id) do update set area_id=excluded.area_id,name=excluded.name,latitude=excluded.latitude,longitude=excluded.longitude;
insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method) select 'ST-LT-01','2026-12-31T23:45:00+07:00'::timestamptz,900,56.7,62.1,'simulation','valid','Kịch bản Trúc ngày 2026-12-31' where not exists(select 1 from public.measurements where station_id='ST-LT-01' and observed_at='2026-12-31T23:45:00+07:00'::timestamptz);
insert into public.areas(id,name) values ('loc-an','Lộc An') on conflict(id) do update set name=excluded.name;
insert into public.stations(id,area_id,name,latitude,longitude,source) values ('ST-LT-02','loc-an','Trạm mẫu Lộc An – Bình Sơn (Cụm trường học)',10.8012,106.9865,'simulation') on conflict(id) do update set area_id=excluded.area_id,name=excluded.name,latitude=excluded.latitude,longitude=excluded.longitude;
insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method) select 'ST-LT-02','2026-12-31T23:45:00+07:00'::timestamptz,900,49.4,58.4,'simulation','valid','Kịch bản Trúc ngày 2026-12-31' where not exists(select 1 from public.measurements where station_id='ST-LT-02' and observed_at='2026-12-31T23:45:00+07:00'::timestamptz);
insert into public.areas(id,name) values ('long-an','Long An') on conflict(id) do update set name=excluded.name;
insert into public.stations(id,area_id,name,latitude,longitude,source) values ('ST-LT-03','long-an','Trạm mẫu Long An – Hành lang phía Tây Nam',10.7426,106.9924,'simulation') on conflict(id) do update set area_id=excluded.area_id,name=excluded.name,latitude=excluded.latitude,longitude=excluded.longitude;
insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method) select 'ST-LT-03','2026-12-31T23:45:00+07:00'::timestamptz,900,54.4,61.2,'simulation','valid','Kịch bản Trúc ngày 2026-12-31' where not exists(select 1 from public.measurements where station_id='ST-LT-03' and observed_at='2026-12-31T23:45:00+07:00'::timestamptz);
insert into public.areas(id,name) values ('cam-duong','Cẩm Đường') on conflict(id) do update set name=excluded.name;
insert into public.stations(id,area_id,name,latitude,longitude,source) values ('ST-LT-04','cam-duong','Trạm mẫu Cẩm Đường – Khu dân cư Đông Bắc',10.7854,107.0718,'simulation') on conflict(id) do update set area_id=excluded.area_id,name=excluded.name,latitude=excluded.latitude,longitude=excluded.longitude;
insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method) select 'ST-LT-04','2026-12-31T23:45:00+07:00'::timestamptz,900,49.5,58.7,'simulation','valid','Kịch bản Trúc ngày 2026-12-31' where not exists(select 1 from public.measurements where station_id='ST-LT-04' and observed_at='2026-12-31T23:45:00+07:00'::timestamptz);
create or replace function private.guard_reflection() returns trigger language plpgsql security definer set search_path='' as $$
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
   where s.area_id=new.area_id and (s.id like 'ST-LT-%' or s.area_id='long-phuoc') order by m.observed_at desc limit 1;
 end if;
 return new;
end $$;
commit;
