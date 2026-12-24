import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {once} from 'node:events';
import {siteFiles} from '../src/lib/site.mjs';
import {createPreviewServer} from '../src/lib/preview-server.mjs';

test('live loopback preview serves routes, CSS, robots, true 404 and restrictive headers',async t=>{
  const root=new URL('../',import.meta.url);
  const routes=JSON.parse(await readFile(new URL('src/content/routes.json',root),'utf8'));
  const css=await readFile(new URL('src/styles/styles.css',root),'utf8');
  const dist=await mkdtemp(join(tmpdir(),'lowt-preview-'));
  let server;
  t.after(async()=>{if(server?.listening)await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));await rm(dist,{recursive:true,force:true});});
  for(const [path,body] of siteFiles(routes,{approved:false},css)){
    const dest=join(dist,path);await mkdir(dirname(dest),{recursive:true});await writeFile(dest,body);
  }
  server=createPreviewServer({dist,routes});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  for(const route of routes){
    const r=await fetch(origin+route.path);assert.equal(r.status,200);assert.match(await r.text(),/<h1>/);assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');assert.match(r.headers.get('content-security-policy'),/form-action 'none'/);
  }
  const sheet=await fetch(origin+'/assets/styles.css');assert.equal(sheet.status,200);assert.match(sheet.headers.get('content-type'),/text\/css/);assert.match(await sheet.text(),/--color-navy/);
  const robots=await fetch(origin+'/robots.txt');assert.match(await robots.text(),/Disallow: \//);
  for(const path of ['/missing','/sitemap.xml','/src/content/release.json','/private/notes','/assets/unknown.css']){
    const r=await fetch(origin+path);assert.equal(r.status,404);assert.match(await r.text(),/Page not found/);
  }
  const head=await fetch(origin+'/about/',{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
  const post=await fetch(origin+'/contact',{method:'POST',body:'synthetic'});assert.equal(post.status,405);assert.equal(post.headers.get('allow'),'GET, HEAD');await post.text();
});
