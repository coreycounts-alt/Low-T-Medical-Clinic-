import {readFile,mkdir,writeFile,rm} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {siteFiles} from '../src/lib/site.mjs';
const root = fileURLToPath(new URL('../',import.meta.url));
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && args[0] !== '--production')) throw new Error('Use npm run build or npm run build:production');
const production = args[0] === '--production';
const readJSON = async path => JSON.parse(await readFile(join(root,path),'utf8'));
const [routes,release,css,brandMark] = await Promise.all([readJSON('src/content/routes.json'),readJSON('src/content/release.json'),readFile(join(root,'src/styles/styles.css'),'utf8'),readFile(join(root,'src/assets/brand-mark.png'))]);
const files = siteFiles(routes,release,css,{production,releaseId:process.env.LOWT_RELEASE_ID,brandMark});
const dist = join(root,'dist');
await rm(dist,{recursive:true,force:true});
for (const [path,body] of files) {
  const dest = join(dist,path);
  await mkdir(dirname(dest),{recursive:true});
  await writeFile(dest,body);
}
console.log('Built '+routes.length+' '+(production?'approved production':'non-production')+' pages and 404 into dist/');
