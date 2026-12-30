'use client';
import {createClient, type SupabaseClient} from '@supabase/supabase-js';
let client:SupabaseClient|undefined;
export function supabaseBrowser(){
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key||url.includes('YOUR_PROJECT')||key.includes('YOUR_'))throw new Error('Chưa cấu hình Supabase.');
  client??=createClient(url,key);return client;
}
export async function privateApi(path:string,options:RequestInit={}){
  const {data:{session}}=await supabaseBrowser().auth.getSession();
  if(!session)throw new Error('Vui lòng đăng nhập.');
  const response=await fetch(path,{...options,headers:{'Content-Type':'application/json',...options.headers,Authorization:`Bearer ${session.access_token}`}});
  const data=await response.json();if(!response.ok)throw new Error(data.error?.message||'Không thực hiện được yêu cầu.');return data;
}
