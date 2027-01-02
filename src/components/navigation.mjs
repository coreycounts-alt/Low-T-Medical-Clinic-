import {escapeHtml as e, href} from '../lib/validation.mjs';

export function navigation(routes, current, group) {
  return routes.filter(r => r.group === group).map(r =>
    '<a href="' + href(r.path) + '"' + (r.path === current ? ' aria-current="page"' : '') + '>' + e(r.label) + '</a>'
  ).join('\n');
}
export function link(routes, path, label, className='') {
  if(!routes.some(r=>r.path===path))return '';
  return '<a class="'+e(className)+'" href="'+href(path)+'">'+e(label)+'</a>';
}
export function cards(routes) {
  const paths=['/mens-hormone-therapy','/womens-hormone-therapy','/lab-testing'];
  return paths.flatMap((path,i)=>routes.filter(r=>r.path===path).map(r=>
    '<article class="card"><p class="eyebrow">0'+(i+1)+' / LEARN</p><h3><a href="'+href(r.path)+'">'+e(r.title)+'</a></h3><p>'+e(r.description)+'</p><span class="card-foot">Explore topics</span></article>'
  )).join('\n');
}
export function forumRows(routes, limit=Infinity) {
  return routes.filter(r=>r.kind==='forum-category').slice(0,limit).map(r=>
    '<li class="board-row"><span class="board-mark" aria-hidden="true">'+e(r.recoveryId.slice(-2))+'</span><div class="board-copy"><h3><a href="'+href(r.path)+'">'+e(r.label)+'</a></h3><p>'+e(r.description)+'</p><span class="sub-list">'+r.subforums.map(s=>e(s.label)).join(' · ')+'</span></div><span class="board-count">'+r.subforums.length+' boards</span></li>'
  ).join('\n');
}
