import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {securityHeaders,outputPath} from './site.mjs';
import {validateRoutes} from './validation.mjs';

export function createPreviewServer({dist,routes}) {
  validateRoutes(routes);
  const routeMap=new Map(routes.flatMap(r=>[[r.path,outputPath(r.path)],[r.path==='/'?'/':r.path+'/',outputPath(r.path)]]));
  const staticMap=new Map([['/assets/styles.css',['assets/styles.css','text/css; charset=utf-8']],['/robots.txt',['robots.txt','text/plain; charset=utf-8']]]);
  staticMap.set('/assets/brand-mark.png',['assets/brand-mark.png','image/png']);
  const headers={...securityHeaders,'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'};
  return createServer(async (req,res)=>{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{...headers,Allow:'GET, HEAD'});return res.end();}
    let path;
    try{path=new URL(req.url,'http://localhost').pathname;}catch{res.writeHead(400,headers);return res.end();}
    const route=routeMap.get(path),asset=staticMap.get(path);
    const file=route||asset?.[0]||'404.html';
    try{
      const body=await readFile(join(dist,file));
      res.writeHead(route||asset?200:404,{...headers,'Content-Type':asset?.[1]||'text/html; charset=utf-8'});
      res.end(req.method==='HEAD'?undefined:body);
    }catch{res.writeHead(500,headers);res.end(req.method==='HEAD'?undefined:'Preview build unavailable');}
  });
}
