import {ORIGIN, escapeHtml as e, href} from '../lib/validation.mjs';
import {navigation, cards} from '../components/navigation.mjs';

export function renderPage(page, routes, {production = false, notFound = false} = {}) {
  const isPreview = !production;
  const title = page.path === '/' ? page.title : page.title + ' | Low T Medical Clinic';
  const meta = isPreview || notFound ? '<meta name="robots" content="noindex,nofollow">' : '<link rel="canonical" href="' + ORIGIN + href(page.path) + '">';
  const cardSection = page.path === '/' && routes.some(r => ['/mens-hormone-therapy','/womens-hormone-therapy','/lab-testing'].includes(r.path)) ?
    '<section aria-labelledby="paths"><h2 id="paths">Explore hormone health</h2><div class="cards">' + cards(routes) + '</div></section>' : '';
  const status = isPreview ? '<p class="status">Development preview · not open for enrollment</p>' : '';
  const notice = isPreview ? '<p class="notice">Development content pending review. This site is not accepting patients, payments or medical information.</p>' : '';
  const sections = page.sections.map(s => '<section class="section"><h2>' + e(s.heading) + '</h2><p>' + e(s.text) + '</p></section>').join('\n');
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>' + e(title) + '</title><meta name="description" content="' + e(page.description) + '">' + meta,
    '<link rel="stylesheet" href="/assets/styles.css"></head><body>',
    '<a class="skip" href="#main">Skip to content</a>',
    '<header class="shell header"><a class="wordmark" href="/" aria-label="Low T Medical Clinic home">LOW T <span>MEDICAL CLINIC</span></a><nav aria-label="Main navigation">' + navigation(routes,page.path,'main') + '</nav></header>',
    '<main id="main" tabindex="-1" class="shell"><div class="hero">' + status + '<p class="eyebrow">LOW T MEDICAL CLINIC</p><h1>' + e(page.heading) + '</h1><p class="lede">' + e(page.intro) + '</p>' + notice + '</div>' + cardSection + sections + (notFound ? '<p><a href="/">Return home</a></p>' : '') + '</main>',
    '<footer class="shell footer"><span>Low T Medical Clinic</span><nav aria-label="Footer navigation">' + navigation(routes,page.path,'footer') + '</nav></footer></body></html>'
  ].join('\n') + '\n';
}
