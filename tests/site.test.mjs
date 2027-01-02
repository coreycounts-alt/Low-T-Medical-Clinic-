import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateRoutes,assertRelease,escapeHtml,href,routeDigest} from '../src/lib/validation.mjs';
import {siteFiles,outputPath} from '../src/lib/site.mjs';
const routes=JSON.parse(readFileSync(new URL('../src/content/routes.json',import.meta.url),'utf8'));
const release=JSON.parse(readFileSync(new URL('../src/content/release.json',import.meta.url),'utf8'));
const css=readFileSync(new URL('../src/styles/styles.css',import.meta.url),'utf8');
const preview=()=>siteFiles(routes,release,css);
const approved=()=>routes.map(r=>({...r,status:'approved',canonicalConfirmed:true,reviewRef:'TEST-ONLY',reviewedAt:'2026-01-01'}));
const draft=()=>routes.map(r=>({...r,status:'draft',canonicalConfirmed:false,reviewRef:null,reviewedAt:null}));
const approvedRelease={approved:true,id:'test-fixture',reviewedAt:'2026-01-02',contentDigest:routeDigest(approved())};

test('route registry is valid and has unique paths and titles',()=>assert.equal(validateRoutes(routes).length,routes.length));
test('reject duplicate route',()=>assert.throws(()=>validateRoutes([...routes,routes[0]]),/Duplicate route/));
test('reject traversal, malformed and reserved paths',()=>{
  for(const path of ['/../secret','/x//y','/x?z=1','/404','/assets/styles']) assert.throws(()=>validateRoutes([{...routes[0],path}]));
});
test('reject missing homepage',()=>assert.throws(()=>validateRoutes(routes.filter(r=>r.path!=='/')),/Homepage/));
test('reject approval without review evidence',()=>assert.throws(()=>validateRoutes([{...routes[0],status:'approved'}]),/review evidence/));
test('escape untrusted HTML text and attributes',()=>assert.equal(escapeHtml('<a x="&">\''),'&lt;a x=&quot;&amp;&quot;&gt;&#39;'));
test('map routes to portable static HTML',()=>{assert.equal(href('/'),'/');assert.equal(href('/about'),'/about/');assert.equal(outputPath('/about'),'about/index.html');});
test('preview builds all pages, 404 and assets without a public sitemap',()=>{const f=preview();for(const r of routes) assert.ok(f.has(outputPath(r.path)));assert.ok(f.has('404.html'));assert.ok(f.has('assets/styles.css'));assert.ok(!f.has('sitemap.xml'));});
test('preview blocks crawling and has noindex metadata and headers',()=>{const f=preview();assert.match(f.get('robots.txt'),/Disallow: \//);assert.match(f.get('_headers'),/X-Robots-Tag: noindex, nofollow/);for(const [p,v] of f) if(p.endsWith('.html'))assert.match(v,/name="robots" content="noindex,nofollow"/);});
test('preview contains one h1, English lang, skip link and no active forms or scripts',()=>{for(const [p,v] of preview())if(p.endsWith('.html')){assert.equal((v.match(/<h1>/g)||[]).length,1);assert.match(v,/<html lang="en">/);assert.match(v,/href="#main"/);assert.match(v,/id="main"/);assert.doesNotMatch(v,/<(?:form|script|iframe)\b/i);}});
test('every internal href resolves to a generated file or known fragment',()=>{const f=preview();for(const [p,v] of f)if(p.endsWith('.html'))for(const [,link] of v.matchAll(/href="([^"]+)"/g)){if(link.startsWith('#')){assert.ok(v.includes('id="'+link.slice(1)+'"'));continue;}assert.ok(link.startsWith('/'),'unexpected external link');const [url,fragment]=link.split('#');const path=url==='/'?'index.html':url.endsWith('/')?url.slice(1)+'index.html':url.slice(1);assert.ok(f.has(path),'broken href '+link);if(fragment)assert.ok(String(f.get(path)).includes('id="'+fragment+'"'),'broken fragment '+link);}});
test('preview header policy blocks external scripts, forms and embedding',()=>{const h=preview().get('_headers');for(const v of ["script-src 'none'","form-action 'none'","frame-ancestors 'none'","X-Content-Type-Options: nosniff"])assert.ok(h.includes(v));});
test('default production build fails closed',()=>assert.throws(()=>siteFiles(draft(),{approved:false},css,{production:true}),/Production release blocked/));
test('approved config still cannot ship draft routes',()=>assert.throws(()=>assertRelease(draft(),approvedRelease,'test-fixture'),/route review incomplete/));
test('release ID must match',()=>assert.throws(()=>assertRelease(approved(),approvedRelease,'incorrect'),/matching release ID/));
test('future review relative to release is blocked',()=>assert.throws(()=>assertRelease(approved().map(r=>({...r,reviewedAt:'2026-01-03'})),approvedRelease,'test-fixture'),/route review incomplete/));
test('synthetic approved release generates canonical sitemap and 404 stays noindex',()=>{const f=siteFiles(approved(),approvedRelease,css,{production:true,releaseId:'test-fixture'});assert.match(f.get('robots.txt'),/Sitemap: https:\/\/lowtmedicalclinic.com\/sitemap.xml/);assert.equal((f.get('sitemap.xml').match(/<loc>/g)||[]).length,routes.filter(r=>r.indexPolicy!=='exclude').length);assert.match(f.get('about/index.html'),/rel="canonical" href="https:\/\/lowtmedicalclinic.com\/about\/"/);assert.doesNotMatch(f.get('about/index.html'),/noindex/);assert.match(f.get('404.html'),/noindex/);assert.doesNotMatch(f.get('_headers'),/X-Robots-Tag/);});
test('build output is deterministic',()=>assert.deepEqual([...preview()],[...preview()]));

test('reject duplicate titles on distinct paths',()=>assert.throws(()=>validateRoutes([...routes,{...routes[0],path:'/duplicate-title'}]),/Duplicate title/));
test('edited reviewed content requires new approval digest',()=>{
  const changed=approved();changed[0].intro+=' Changed after review.';
  assert.throws(()=>assertRelease(changed,approvedRelease,'test-fixture'),/digest differs/);
});
test('main foreground and link token pairs meet WCAG AA normal-text contrast',()=>{
  const token=n=>css.match(new RegExp('--color-'+n+':\\s*(#[0-9a-f]{6})','i'))?.[1];
  function luminance(hex){assert.match(hex,/^#[0-9a-f]{6}$/i);const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(s=>s<=0.04045?s/12.92:((s+0.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];}
  for(const bg of ['navy','panel'])for(const fg of ['text','muted','accent-text']){const a=luminance(token(bg)),b=luminance(token(fg));assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,fg+' on '+bg);}
});
