import {escapeHtml as e, href} from '../lib/validation.mjs';

export function navigation(routes, current, group) {
  return routes.filter(r => r.group === group).map(r =>
    '<a href="' + href(r.path) + '"' + (r.path === current ? ' aria-current="page"' : '') + '>' + e(r.label) + '</a>'
  ).join('\n');
}
export function cards(routes) {
  return routes.filter(r => ['/mens-hormone-therapy','/womens-hormone-therapy','/lab-testing'].includes(r.path)).map((r,i) =>
    '<article class="card"><p class="eyebrow">' + String(i+1).padStart(2,'0') + '</p><h3><a href="' + href(r.path) + '">' + e(r.title) + '</a></h3><p>' + e(r.description) + '</p></article>'
  ).join('\n');
}
