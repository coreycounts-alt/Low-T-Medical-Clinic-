import {canIndex} from './discovery.mjs';
import {ORIGIN, validateRoutes, assertRelease, href, escapeHtml as e} from './validation.mjs';
import {renderPage} from '../layouts/page.mjs';

export const securityHeaders = {
  'Content-Security-Policy': "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Frame-Options': 'DENY'
};
export function outputPath(route) {
  href(route);
  return route === '/' ? 'index.html' : route.slice(1) + '/index.html';
}
export function siteFiles(routes, release, css, {production = false, releaseId, brandMark} = {}) {
  validateRoutes(routes);
  if (production) assertRelease(routes,release,releaseId);
  const files = new Map();
  for (const page of routes) files.set(outputPath(page.path),renderPage(page,routes,{production,brandMark:!!brandMark}));
  const error = {path:'/404',title:'Page not found',description:'The requested page could not be found.',heading:'Page not found',intro:'The requested page is unavailable.',sections:[{heading:'Find your way back',text:'Use the navigation to explore the available pages.'}]};
  files.set('404.html',renderPage(error,routes,{production,notFound:true,brandMark:!!brandMark}));
  files.set('assets/styles.css',css);
  if (brandMark) files.set('assets/brand-mark.png',brandMark);
  files.set('robots.txt',production ? 'User-agent: *\nAllow: /\nSitemap: ' + ORIGIN + '/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n');
  if (production) {
    const indexed=routes.filter(canIndex);
    files.set('llms.txt','# Low T Medical Clinic\n\n> Independent educational platform, not a medical practice.\n\n## Reviewed pages\n'+indexed.map(r=>'- ['+r.title.replace(/[\[\]\r\n]/g,' ')+']('+ORIGIN+href(r.path)+'): '+r.description.replace(/[\r\n]/g,' ')).join('\n')+'\n');
    files.set('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + indexed.map(r => '  <url><loc>' + e(ORIGIN+href(r.path)) + '</loc></url>').join('\n') + '\n</urlset>\n');
  }
  files.set('_headers','/*\n'+Object.entries(securityHeaders).map(([k,v])=>'  '+k+': '+v).join('\n')+(production?'':'\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store')+'\n');
  return files;
}
