import {execFileSync} from 'node:child_process';
import {readFileSync,lstatSync} from 'node:fs';
const files = execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const forbiddenPath = /(^|\/)(private|recovery-archive|local-references|exports|secrets|credentials[^/]*)(\/|$)|(^|\/)\.env(?:\.|$)|\.(?:pem|key|p12|pfx|sql|dump|bak)$/i;
const secrets = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/,
  /\b(?:sk_(?:live|test)_[A-Za-z0-9]{20,}|rk_live_[A-Za-z0-9]{20,})\b/,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{30,}\b/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/,
  /https:\/\/(?:drive\.google\.com\/(?:drive\/folders|file\/d)|docs\.google\.com\/(?:document|spreadsheets|presentation)\/d)\/[A-Za-z0-9_-]{12,}/
];
let failed=false;
for (const f of files) {
  if (forbiddenPath.test(f) && !f.endsWith('.env.example')) {console.error('Prohibited tracked path: '+f);failed=true;continue;}
  if (lstatSync(f).isSymbolicLink()) {console.error('Tracked symlink requires review: '+f);failed=true;continue;}
  if (!/\.(?:md|json|mjs|js|ts|tsx|html|css|txt|yml|yaml|xml|svg|csv|example)$/.test(f) && !/(^|\/)\.(?:npmrc|gitignore|nvmrc)$/.test(f)) continue;
  const content=readFileSync(f,'utf8');
  if (secrets.some(re=>re.test(content))) {console.error('Potential restricted material in '+f+' (value omitted)');failed=true;}
}
if (failed) process.exitCode=1;
else console.log('Public-file guard passed ('+files.length+' tracked paths). This is not a comprehensive secret scan.');
