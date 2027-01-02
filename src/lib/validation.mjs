import {validateMedia} from './media-policy.mjs';
import {validateDiscovery} from './discovery.mjs';
import {createHash} from 'node:crypto';
export const ORIGIN = 'https://lowtmedicalclinic.com';
const slug = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/;
const validText = (v, max = 10000) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}
export function href(path) {
  if (!slug.test(path)) throw new Error('Invalid route path');
  return path === '/' ? '/' : path + '/';
}
export function validateRoutes(routes) {
  if (!Array.isArray(routes) || !routes.length) throw new Error('Route registry required');
  const seen = new Set();
  const titles = new Set();
  for (const r of routes) {
    if (!r || typeof r.path !== 'string' || !slug.test(r.path)) throw new Error('Invalid route path');
    if (r.path === '/404' || r.path === '/assets' || r.path.startsWith('/assets/')) throw new Error('Reserved route');
    if (seen.has(r.path)) throw new Error('Duplicate route: ' + r.path);
    seen.add(r.path);
    for (const key of ['label','title','description','heading','intro','provenance']) {
      if (!validText(r[key], key === 'title' ? 120 : key === 'description' ? 240 : 10000)) throw new Error('Invalid ' + key + ' on ' + r.path);
    }
    const titleKey = r.title.trim().toLowerCase();
    if (titles.has(titleKey)) throw new Error('Duplicate title: ' + r.title);
    titles.add(titleKey);
    if (!['main','footer','none'].includes(r.group)) throw new Error('Invalid navigation group');
    if (!['draft','approved'].includes(r.status)) throw new Error('Invalid content status');
    if (typeof r.canonicalConfirmed !== 'boolean') throw new Error('Canonical review flag required');
    if (!Array.isArray(r.sections) || !r.sections.length || r.sections.some(s => !s || !validText(s.heading) || !validText(s.text))) throw new Error('Invalid sections on ' + r.path);
    if (r.kind === 'education-tool' && !['energy-examples','nutrition-math'].includes(r.toolId)) throw new Error('Invalid educational math tool: '+r.path);
    if (r.kind === 'book-detail') {
      const b=r.book;
      if (!b || !/^([A-Z]+)-[0-9]{2}$/.test(b.id) || !validText(b.title,120) || b.title!==r.title || !validText(b.series,80) || !/^\d{2}$/.test(b.volume) || !validText(b.subtitle,100) || !validText(b.description,240) || !validText(b.sourceId,40) || b.editionStatus!=='pending-review' || typeof b.fictionalNarrative!=='boolean' || !Array.isArray(b.chapters) || !b.chapters.length || b.chapters.some(c=>!validText(c,160))) throw new Error('Invalid book preview metadata: '+r.path);
    }
    if (r.status === 'approved' && (!r.canonicalConfirmed || !validText(r.reviewRef, 100) || !date(r.reviewedAt))) throw new Error('Approved route lacks review evidence: ' + r.path);
  }
  if (!seen.has('/')) throw new Error('Homepage required');
  validateDiscovery(routes);
  validateMedia(routes);
  return routes;
}
export function routeDigest(routes) {
  validateRoutes(routes);
  return createHash('sha256').update(JSON.stringify(routes),'utf8').digest('hex');
}
export function assertRelease(routes, release, suppliedId) {
  validateRoutes(routes);
  if (release?.approved !== true || !validText(release.id, 100) || !date(release.reviewedAt) || suppliedId !== release.id) throw new Error('Production release blocked: owner approval and matching release ID required');
  if (routes.some(r => r.status !== 'approved' || r.reviewedAt > release.reviewedAt)) throw new Error('Production release blocked: route review incomplete');
  if (release.contentDigest !== routeDigest(routes)) throw new Error('Production release blocked: reviewed content digest differs');
}
