import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {handleApi} from '../src/core/api.mjs';
const files={'/theme.css':['../public/theme.css','text/css'],'/preview.js':['../public/preview.js','text/javascript']};
const pages=['/','/theo-doi','/lich-bay','/giai-phap','/phan-anh','/dang-nhap','/dang-ky'];
export function createPreviewServer(){return http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'");
  if(pathname.startsWith('/api/')){
   const request=new Request(`http://localhost${req.url}`,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:req,duplex:'half'}:{})});
   const response=await handleApi(request);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return;}
  const file=files[pathname]||(pages.includes(pathname)?['../public/preview.html','text/html']:null);
  if(!file){res.writeHead(404);res.end('Not found');return;}
  res.setHeader('Content-Type',file[1]+'; charset=utf-8');res.end(await readFile(new URL(file[0],import.meta.url)));
 }catch{res.writeHead(500);res.end('Preview error');}
});}
if(process.argv[1]===fileURLToPath(import.meta.url)){const port=Number(process.env.PORT||3000);createPreviewServer().listen(port,'127.0.0.1',()=>console.log(`QuietSky preview: http://127.0.0.1:${port} (không cần npm install)`));}
