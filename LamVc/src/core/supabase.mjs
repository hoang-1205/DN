import {ApiError} from './validation.mjs';
export function config(env=process.env){const url=env.NEXT_PUBLIC_SUPABASE_URL||env.SUPABASE_URL;const key=env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||env.SUPABASE_PUBLISHABLE_KEY;if(!url||!key||url.includes('YOUR_PROJECT')||key.includes('YOUR_'))throw new ApiError(503,'NOT_CONFIGURED','Chưa kết nối Supabase. Các trang dữ liệu mẫu vẫn xem được.');return {url:url.replace(/\/$/,''),key};}
export async function authenticate(request,env=process.env,fetcher=fetch){
  const token=request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if(!token)throw new ApiError(401,'AUTH_REQUIRED','Vui lòng đăng nhập.');
  const {url,key}=config(env);
  let res;try{res=await fetcher(`${url}/auth/v1/user`,{headers:{apikey:key,Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(8000),cache:'no-store'});}catch{throw new ApiError(503,'AUTH_UNAVAILABLE','Dịch vụ đăng nhập tạm thời không phản hồi.');}
  if(!res.ok)throw new ApiError(res.status>=500?503:401,'AUTH_INVALID','Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
  const user=await res.json();if(!user.id)throw new ApiError(401,'AUTH_INVALID','Không xác thực được tài khoản.');return {user,token};
}
export async function database(path,{token,method='GET',body}={},env=process.env,fetcher=fetch){
  const {url,key}=config(env);let res;
  try{res=await fetcher(`${url}/rest/v1/${path}`,{method,headers:{apikey:key,...(token?{Authorization:`Bearer ${token}`}:{ }),Accept:'application/json','Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(8000)});}catch{throw new ApiError(503,'DATABASE_UNAVAILABLE','Không kết nối được dữ liệu. Vui lòng thử lại.');}
  if(!res.ok){const e=await res.json().catch(()=>({}));if(e.message?.includes('DAILY_LIMIT'))throw new ApiError(429,'DAILY_LIMIT','Bạn đã gửi đủ 5 phản ánh trong ngày (giờ Việt Nam).');throw new ApiError(res.status===401?401:res.status===403?403:502,'DATABASE_ERROR','Không thực hiện được yêu cầu dữ liệu.');}
  return res.status===204?null:res.json();
}
