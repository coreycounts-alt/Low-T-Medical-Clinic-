import {escapeHtml as e,href} from '../lib/validation.mjs';
import {chapterAnchor,topicAnchor} from '../lib/discovery.mjs';
import {link} from './navigation.mjs';
const lookup=(routes,path)=>routes.find(r=>r.path===path);
const hub=routes=>routes.find(r=>r.kind==='knowledge-index');
export function knowledgeIndex(page,routes){
  const d=page.discovery;
  const books=new Map(routes.filter(r=>r.kind==='book-detail').map(r=>[r.book.id,r]));
  return '<section class="discovery-banner" aria-label="Reading map overview"><div><p class="eyebrow">THE LOW T KNOWLEDGE INDEX</p><h2>Read across the collection.</h2><p>Original chapter titles are connected to editorial learning pages. Full editions and clinical content remain pending review.</p></div><dl class="discovery-stats"><div><dt>Collections</dt><dd>'+d.topics.length+'</dd></div><div><dt>Books</dt><dd>'+books.size+'</dd></div><div><dt>Chapter titles</dt><dd>'+d.chapters.length+'</dd></div></dl></section><nav class="collection-jumps" aria-label="Reading collections">'+d.topics.map(t=>'<a href="#'+topicAnchor(t.id)+'">'+e(t.title)+'</a>').join('')+'</nav><div class="discovery-grid">'+d.topics.map((t,i)=>{
    const entries=d.chapters.filter(c=>c.topic===t.id);
    return '<section class="discovery-card" id="'+topicAnchor(t.id)+'"><p class="eyebrow">'+String(i+1).padStart(2,'0')+' / '+(t.origin==='existing-root'?'Learning collection':'Cross-cutting collection')+'</p><h2>'+e(t.title)+'</h2><p>'+e(t.description)+'</p><h3>Related pages</h3><ul class="discovery-links">'+t.paths.map(path=>'<li>'+link(routes,path,lookup(routes,path).label)+'</li>').join('')+'</ul>'+(entries.length?'<details class="reading-disclosure"><summary>'+entries.length+' original chapter title'+(entries.length===1?'':'s')+'</summary><ul class="reading-chapters">'+entries.map(c=>{const r=books.get(c.bookId);return '<li><a href="'+href(r.path)+'#'+chapterAnchor(c.chapter)+'">'+e(r.book.chapters[c.chapter-1])+'</a><small>'+e(r.title)+'</small></li>';}).join('')+'</ul></details>':'<p class="discovery-note">Related pages are available for review. A dedicated chapter mapping is still open.</p>')+'</section>';
  }).join('')+'</div>';
}
export function chapterCollection(routes,id,number){
  const h=hub(routes);if(!h)return '';
  const c=h.discovery.chapters.find(x=>x.bookId===id&&x.chapter===number);
  const t=c&&h.discovery.topics.find(x=>x.id===c.topic);
  return t?'<a class="chapter-collection" href="'+href(h.path)+'#'+topicAnchor(t.id)+'">'+e(t.title)+'</a>':'';
}
export function metroIndex(page,{preview=true}={}){
  if(!preview)return '<div class="tool-notice"><strong>Directory not enabled for public use.</strong> Current business and provider verification remains pending.</div>';
  const total=page.metroGroups.reduce((sum,g)=>sum+g.cities.length,0);
  const states=new Set(page.metroGroups.flatMap(g=>g.cities.map(c=>c.slice(-2))));
  return '<section class="discovery-banner" aria-label="Geographic review inventory"><div><p class="eyebrow">HISTORICAL GEOGRAPHIC INDEX</p><h2>Research before listing.</h2><p>Recovered city labels, organized for future independent verification. No current businesses, service availability or medical referrals are asserted.</p></div><dl class="discovery-stats"><div><dt>City labels</dt><dd>'+total+'</dd></div><div><dt>Jurisdictions</dt><dd>'+states.size+'</dd></div><div><dt>Verified listings</dt><dd>0</dd></div></dl></section><div class="metro-grid">'+page.metroGroups.map(g=>'<section class="discovery-card"><p class="eyebrow">Historical region</p><h2>'+e(g.region)+'</h2><p>'+g.cities.length+' city labels · Not provider listings</p><details class="reading-disclosure"><summary>Review city inventory</summary><ul class="metro-cities">'+g.cities.map(c=>'<li>'+e(c)+'</li>').join('')+'</ul></details></section>').join('')+'</div>';
}
export function relatedReading(page,routes,{preview=true}={}) {
  const d=hub(routes)?.discovery;if(!d)return '';
  const targets=d.edges.filter(x=>x.from===page.path).map(x=>lookup(routes,x.to)).filter(r=>r&&(preview||r.indexPolicy!=='exclude'));
  if(!targets.length)return '';
  const contents='<ul class="related-grid">'+targets.map(r=>'<li>'+link(routes,r.path,r.label,'text-link')+'</li>').join('')+'</ul>';
  return '<section class="related-reading" aria-labelledby="related-reading-title"><div class="section-header"><div><p class="eyebrow">EDITORIAL NAVIGATION</p><h2 id="related-reading-title">Continue exploring</h2></div></div><p>Reading connections, not clinical or treatment recommendations.</p>'+(targets.length>8?'<details class="reading-disclosure"><summary>View all '+targets.length+' connected pages</summary>'+contents+'</details>':contents)+'</section>';
}
