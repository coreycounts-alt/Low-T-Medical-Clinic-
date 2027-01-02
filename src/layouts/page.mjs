import {mediaContent} from '../components/media.mjs';
import {knowledgeIndex,metroIndex,relatedReading} from '../components/discovery.mjs';
import {canIndex} from '../lib/discovery.mjs';
import {ORIGIN, escapeHtml as e, href} from '../lib/validation.mjs';
import {navigation, cards, forumRows, link} from '../components/navigation.mjs';
import {libraryIndex, bookDetail} from '../components/library.mjs';
import {toolsContent} from '../components/tools.mjs';
import {mathExamples} from '../components/math-examples.mjs';
function hero(page,routes,preview){
 const stamp=preview?'<span class="status">PRIVATE REVIEW · DRAFT</span>':'';
 if(page.path==='/')return '<section class="hero home-hero"><div class="hero-main">'+stamp+'<p class="eyebrow">Independent hormone health education</p><h1>'+e(page.heading).replace('\n','<br>')+'</h1><p class="lede">'+e(page.intro)+'</p><div class="actions">'+link(routes,'/forum','Explore the community','button primary')+link(routes,'/library','Browse the library','button secondary')+'</div></div><aside class="hero-aside"><p class="eyebrow">THE LOW T PERSPECTIVE</p><span class="editorial-rule"></span><h2>Curiosity.<br>Clarity.<br>Community.</h2><p>Read widely. Ask better questions. Understand the evidence.</p><span class="aside-note">Education, not medical care</span></aside></section>';
 const crumb=page.kind==='forum-category'||page.kind==='guidelines'?'<nav class="breadcrumb" aria-label="Breadcrumb">'+link(routes,'/forum','Community')+'<span aria-hidden="true">/</span><span>'+e(page.label)+'</span></nav>':'';
 return crumb+'<section class="hero inner-hero">'+stamp+'<p class="eyebrow">Low T Medical Clinic</p><h1>'+e(page.heading)+'</h1><p class="lede">'+e(page.intro)+'</p></section>';
}
function mainContent(page,routes,preview){
 const sectionMarkup=page.sections.map(s=>'<section class="section"><h2>'+e(s.heading)+'</h2><p>'+e(s.text)+'</p></section>').join('\n');
 if(page.path==='/')return '<section class="community-preview" aria-labelledby="community-head"><div class="section-header"><div><p class="eyebrow">01 / COMMUNITY</p><h2 id="community-head">Find your conversation.</h2></div>'+link(routes,'/forum','View all boards','text-link')+'</div><ul class="board-list">'+forumRows(routes,4)+'</ul></section><section aria-labelledby="paths"><div class="section-header"><div><p class="eyebrow">02 / KNOWLEDGE</p><h2 id="paths">Explore hormone health</h2></div>'+link(routes,'/library','The library','text-link')+'</div><div class="cards">'+cards(routes)+'</div></section><section class="library-feature"><div><p class="eyebrow">03 / TESTOSTERONE ESSENTIALS</p><h2>Knowledge worth keeping.</h2><p>Our five original educational manuscripts are preserved. Browse the collection and its original chapter-title inventory.</p></div>'+link(routes,'/library','See the collection','button secondary')+'</section>'+sectionMarkup;
 if(page.kind==='forum-index')return '<div class="forum-tools"><div><strong>Browse discussion boards</strong><p>Historical category structure; new preview routes.</p></div>'+link(routes,'/forum/guidelines','Read community guidelines','text-link')+'</div><ul class="board-list">'+forumRows(routes)+'</ul>'+sectionMarkup;
 if(page.kind==='forum-category')return '<div class="forum-tools"><div><strong>'+page.subforums.length+' planned boards</strong><p>Posting is not enabled in this review.</p></div>'+link(routes,'/forum/guidelines','Community guidelines','text-link')+'</div><ul class="board-list subboards">'+page.subforums.map(s=>'<li class="board-row"><span class="board-mark" aria-hidden="true">•</span><div class="board-copy"><h3>'+e(s.label)+'</h3><p>Discussion content pending editorial and moderation setup.</p></div><span class="board-count">Not yet open</span></li>').join('')+'</ul>'+sectionMarkup+'<p>'+link(routes,'/forum','All discussion boards','text-link')+'</p>';
 if(page.kind?.startsWith('media-'))return mediaContent(page,routes,{preview})+(preview?sectionMarkup:'');
 if(page.kind==='knowledge-index')return preview?knowledgeIndex(page,routes)+sectionMarkup:'<div class="tool-notice">Knowledge index pending editorial review.</div>';
 if(page.kind==='metro-index')return metroIndex(page,{preview})+sectionMarkup;
 if(page.kind==='education-tool')return mathExamples(page,routes,{preview})+sectionMarkup;
 if(['tools-index','lab-explorer','symptom-explorer'].includes(page.kind))return toolsContent(page,routes,{preview})+sectionMarkup;
 if(page.path==='/lab-testing')return sectionMarkup+(preview?'<p>'+link(routes,'/calculators','Explore educational tools','text-link')+'</p>':'');
 if(page.kind==='library')return libraryIndex(routes)+sectionMarkup;
 if(page.kind==='book-detail')return bookDetail(page,routes,{preview})+sectionMarkup;
 if(page.kind?.startsWith('library-'))return sectionMarkup+'<p>'+link(routes,'/library','Back to the library','text-link')+'</p>';
 return sectionMarkup;
}
export function renderPage(page,routes,{production=false,notFound=false,brandMark=false}={}){
 const preview=!production;
 const title=page.path==='/'?page.title:page.title+' | Low T Medical Clinic';
 const meta=preview||notFound||!canIndex(page)?'<meta name="robots" content="noindex,nofollow">':'<link rel="canonical" href="'+ORIGIN+href(page.path)+'">';
 const brand=brandMark?'<img class="brand-mark" src="/assets/brand-mark.png" alt="" width="46" height="46">':'';
 const notice=preview?'<div class="review-strip">Development preview. No clinical services, patient information, payments or community submissions.</div>':'';
 return [
 '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
 '<title>'+e(title)+'</title><meta name="description" content="'+e(page.description)+'">'+meta,
 '<link rel="stylesheet" href="/assets/styles.css"></head><body>',
 '<a class="skip" href="#main">Skip to content</a>'+notice,
 '<header class="header shell"><a class="wordmark" href="/" aria-label="Low T Medical Clinic home">'+brand+'<span class="brand-text">LOW T <span>MEDICAL CLINIC</span></span></a><nav aria-label="Main navigation">'+navigation(routes,page.path,'main')+'</nav></header>',
 '<main id="main" tabindex="-1" class="shell">'+hero(page,routes,preview)+mainContent(page,routes,preview)+relatedReading(page,routes,{preview})+(notFound?'<p><a href="/">Return home</a></p>':'')+'</main>',
 '<footer class="shell footer"><div><strong>LOW T MEDICAL CLINIC</strong><p>Independent educational platform · Not a medical practice.</p></div><nav aria-label="Footer navigation">'+navigation(routes,page.path,'footer')+'</nav></footer></body></html>'
 ].join('\n')+'\n';
}
