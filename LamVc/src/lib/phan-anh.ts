import {useEffect,useState} from 'react';
import type {KetQuaGui,PhanAnh,ReflectionRow,SummaryRow} from '@/types';
import {api,errorMessage} from './backend';
import {AREA_BY_STATION,AREA_NAMES} from './demo-data';
export async function guiPhanAnh(value:Omit<PhanAnh,'id'|'lucGui'>):Promise<KetQuaGui> {
  try {
    const areaId=AREA_BY_STATION[value.tramId];
    if(!areaId)throw new Error('Chọn khu vực hợp lệ.');
    await api('/api/reflections',{method:'POST',body:JSON.stringify({areaId,occurredAt:value.luc,
      annoyance:{it:1,vua:3,nhieu:5}[value.khoChiu],content:value.noiDung,attachContext:value.attachContext??value.mucOnTram!==null})},true);
    window.dispatchEvent(new Event('quietsky:reflections'));
    return {ok:true};
  }catch(error){return {ok:false,loi:errorMessage(error)};}
}
export function usePhanAnhCuaToi(email:string|undefined) {
  const [state,setState]=useState<{email:string;rows:ReflectionRow[];error:string;loading:boolean}>({email:'',rows:[],error:'',loading:true});
  useEffect(()=>{
    if(!email)return;
    let active=true;
    const load=()=>api<ReflectionRow[]>('/api/reflections',{},true).then(rows=>{
      if(active)setState({email,rows,error:'',loading:false});
    }).catch(error=>{if(active)setState({email,rows:[],error:errorMessage(error),loading:false});});
    load();window.addEventListener('quietsky:reflections',load);
    return ()=>{active=false;window.removeEventListener('quietsky:reflections',load);};
  },[email]);
  return state.email===email?state:{rows:[],error:'',loading:!!email};
}
export function useTongHop() {
  const [state,setState]=useState<{rows:{tramId:string;ten:string;so:number}[];error:string;loading:boolean}>({rows:[],error:'',loading:true});
  useEffect(()=>{
    let active=true;
    api<SummaryRow[]>('/api/reflections/summary').then(rows=>{
      if(active)setState({rows:rows.map(r=>({tramId:r.area_id,ten:AREA_NAMES[r.area_id]??r.area_id,so:r.total})),error:'',loading:false});
    }).catch(error=>{if(active)setState({rows:[],error:errorMessage(error),loading:false});});
    return ()=>{active=false;};
  },[]);
  return state;
}
