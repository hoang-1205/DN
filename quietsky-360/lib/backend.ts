import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import type {ApiResult} from '@/types';
let client:SupabaseClient|undefined;
export function supabaseBrowser() {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key||url.includes('YOUR_')||key.includes('YOUR_'))throw new Error('Chưa cấu hình Supabase. Các trang mô phỏng vẫn dùng được.');
  client??=createClient(url,key);
  return client;
}
export async function api<T>(path:string,options:RequestInit={},privateRequest=false):Promise<T> {
  const headers=new Headers(options.headers);
  headers.set('Content-Type','application/json');
  if(privateRequest){
    const {data:{session},error}=await supabaseBrowser().auth.getSession();
    if(error||!session)throw new Error('Vui lòng đăng nhập.');
    headers.set('Authorization',`Bearer ${session.access_token}`);
  }
  const response=await fetch(path,{...options,headers,cache:'no-store'});
  const result=await response.json() as ApiResult<T>;
  if(!response.ok)throw new Error(result.error?.message||'Không thực hiện được yêu cầu.');
  return result.data;
}
export const errorMessage=(error:unknown)=>error instanceof Error?error.message:'Không thực hiện được yêu cầu.';
