import { mkdirSync, cpSync, rmSync, readdirSync } from 'node:fs';
rmSync('public', {recursive:true, force:true});
mkdirSync('public');
for (const name of readdirSync('.')) {
  if (/\.html$|\.css$/.test(name) || ['script.js','ring-data.js','weapon-data.js','weapon-viewer.js','forum.js','assets','_headers','_redirects','favicon.ico','robots.txt'].includes(name)) cpSync(name, `public/${name}`, {recursive:true});
}
