import {useEffect,useState} from 'react';
import type {User} from '@supabase/supabase-js';
import type {KetQuaGui,NguoiDung} from '@/types';
import {supabaseBrowser,errorMessage} from './backend';
import {AREA_BY_STATION,stationForArea} from './demo-data';

function userView(user:User|null):NguoiDung|null {
  if(!user)return null;
  return {email:user.email??'',hoTen:String(user.user_metadata.display_name??'Người dùng'),
    khuVuc:stationForArea(String(user.user_metadata.area_id??'binh-son')),
    loai:user.user_metadata.account_type==='school'?'truong-hoc':'nguoi-dan'};
}
export function useNguoiDung():NguoiDung|null {
  const [user,setUser]=useState<NguoiDung|null>(null);
  useEffect(()=>{
    let active=true;
    try {
      const sb=supabaseBrowser();
      let changed=false;
      const {data:{subscription}}=sb.auth.onAuthStateChange((_event,session)=>{
        changed=true;if(active)setUser(userView(session?.user??null));
      });
      sb.auth.getSession().then(({data})=>{if(active&&!changed)setUser(userView(data.session?.user??null));});
      return ()=>{active=false;subscription.unsubscribe();};
    } catch {return ()=>{active=false;};}
  },[]);
  return user;
}
export async function dangKy(nguoiMoi:NguoiDung,matKhau:string):Promise<KetQuaGui> {
  try {
    if(matKhau.length<12)return {ok:false,loi:'Mật khẩu cần ít nhất 12 ký tự.'};
    const area=AREA_BY_STATION[nguoiMoi.khuVuc];
    if(!area)return {ok:false,loi:'Chọn khu vực hợp lệ.'};
    const {data,error}=await supabaseBrowser().auth.signUp({email:nguoiMoi.email,password:matKhau,
      options:{emailRedirectTo:window.location.origin+'/dang-nhap',data:{display_name:nguoiMoi.hoTen,
        area_id:area,account_type:nguoiMoi.loai==='truong-hoc'?'school':'resident'}}});
    if(error)throw error;
    return {ok:true,choXacNhan:!data.session,thongBao:data.session?'Đăng ký thành công.':'Kiểm tra email để xác nhận tài khoản trước khi đăng nhập.'};
  } catch(error){return {ok:false,loi:errorMessage(error)};}
}
export async function dangNhap(email:string,matKhau:string):Promise<KetQuaGui> {
  try {
    const {error}=await supabaseBrowser().auth.signInWithPassword({email,password:matKhau});
    if(error)return {ok:false,loi:'Email hoặc mật khẩu chưa đúng, hoặc email chưa được xác nhận.'};
    return {ok:true};
  } catch(error){return {ok:false,loi:errorMessage(error)};}
}
export async function dangXuat():Promise<void> {
  const {error}=await supabaseBrowser().auth.signOut();
  if(error)throw error;
}
