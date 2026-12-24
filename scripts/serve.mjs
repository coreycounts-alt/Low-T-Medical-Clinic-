import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPreviewServer} from '../src/lib/preview-server.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const dist=join(root,'dist');
const routes=JSON.parse(await readFile(join(root,'src/content/routes.json'),'utf8'));
await readFile(join(dist,'index.html'));
createPreviewServer({dist,routes}).listen(4173,'127.0.0.1',()=>console.log('Local preview: http://127.0.0.1:4173'));
