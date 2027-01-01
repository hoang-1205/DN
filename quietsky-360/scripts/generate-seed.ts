import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SIMULATED_STATIONS } from '../../QuietSky-Truc/src/lib/quietsky/data/stations';
import { generateSimulatedNoiseReadings } from '../../QuietSky-Truc/src/lib/quietsky/data/noise-readings';

const quote = (value: string) => `'${value.replaceAll("'", "''")}'`;
const areas = [
  ['binh-son', 'Bình Sơn'], ['loc-an', 'Lộc An'], ['long-an', 'Long An'],
  ['cam-duong', 'Cẩm Đường'], ['long-phuoc', 'Long Phước'],
];
const areaByStation: Record<string, string> = {
  'ST-LT-01': 'binh-son', 'ST-LT-02': 'loc-an',
  'ST-LT-03': 'long-an', 'ST-LT-04': 'cam-duong',
};
const readings = generateSimulatedNoiseReadings(20261231, {referenceEndDate:'2026-12-31', days:30});
const latest = SIMULATED_STATIONS.map(station => {
  const reading = readings.filter(item => item.stationId === station.id).at(-1);
  if (!reading) throw new Error(`Missing reading: ${station.id}`);
  return reading;
});
const sql = `-- Apply after 001_quietsky.sql. Snapshot is simulated, dated 2026-12-31; never relabel as live.
begin;
insert into public.areas(id,name) values
${areas.map(([id,name]) => ` (${quote(id)},${quote(name)})`).join(',\n')}
on conflict(id) do update set name=excluded.name;

delete from public.measurements where station_id in ('demo-1','demo-2','demo-3');
delete from public.stations where id in ('demo-1','demo-2','demo-3');
insert into public.stations(id,area_id,name,latitude,longitude,source) values
${SIMULATED_STATIONS.map(s => ` (${quote(s.id)},${quote(areaByStation[s.id])},${quote(s.name)},${s.latitude},${s.longitude},'simulation')`).join(',\n')}
on conflict(id) do update set area_id=excluded.area_id,name=excluded.name,latitude=excluded.latitude,longitude=excluded.longitude;

${latest.map(r => `insert into public.measurements(station_id,observed_at,interval_seconds,laeq_dba,max_dba,source,quality,method)
select ${quote(r.stationId)},${quote(r.timestamp)}::timestamptz,${r.durationSeconds},${r.laeqDb},${r.lmaxDb},'simulation',${quote(r.qualityFlag === 'valid' ? 'valid' : 'wind')},'QuietSky deterministic demo seed'
where not exists (select 1 from public.measurements where station_id=${quote(r.stationId)} and observed_at=${quote(r.timestamp)}::timestamptz);`).join('\n')}
commit;
`;
writeFileSync(resolve('supabase/migrations/002_demo_stations.sql'), sql);
