/** Editorial navigation only. No clinical predicates, diagnoses, scoring or recommendations. */
export const chapterAnchor = number => 'chapter-' + String(number).padStart(2,'0');
export const topicAnchor = id => 'collection-' + id.toLowerCase();
export function validateDiscovery(routes) {
  const paths=new Set(routes.map(r=>r.path));
  const hubs=routes.filter(r=>r.kind==='knowledge-index');
  const books=new Map();
  for(const r of routes.filter(r=>r.kind==='book-detail')) {
    if(books.has(r.book.id)) throw new Error('Duplicate book identity');
    books.set(r.book.id,r);
  }
  for(const r of routes) {
    if(r.indexPolicy!==undefined && !['include','exclude'].includes(r.indexPolicy)) throw new Error('Invalid index policy');
    if(r.kind==='metro-index') {
      if(!Array.isArray(r.metroGroups)||!r.metroGroups.length||r.indexPolicy!=='exclude') throw new Error('Historical directory must remain excluded pending verification');
      const regions=new Set(),cities=new Set();
      for(const g of r.metroGroups) {
        if(!['Midwest','Northeast','South','West'].includes(g.region)||regions.has(g.region)||!Array.isArray(g.cities)||!g.cities.length) throw new Error('Invalid region');
        regions.add(g.region);
        for(const c of g.cities) {
          if(typeof c!=='string'||!/^.{1,80}, [A-Z]{2}$/.test(c)||cities.has(c)) throw new Error('Invalid or duplicate city label');
          cities.add(c);
        }
      }
    }
  }
  if(!hubs.length) return;
  if(hubs.length!==1) throw new Error('One knowledge index required');
  const hub=hubs[0],d=hub.discovery;
  if(!d||!Array.isArray(d.topics)||!Array.isArray(d.chapters)||!Array.isArray(d.edges)) throw new Error('Invalid discovery registry');
  const ids=new Set(),chapterKeys=new Set(),edgeKeys=new Set();
  for(const t of d.topics) {
    if(!t||typeof t.id!=='string'||! /^[A-Z]{2}$/.test(t.id)||ids.has(t.id)||typeof t.title!=='string'||!t.title.trim()||t.title.length>100||typeof t.description!=='string'||!t.description.trim()||t.description.length>500||!['existing-root','new-collection'].includes(t.origin)||!Array.isArray(t.paths)||!t.paths.length||new Set(t.paths).size!==t.paths.length||t.paths.some(p=>!paths.has(p)||p===hub.path)) throw new Error('Invalid learning collection');
    ids.add(t.id);
  }
  for(const c of d.chapters) {
    const b=books.get(c?.bookId),key=c?.bookId+':'+c?.chapter;
    if(!b||!Number.isInteger(c.chapter)||c.chapter<1||c.chapter>b.book.chapters.length||!ids.has(c.topic)||chapterKeys.has(key)) throw new Error('Invalid or duplicate chapter assignment');
    chapterKeys.add(key);
  }
  for(const [id,r] of books)for(let n=1;n<=r.book.chapters.length;n++)if(!chapterKeys.has(id+':'+n))throw new Error('Unassigned book chapter');
  for(const x of d.edges) {
    const key=x?.from+'\n'+x?.to;
    if(!x||x.kind!=='related-reading'||!paths.has(x.from)||!paths.has(x.to)||x.from===x.to||edgeKeys.has(key))throw new Error('Invalid or duplicate editorial edge');
    edgeKeys.add(key);
  }
  for(const x of d.edges) if(!edgeKeys.has(x.to+'\n'+x.from))throw new Error('Missing reciprocal reading edge');
}
export const canIndex = r => r.status==='approved' && r.canonicalConfirmed===true && r.indexPolicy!=='exclude';
