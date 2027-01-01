import {writeFile,readFile} from 'node:fs/promises';
import {stationRows,AREA_NAMES} from '../lib/demo-data';
const quote=(value:string)=>"'"+value.replaceAll("'","''")+"'";
const rows=stationRows();
let sql='-- Canonical Truc demo stations; original timestamps, never refreshed to now.\nbegin;\n';
for(const row of rows){
  sql+='insert into public.areas(id,name) values ('+quote(row.areaId)+','+quote(AREA_NAMES[row.areaId])+') on conflict(id) do update set name=excluded.name;\n';
  sql+='insert into public.stations(id,area_id,name,latitude,longitude,source) values ('+[quote(row.id),quote(row.areaId),quote(row.name),row.lat,row.lon,quote('simulation')].join(',')+') on conflict(id) do update set area_id=excluded.area_id,name=excluded.name,latitude=excluded.latitude,longitude=excluded.longitude;\n';
  sql+='insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method) select '+[quote(row.id),quote(row.observedAt)+'::timestamptz',row.intervalSeconds,row.laeqDba,row.maxDba,quote('simulation'),quote(row.quality),quote(row.method)].join(',')+' where not exists(select 1 from public.measurements where station_id='+quote(row.id)+' and observed_at='+quote(row.observedAt)+'::timestamptz);\n';
}
const original=await readFile(new URL('../../LamVc/supabase/migrations/001_quietsky.sql',import.meta.url),'utf8');
const start=original.indexOf('create function private.guard_reflection()');
const end=original.indexOf('create trigger guard_reflection',start);
if(start<0||end<0)throw new Error('Missing original reflection guard');
sql+=original.slice(start,end).replace('create function','create or replace function').replace('where s.area_id=new.area_id order by',"where s.area_id=new.area_id and (s.id like 'ST-LT-%' or s.area_id='long-phuoc') order by");
sql+='commit;\n';
await writeFile(new URL('../../LamVc/supabase/migrations/002_integrated_demo.sql',import.meta.url),sql);
