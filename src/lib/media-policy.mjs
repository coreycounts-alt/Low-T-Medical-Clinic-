/** B5 review inventory. No commercial activation or outbound destination support. */
const SLUG=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const text=v=>typeof v==='string'&&v.trim().length>0&&v.length<=500;
export function validateMedia(routes){
 const media=routes.filter(r=>r.kind?.startsWith('media-'));
 if(!media.length)return;
 const hubs=media.filter(r=>r.kind==='media-index');
 if(hubs.length!==1||media.some(r=>r.indexPolicy!=='exclude'))throw new Error('Media preview must remain excluded');
 const m=hubs[0].media;
 if(!m||m.activation!==false||m.newsletterEnabled!==false||!Array.isArray(m.activePartners)||m.activePartners.length||!Array.isArray(m.series)||!Array.isArray(m.placements)||!Array.isArray(m.categories))throw new Error('Media activation blocked');
 const books=new Map(routes.filter(r=>r.kind==='book-detail').map(r=>[r.book.id,r.book]));
 const fields=(rows,allowed,label)=>{const ids=new Set();for(const x of rows){if(!x||!SLUG.test(x.id)||ids.has(x.id)||Object.keys(x).some(k=>!allowed.includes(k)))throw new Error('Invalid '+label);ids.add(x.id);}};
 fields(m.series,['id','title','description','bookId','chapter','status'],'media series');
 const used=new Set();for(const s of m.series){const b=books.get(s.bookId);if(!b||used.has(s.bookId)||!Number.isInteger(s.chapter)||s.chapter<1||s.chapter>b.chapters.length||!text(s.title)||!text(s.description)||s.status!=='planned')throw new Error('Invalid media source');used.add(s.bookId);}
 if(used.size!==books.size)throw new Error('Missing book series');
 fields(m.placements,['id','title','basis','status','partner','approved'],'placement');
 for(const p of m.placements)if(!text(p.title)||!text(p.basis)||p.status!=='inactive'||p.partner!==null||p.approved!==false)throw new Error('Active or invalid placement');
 fields(m.categories,['id','label','review','status'],'partner category');
 for(const c of m.categories)if(!text(c.label)||!['standard-review','claims-review','separate-legal-review'].includes(c.review)||c.status!=='candidate')throw new Error('Invalid candidate category');
 if(Object.keys(m).some(k=>!['series','placements','categories','activePartners','activation','newsletterEnabled'].includes(k)))throw new Error('Unexpected media field');
}
