import {areas,stations} from './data.mjs';
import {ApiError,validateVoice,validateHome,text,requireArea,object} from './validation.mjs';
import {authenticate,database,config} from './supabase.mjs';
import {getWeather} from './weather.mjs';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function body(request){
  if(!request.headers.get('content-type')?.includes('application/json'))throw new ApiError(415,'JSON_REQUIRED','Cần gửi JSON.');
  if(Number(request.headers.get('content-length')||0)>24000)throw new ApiError(413,'TOO_LARGE','Dữ liệu quá lớn.');
  let raw='',bytes=0;const reader=request.body?.getReader();if(!reader)throw new ApiError(400,'INVALID_JSON','Thiếu dữ liệu.');const decoder=new TextDecoder();
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>24000){await reader.cancel();throw new ApiError(413,'TOO_LARGE','Dữ liệu quá lớn.');}raw+=decoder.decode(value,{stream:true});}
  raw+=decoder.decode();try{return JSON.parse(raw);}catch{throw new ApiError(400,'INVALID_JSON','JSON không hợp lệ.');}
}
export async function handleApi(request,deps={}){
  const env=deps.env||process.env,fetcher=deps.fetcher||fetch;
  const db=(path,options)=>database(path,options,env,fetcher);
  try{
    const url=new URL(request.url),path=url.pathname.replace(/\/$/,''),method=request.method;
    if(path==='/api/health'&&method==='GET'){let configured=true;try{config(env);}catch{configured=false;}return json({status:'ok',supabaseConfigured:configured,databaseChecked:false,source:'simulation',schemaVersion:1});}
    if(path==='/api/areas'&&method==='GET')return json({data:areas,source:'project-demo'});
    if(path==='/api/stations'&&method==='GET')return json({data:(deps.stations||stations)(),source:'simulation'});
    if(path==='/api/weather'&&method==='GET')return json({data:await getWeather(url.searchParams.get('areaId'),{fetcher})});
    if(path==='/api/reflections/summary'&&method==='GET')return json({data:await db('reflection_summary?select=area_id,total,updated_at&order=area_id'),source:'subjective-reports',note:'Chỉ tổng hợp phản ánh đã duyệt; ẩn khu dưới 3 người gửi khác nhau.'});
    const allowed={'/api/me':['GET'],'/api/reflections':['GET','POST'],'/api/homes':['GET','POST','DELETE']};
    if(!allowed[path])throw new ApiError(404,'NOT_FOUND','Không có API này.');
    if(!allowed[path].includes(method))throw new ApiError(405,'METHOD_NOT_ALLOWED','Phương thức không được hỗ trợ.');
    const {user,token}=await authenticate(request,env,fetcher);
    if(path==='/api/me')return json({data:await db(`profiles?id=eq.${encodeURIComponent(user.id)}&select=id,display_name,area_id,account_type`,{token})});
    if(path==='/api/reflections'&&method==='GET')return json({data:await db(`reflections?user_id=eq.${encodeURIComponent(user.id)}&select=id,area_id,occurred_at,annoyance,content,status,station_snapshot,created_at&order=created_at.desc&limit=50`,{token}),limit:50});
    if(path==='/api/reflections'&&method==='POST'){
      const v=validateVoice(await body(request));
      const data=await db('reflections',{token,method:'POST',body:{user_id:user.id,area_id:v.areaId,occurred_at:v.occurredAt,annoyance:v.annoyance,content:v.content,attach_context:v.attachContext}});
      return json({data},201);
    }
    if(path==='/api/homes'&&method==='GET')return json({data:await db(`homes?user_id=eq.${encodeURIComponent(user.id)}&select=*&order=created_at.desc&limit=30`,{token})});
    if(path==='/api/homes'&&method==='POST'){
      const v=object(await body(request));requireArea(v.areaId);const home=validateHome(v.home);
      return json({data:await db('homes',{token,method:'POST',body:{user_id:user.id,name:text(v.name,1,80,'Tên hồ sơ'),area_id:v.areaId,home,source:home.source,schema_version:1}})},201);
    }
    if(path==='/api/homes'&&method==='DELETE'){
      const id=url.searchParams.get('id');if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw new ApiError(400,'INVALID_ID','Mã hồ sơ không hợp lệ.');
      return json({data:await db(`homes?id=eq.${id}&user_id=eq.${encodeURIComponent(user.id)}`,{token,method:'DELETE'})});
    }
    throw new ApiError(404,'NOT_FOUND','Không có API này.');
  }catch(error){return json({error:{code:error instanceof ApiError?error.code:'INTERNAL_ERROR',message:error instanceof ApiError?error.message:'Có lỗi xảy ra. Vui lòng thử lại.'}},error instanceof ApiError?error.status:500);}
}
