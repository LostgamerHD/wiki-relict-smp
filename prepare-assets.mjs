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
 html=html.replace(/src="\/?script\.js(?:\?[^"]*)?"/g,'src="/script.js?v=17"');
 if(!html.includes('/community17.css'))html=html.replace('</head>','<link rel="stylesheet" href="/community17.css?v=17.1"></head>');
 if(name==='legal.html'&&!html.includes('Avatar-Rahmen werden')){
  html=html.replace('<h3>Wachssiegel und Lesestand</h3>','<h3>Wachssiegel und Lesestand</h3><p>Gespeicherte Avatar-Rahmen werden deinem Konto zugeordnet und bei Auswahl öffentlich angezeigt. Du kannst deinen Entwurf im Editor löschen. Saved avatar frame designs are linked to your account and publicly displayed when equipped. You can delete the design in the editor.</p>');
 }

 if(name==='legal.html'&&!html.includes('Wachssiegel und Lesestand')){
 const notice=`<h3>Wachssiegel und Lesestand</h3><p>Für die gewünschten Forumsfunktionen speichern wir pro Konto einen Siegelentwurf und den Lesestand von Diskussionen und Unterhaltungen. Der Lesestand ist nur für das eigene Konto bestimmt. Ein Profil-Siegel ist bei aktivierter Anzeige öffentlich. Gestempelte Beiträge und Nachrichten enthalten eine Kopie des damaligen Siegels und behalten diese beim Ändern oder Entfernen des Entwurfs. Für die Kopie gelten Sichtbarkeit und Löschung des jeweiligen Inhalts (Art. 6 Abs. 1 lit. b DSGVO).</p><p lang="en">Your saved design and read positions are linked to your account. Profile seals are public when enabled. Stamps remain with the original content, even if you later change or delete your design.</p>`;
 const marker=html.includes('<h3>Spielserver und Atlas')?'<h3>Spielserver und Atlas':'</main>';
 html=html.replace(marker,notice+marker);
 }
 if(name==='join.html')html=html.replace(/<label class="consent">/,'<p>Only administrators can review your application. Read the <a href="/legal.html#applications" target="_blank" rel="noopener">application privacy notice</a>. Withdraw at any time by contacting the operator. Please omit sensitive information.</p>$&');
 if(name==='legal.html'&&!html.includes('Avatar-Rahmen werden'))html=html.replace('<h3>Wachssiegel und Lesestand</h3>','<h3>Wachssiegel und Lesestand</h3><p>Gespeicherte Avatar-Rahmen werden deinem Konto zugeordnet und bei Auswahl öffentlich angezeigt. Du kannst deinen Entwurf im Editor löschen. Saved avatar frame designs are linked to your account and publicly displayed when equipped. You can delete the design in the editor.</p>');
 html=html.replace(/<\/body>/i,legalLinks+'</body>');
 writeFileSync(path,html);
}
