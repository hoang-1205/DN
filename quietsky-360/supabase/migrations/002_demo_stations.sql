-- Apply after 001_quietsky.sql. Snapshot is simulated, dated 2026-12-31; never relabel as live.
begin;
insert into public.areas(id,name) values
 ('binh-son','Bình Sơn'),
 ('loc-an','Lộc An'),
 ('long-an','Long An'),
 ('cam-duong','Cẩm Đường'),
 ('long-phuoc','Long Phước')
on conflict(id) do update set name=excluded.name;

delete from public.measurements where station_id in ('demo-1','demo-2','demo-3');
delete from public.stations where id in ('demo-1','demo-2','demo-3');
insert into public.stations(id,area_id,name,latitude,longitude,source) values
 ('ST-LT-01','binh-son','Trạm mẫu Bình Sơn – Khu dân cư Bắc',10.8085,107.0182,'simulation'),
 ('ST-LT-02','loc-an','Trạm mẫu Lộc An – Bình Sơn (Cụm trường học)',10.8012,106.9865,'simulation'),
 ('ST-LT-03','long-an','Trạm mẫu Long An – Hành lang phía Tây Nam',10.7426,106.9924,'simulation'),
 ('ST-LT-04','cam-duong','Trạm mẫu Cẩm Đường – Khu dân cư Đông Bắc',10.7854,107.0718,'simulation')
on conflict(id) do update set area_id=excluded.area_id,name=excluded.name,latitude=excluded.latitude,longitude=excluded.longitude;

insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method)
select 'ST-LT-01','2026-12-31T23:45:00+07:00'::timestamptz,900,56.7,62.1,'simulation','valid','QuietSky deterministic demo seed'
where not exists (select 1 from public.measurements where station_id='ST-LT-01' and observed_at='2026-12-31T23:45:00+07:00'::timestamptz);
insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method)
select 'ST-LT-02','2026-12-31T23:45:00+07:00'::timestamptz,900,49.4,58.4,'simulation','valid','QuietSky deterministic demo seed'
where not exists (select 1 from public.measurements where station_id='ST-LT-02' and observed_at='2026-12-31T23:45:00+07:00'::timestamptz);
insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method)
select 'ST-LT-03','2026-12-31T23:45:00+07:00'::timestamptz,900,54.4,61.2,'simulation','valid','QuietSky deterministic demo seed'
where not exists (select 1 from public.measurements where station_id='ST-LT-03' and observed_at='2026-12-31T23:45:00+07:00'::timestamptz);
insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method)
select 'ST-LT-04','2026-12-31T23:45:00+07:00'::timestamptz,900,49.5,58.7,'simulation','valid','QuietSky deterministic demo seed'
where not exists (select 1 from public.measurements where station_id='ST-LT-04' and observed_at='2026-12-31T23:45:00+07:00'::timestamptz);
commit;
