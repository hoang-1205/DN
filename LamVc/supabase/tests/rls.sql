-- Run AFTER migration in SQL editor on a disposable test project. Everything rolls back.
begin;
insert into auth.users(id,raw_user_meta_data) values
 ('10000000-0000-0000-0000-000000000001','{"display_name":"Test A"}'),
 ('10000000-0000-0000-0000-000000000002','{"display_name":"Test B"}');
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
do $$ begin
 if (select count(*) from public.profiles)<>1 then raise exception 'FAIL: profile isolation';end if;
end $$;
insert into public.homes(user_id,name,area_id,home,source) values(auth.uid(),'Test A','binh-son','{}','simulation');
do $$ begin
 begin
  insert into public.homes(user_id,name,area_id,home,source) values('10000000-0000-0000-0000-000000000002','Forged','binh-son','{}','simulation');
  raise exception 'FAIL: forged owner accepted';
 exception when insufficient_privilege then null;end;
 for i in 1..5 loop
  insert into public.reflections(user_id,area_id,occurred_at,annoyance,content) values(auth.uid(),'binh-son',now(),3,'Phản ánh kiểm thử riêng tư');
 end loop;
 begin
  insert into public.reflections(user_id,area_id,occurred_at,annoyance,content) values(auth.uid(),'binh-son',now(),3,'Lần thứ sáu phải bị chặn');
  raise exception 'FAIL: quota bypass';
 exception when raise_exception then if sqlerrm<>'DAILY_LIMIT' then raise;end if;end;
 begin
  update public.reflections set status='approved';raise exception 'FAIL: self approval';
 exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',true);
do $$ begin
 if exists(select 1 from public.homes) or exists(select 1 from public.reflections) then raise exception 'FAIL: cross-user read';end if;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform * from public.profiles;raise exception 'FAIL: anon read';exception when insufficient_privilege then null;end;
 begin perform * from public.reflections;raise exception 'FAIL: anon reflection read';exception when insufficient_privilege then null;end;
 if exists(select 1 from public.reflection_summary) then raise exception 'FAIL: pending counts leaked';end if;
end $$;
rollback;
