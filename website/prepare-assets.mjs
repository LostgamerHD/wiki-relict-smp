import { mkdirSync, cpSync, rmSync, readdirSync } from 'node:fs';
rmSync('public', {recursive:true, force:true});
mkdirSync('public');
const scripts=['atlas.js','script.js','ring-data.js','weapon-data.js','weapon-viewer.js','forum.js','wiki-search.js','application.js'];
for (const name of readdirSync('.')) {
  if (/\.html$|\.css$/.test(name) || [...scripts,'assets','_headers','_redirects','favicon.ico','robots.txt'].includes(name)) cpSync(name, `public/${name}`, {recursive:true,filter:src=>!src.replaceAll('\\','/').split('/').includes('ability-icons')});
}
