import {useEffect,useState} from 'react';
import type {HoSoNha} from '@/types';
import type {HomeInput} from '@backend/shared/contracts';
import {api,errorMessage} from './backend';
import {toStoredHome,fromStoredHome} from './model';
import {AREA_BY_STATION} from './demo-data';
export async function luuNha(_email:string,home:HoSoNha,stationId:string):Promise<void> {
  const areaId=AREA_BY_STATION[stationId];
  if(!areaId)throw new Error('Chọn khu vực hợp lệ.');
  await api('/api/homes',{method:'POST',body:JSON.stringify({name:'Hồ sơ QuietSky',areaId,home:toStoredHome(home)})},true);
  window.dispatchEvent(new Event('quietsky:homes'));
}
export function useNhaDaLuu(email:string|undefined):{home:HoSoNha|null;error:string} {
  const [state,setState]=useState<{email:string;home:HoSoNha|null;error:string}>({email:'',home:null,error:''});
  useEffect(()=>{
    if(!email)return;
    let active=true;
    const load=()=>api<{home:HomeInput}[]>('/api/homes',{},true).then(rows=>{
      if(active)setState({email,home:rows[0]?fromStoredHome(rows[0].home):null,error:''});
    }).catch(error=>{if(active)setState({email,home:null,error:errorMessage(error)});});
    load();window.addEventListener('quietsky:homes',load);
    return ()=>{active=false;window.removeEventListener('quietsky:homes',load);};
  },[email]);
  return state.email===email?state:{home:null,error:''};
}
