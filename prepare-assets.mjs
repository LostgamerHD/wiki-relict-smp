import { mkdirSync, cpSync, rmSync, readdirSync } from 'node:fs';
rmSync('public', {recursive:true, force:true});
mkdirSync('public');
const scripts=['atlas.js','script.js','ring-data.js','weapon-data.js','weapon-viewer.js','forum.js','wiki-search.js','application.js'];
for (const name of readdirSync('.')) {
  if (/\.html$|\.css$/.test(name) || [...scripts,'assets','_headers','_redirects','favicon.ico','robots.txt'].includes(name)) cpSync(name, `public/${name}`, {recursive:true,filter:src=>!src.replaceAll('\\','/').split('/').includes('ability-icons')});
}

// Add persistent links at build time, including on pages without JavaScript.
import { readFileSync,writeFileSync } from 'node:fs';
const legalLinks=`<div class="relict-legal" style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;padding:24px 12px 105px;color:#edce95;background:#14101f;font:15px/1.6 system-ui">
<a style="color:inherit" href="/legal.html#operator">Impressum</a><a style="color:inherit" href="/legal.html#privacy">Privacy · Datenschutz</a><a style="color:inherit" href="/legal.html#storage">Cookies</a><a style="color:inherit" href="/legal.html#terms">Community terms</a><a style="color:inherit" href="/legal.html#report">Report illegal content</a></div>`;
for(const name of readdirSync('public').filter(n=>n.endsWith('.html'))){
 const path='public/'+name;
 let html=readFileSync(path,'utf8');
 if(name==='join.html')html=html.replace(/<label class="consent">/,'<p>Only administrators can review your application. Read the <a href="/legal.html#applications" target="_blank" rel="noopener">application privacy notice</a>. Withdraw at any time by contacting the operator. Please omit sensitive information.</p>$&');
 html=html.replace(/<\/body>/i,legalLinks+'</body>');
 writeFileSync(path,html);
}
