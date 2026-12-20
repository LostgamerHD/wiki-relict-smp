(()=>{'use strict';const $=id=>document.getElementById(id),root=$('forum-content'),nav=$('forum-nav'),status=$('forum-status');if(!root)return;let data,view='home',current=0,memberReturn=null,memberFocus=0,feedCategory='All',feedSort='Hot',feedQuery='',messageTab='direct',adminTab='accounts';
const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};const panel=(p=root)=>{const n=el('section',null,p);n.className='fpanel';return n};const bar=p=>{const n=el('div',null,p);n.className='fbar';return n};const btn=(p,t,fn)=>{const n=el('button',t,p);n.type='button';n.onclick=()=>safe(fn);return n};let pending=0;const loader=el('div',null,root.parentNode);loader.className='relict-loader';loader.hidden=true;loader.setAttribute('role','status');const coin=el('img',null,loader);coin.src='/assets/relict-favicon.png';coin.alt='';el('span','Gathering souls…',loader);const safe=async fn=>{if(pending)return;pending++;root.setAttribute('aria-busy','true');loader.hidden=false;try{status.textContent='';await fn()}catch(e){status.textContent=e.message}finally{pending--;loader.hidden=true;root.removeAttribute('aria-busy')}};const api=async(a,b,id)=>{const r=await fetch('/api/forum?action='+encodeURIComponent(a)+(id?'&id='+encodeURIComponent(id):''),b===undefined?{}:{method:'POST',...(b instanceof FormData?{body:b}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})});const j=await r.json();if(!r.ok)throw Error(j.error||'Request failed');return j};const refresh=async()=>{data=await api('home');renderNav();await render();badges();signals();document.dispatchEvent(new CustomEvent('relict-view',{detail:view}))};const go=async(v,id=0)=>{view=v;current=id;await refresh();root.classList.remove('view-enter');void root.offsetWidth;root.classList.add('view-enter')};const act=async(a,b)=>{const j=await api(a,b);await refresh();if(j.recovery)status.textContent='Save this recovery code privately: '+j.recovery};const img=(p,id,cls='fimage')=>{if(!id)return;const n=el('img',null,p);n.src='/api/forum?action=image&id='+encodeURIComponent(id);n.className=cls;n.alt='Community image';n.loading='lazy';return n};const fields=(p,defs,submit,fn)=>{const f=el('form',null,p);f.method='post';const inputs={};for(const [key,label,type,opts,val] of defs){const l=el('label',label,f),n=el(type==='textarea'?'textarea':type==='select'?'select':'input',null,l);if(type==='select'){for(const o of opts){const v=el('option',Array.isArray(o)?o[1]:o,n);v.value=Array.isArray(o)?o[0]:o}}else if(type!=='textarea')n.type=type||'text';if(val!=null)n.value=val;if(type==='file')n.accept='image/png,image/jpeg,image/webp,image/gif';n.name=key;inputs[key]=n}let stamp;
if(data?.wax&&['Publish','Reply','Send reply','Send'].includes(submit)&&inputs.body){
 const line=el('label','Stamp with my seal',f);line.className='wax-check';stamp=el('input',null,line);stamp.type='checkbox';line.prepend(stamp);impression(line,data.wax.design)
}
el('button',submit,f).type='submit';f.onsubmit=e=>{e.preventDefault();safe(async()=>{const b={};for(const [k,n] of Object.entries(inputs)){if(n.type==='file'){if(n.files[0]){const fd=new FormData();fd.append('image',n.files[0]);b.image=(await api('upload',fd)).id}}else b[k]=n.value}if(stamp)b.stamp=stamp.checked;await fn(b)})};return f};const addons=[["none", "None"], ["pride0", "Pride \u2014 Royal Halo"], ["pride1", "Pride \u2014 Lion\u2019s Dominion"], ["pride2", "Pride \u2014 Divine Radiance"], ["greed0", "Greed \u2014 Materialism"], ["greed1", "Greed \u2014 Golden Touch"], ["greed2", "Greed \u2014 Avarice"], ["lust0", "Lust \u2014 Obsession"], ["lust1", "Lust \u2014 Temptation"], ["lust2", "Lust \u2014 Entanglement"], ["wrath0", "Wrath \u2014 Infernal Crown"], ["wrath1", "Wrath \u2014 Grievance"], ["wrath2", "Wrath \u2014 Retribution"], ["sloth0", "Sloth \u2014 Cloudwalker"], ["sloth1", "Sloth \u2014 Updraft"], ["sloth2", "Sloth \u2014 Cloud Pressure"], ["envy0", "Envy \u2014 Spider\u2019s Web"], ["envy1", "Envy \u2014 Golem\u2019s Guard"], ["envy2", "Envy \u2014 Transmutation"], ["gluttony0", "Gluttony \u2014 Ravenous Maw"], ["gluttony1", "Gluttony \u2014 Devour"], ["gluttony2", "Gluttony \u2014 Vomit Fangs"]];const frames=['Classic','Royal','Infernal','Spectral','Corrupted','Emerald','Celestial',"Pride \u2014 Lion Crest","Pride \u2014 Royal Aegis","Pride \u2014 Sun Crown","Greed \u2014 Gilded Vault","Greed \u2014 Emerald Hoard","Greed \u2014 Ore Bastion","Lust \u2014 Rose Embrace","Lust \u2014 Heart Locket","Lust \u2014 Thorn Veil","Wrath \u2014 Infernal Spikes","Wrath \u2014 Ember Shield","Wrath \u2014 Flame Crown","Sloth \u2014 Cloud Halo","Sloth \u2014 Wind Crest","Sloth \u2014 Storm Eye","Envy \u2014 Spider Web","Envy \u2014 Golem Plate","Envy \u2014 Shifting Crystal","Gluttony \u2014 Ravenous Jaws","Gluttony \u2014 Devouring Maw","Gluttony \u2014 Fang Cage"];const colors={Pride:'#efc65e',Greed:'#69d49a',Lust:'#f88fbe',Wrath:'#ff6945',Sloth:'#a0e3ff',Envy:'#b58aef',Gluttony:'#a9bf62'};const glyphs={pride0:'◌',pride1:'♛',pride2:'✦',greed0:'◆',greed1:'✧',greed2:'♦',lust0:'◉',lust1:'♥',lust2:'〰',wrath0:'▲',wrath1:'▪',wrath2:'✷',sloth0:'☁',sloth1:'〰',sloth2:'◎',envy0:'╳',envy1:'■',envy2:'✧',gluttony0:'❯',gluttony1:'●',gluttony2:'▼'};
let releaseDrafts=()=>{};
function paintBanner(card,u){
 card.classList.toggle('painted',!!(u.banner||u.localBanner));
 if(!u.banner&&!u.localBanner)return;
 const layer=el('div',null,card);layer.className='card-art';layer.setAttribute('aria-hidden','true');
 const pic=el('img',null,layer);pic.alt='';pic.loading='lazy';
 pic.src=u.localBanner||'/api/forum?action=image&id='+encodeURIComponent(u.banner)
}
function mediaEditor(form,member,drafts,update){
 const box=el('div');box.className='portrait-tools';form.before(box);
 releaseDrafts=()=>{for(const d of Object.values(drafts))if(d)URL.revokeObjectURL(d.url)};
 for(const key of ['avatar','banner']){
  const wide=key==='banner', title=wide?'Card background':'Profile picture';
  const col=el('section',null,box);el('strong',title,col);
  el('small',wide?'Wide · 1200 × 500':'Square · 512 × 512',col);
  const input=el('input',null,col);input.type='file';input.hidden=true;input.accept='image/jpeg,image/png,image/webp,image/gif';input.setAttribute('aria-label',title);
  const choose=btn(col,wide?'Choose banner':'Choose portrait',()=>input.click());
  const edit=btn(col,'Crop again',()=>open(drafts[key]?.source||'/api/forum?action=image&id='+encodeURIComponent(member[key])));
  const remove=btn(col,'Remove',()=>set(null));
  function sync(){edit.hidden=remove.hidden=!(key in drafts?drafts[key]:member[key])}
  function set(d){if(drafts[key])URL.revokeObjectURL(drafts[key].url);drafts[key]=d;sync();update()}
  sync();
  function open(source){cropDialog(source,wide,title,blob=>{set({source,blob,url:URL.createObjectURL(blob)});choose.focus({preventScroll:true})})}
  input.onchange=()=>{const file=input.files[0];input.value='';if(file)open(file)}
 }
 const publish=btn(box,'Save profile',()=>{});publish.onclick=()=>form.requestSubmit();publish.className='portrait-note';
 el('small','Images are public. Animated images become stills. Select Save profile to publish your changes.',box).className='portrait-note';
}
async function cropDialog(source,wide,title,done){
 const modal=el('dialog',null,document.body);modal.className='portrait-dialog';modal.setAttribute('aria-label','Crop '+title);
 el('small','RELICT  /  MEMBER CARD',modal);el('h2','Crop '+title.toLowerCase(),modal);
 const msg=el('p','Opening image…',modal);
 const c=el('canvas',null,modal);c.width=wide?1200:512;c.height=wide?500:512;c.tabIndex=0;
 c.setAttribute('aria-label','Drag or use arrow keys to position your image');
 const label=el('label','Zoom ',modal),pct=el('output','100%',label);
 const zoom=el('input',null,label);zoom.type='range';zoom.min=1;zoom.max=5;zoom.step=.01;zoom.value=1;zoom.setAttribute('aria-label','Zoom');
 const row=el('div',null,modal);
 function button(text,action){const b=el('button',text,row);b.type='button';b.onclick=action;return b}
 const reset=button('Reset',()=>{x=y=0;zoom.value=1;draw()});
 button('Cancel',()=>modal.close());
 const apply=button('Use crop',async()=>{
  apply.disabled=true;
  try{
   let blob;
   for(const q of [.94,.84,.72,.56]){
    blob=await new Promise(resolve=>c.toBlob(resolve,'image/webp',q));
    if(blob&&blob.size<=900000)break;
   }
   if(!blob||blob.size>900000)throw Error();
   if(modal.open){done(blob);modal.close()}
  }catch{msg.textContent='Could not save this crop. Try a smaller image.';apply.disabled=false}
 });
 apply.disabled=reset.disabled=zoom.disabled=true;
 const url=typeof source==='string'?source:URL.createObjectURL(source);
 modal.onclose=()=>{if(typeof source!=='string')URL.revokeObjectURL(url);modal.remove()};
 modal.showModal();
 const photo=new Image();let x=0,y=0,drag=null;
 const W=c.width,H=c.height,ctx=c.getContext('2d');
 function draw(){
  const z=Number(zoom.value),scale=Math.max(W/photo.naturalWidth,H/photo.naturalHeight)*z;
  const w=photo.naturalWidth*scale,h=photo.naturalHeight*scale;
  x=Math.max((W-w)/2,Math.min((w-W)/2,x));y=Math.max((H-h)/2,Math.min((h-H)/2,y));
  ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=scale<1;ctx.imageSmoothingQuality='high';
  ctx.drawImage(photo,(W-w)/2+x,(H-h)/2+y,w,h);pct.value=Math.round(z*100)+'%';
 }
 try{
  if(source.size>20*1024*1024)throw Error();
  photo.src=url;await photo.decode();if(!modal.open)return;
  if(!photo.naturalWidth||photo.naturalWidth*photo.naturalHeight>50000000)throw Error();
  msg.textContent='Drag to position or use the arrow keys. '+(wide?'Keep the subject near the center for narrow screens.':'Your frame may cover the corners.');
  apply.disabled=reset.disabled=zoom.disabled=false;draw();
 }catch{msg.textContent='Choose a valid PNG, JPEG, GIF or WebP under 20 MB and 50 megapixels.';return}
 zoom.oninput=draw;
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=e};
 c.onlostpointercapture=()=>drag=null;
 c.onpointermove=e=>{if(drag?.pointerId!==e.pointerId)return;x+=(e.clientX-drag.clientX)*W/c.clientWidth;y+=(e.clientY-drag.clientY)*H/c.clientHeight;drag=e;draw()};
 c.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];if(d){e.preventDefault();x+=d[0]*8;y+=d[1]*8;draw()}}
}

const avatar=(p,u)=>{const w=el('span',null,p);w.className='avatar-wrap';w.dataset.frame=frames.includes(u.frame)?u.frame:'Classic';const f=el('span',null,w);f.className='avatar-rim';const a=u.localAvatar?el('img',null,f):img(f,u.avatar,'favatar');if(u.localAvatar){a.src=u.localAvatar;a.alt='Portrait';a.className='favatar'}if(!a){const n=el('span',(u.name||'?').slice(0,1).toUpperCase(),f);n.className='avatar-placeholder'}if(u.frame==='Custom'&&u.custom_frame)customFrame(w,f,u.custom_frame);const effect=addons.some(x=>x[0]===u.addon)?u.addon:'none';if(effect!=='none'){const layer=el('span',null,w);layer.className='avatar-fx';layer.dataset.effect=effect;layer.setAttribute('aria-hidden','true');layer.style.setProperty('--fx',colors[effect.slice(0,-1).replace(/^./,x=>x.toUpperCase())]);for(let i=0;i<8;i++){const bit=el('i',glyphs[effect],layer);bit.style.setProperty('--i',i);bit.style.setProperty('--angle',i*45+'deg')}}if(u.motto){w.tabIndex=0;const bubble=el('span',u.motto,w);bubble.className='motto-bubble';w.setAttribute('aria-label','Motto: '+u.motto)}return w};
const epithets={Pride:'The Prideful',Greed:'The Greedy',Lust:'The Lustful',Wrath:'The Wrathful',Sloth:'The Slothful',Envy:'The Envious',Gluttony:'The Gluttonous'};const profileMeta=(p,u)=>{const m=el('div',null,p);m.className='profile-meta';for(const [label,value] of [['Origin',u.origin||'None'],['Occupation',u.occupation==='None'?'':u.occupation],['Alignment',u.alignment],['Religion',u.religion],['Honour',u.honour]]){if(!value)continue;const item=el('div',null,m);el('small',label,item);el('span',value,item)}return m};const themeCard=(p,u)=>{const job=u.occupation||'';const themed=job!==''&&job!=='None'&&job!=='Unemployed';p.classList.toggle('occupation-card',themed);if(themed)p.dataset.occupation=job;else delete p.dataset.occupation;p.style.removeProperty('--job');if(themed&&/^#[0-9a-f]{6}$/i.test(u.occupation_color||''))p.style.setProperty('--job',u.occupation_color);};const openMember=async id=>{memberReturn={view,current};memberFocus=id;await go('members',id)};const person=(p,u,linked=false)=>{const n=el('div',null,p);n.className='fperson';const av=avatar(n,u);const uid=Object.hasOwn(u,"profile_id")?u.profile_id:(u.uid||u.id);if(uid&&(linked||view==='members')){av.tabIndex=0;av.setAttribute('role','button');av.setAttribute('aria-haspopup','dialog');av.setAttribute('aria-label','Actions for '+(u.name||'member')+(u.motto?' · '+u.motto:''));av.classList.add('avatar-actions');av.onclick=()=>memberActions(av,u,uid);av.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();memberActions(av,u,uid)}}}const identity=el('div',null,n);identity.className='character-identity';const line=el('div',null,identity);line.className='character-name';const t=el('strong',u.name||'Deleted member',line);if(linked&&uid){t.classList.add('profile-link');t.tabIndex=0;t.setAttribute('role','link');t.onclick=()=>safe(()=>openMember(uid));t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();safe(()=>openMember(uid))}}}if(u.character_status){const st=el('small',u.character_status,line);st.className='character-status';st.dataset.status=u.character_status}if(u.rp_title)el('div',u.rp_title,identity).className='character-title';if(u.character_name)el('small',u.character_name,identity);if(linked&&u.occupation&&u.occupation!=='None'){const job=el('small',u.occupation,identity);job.className='thread-occupation';if(/^#[0-9a-f]{6}$/i.test(u.occupation_color||''))job.style.color=u.occupation_color;}if(/^#[0-9a-f]{6}$/i.test(u.color||''))t.style.color=u.color;if(u.ring&&u.ring!=='None'){const i=el('img',null,n);i.className='ring';i.src='assets/full-'+u.ring.toLowerCase()+'.png';i.alt=u.ring;const e=el('small',epithets[u.ring],n);e.style.color=colors[u.ring]}if(u.role&&u.role!=='member')el('small',u.role==='admin'?'Server Creator':u.role,n);return n};const body=(p,t)=>{el('div',t.body,p).className='fpost';img(p,t.image);impression(p,t.stamp)};const file=['image','Attach image (max 900 KB)','file'];const staff=()=>['admin','moderator'].includes(data.me?.role);const admin=()=>data.me?.role==='admin';const users=()=>data.users.map(u=>[u.id,u.name]);
const motifs={
 Sun:'M0 -46L9 -28L27 -37L23 -17L44 -14L29 0L44 14L23 17L27 37L9 28L0 46L-9 28L-27 37L-23 17L-44 14L-29 0L-44 -14L-23 -17L-27 -37L-9 -28Z',
 Moon:'M15 -40A42 42 0 1 0 41 16A36 36 0 0 1 15 -40Z',
 Star:'M0 -46L10 -11L40 0L10 11L0 46L-10 11L-40 0L-10 -11Z',
 Heart:'M0 39C-8 26 -41 7 -41 -15C-41 -40 -13 -45 0 -24C13 -45 41 -40 41 -15C41 7 8 26 0 39Z',
 Crown:'M-40 -22L-18 -6L0 -35L18 -6L40 -22L30 19H-30ZM-30 24H30V31H-30Z',
 Sword:'M0 -48L7 -34V15H26V22H4V36L9 41L0 48L-9 41L-4 36V22H-26V15H-7V-34Z',
 Cross:'M-8 -43H8V-18H32V-4H8V43H-8V-4H-32V-18H-8Z',
 Diamond:'M0 -44L34 0L0 44L-34 0ZM0 -30L-23 0L0 30L23 0Z',
 Band:'M-70 -11H70V11H-70Z',Chevron:'M-65 4L0 -30L65 4V22L0 -12L-65 22Z',
 Ring:'M-43 0a43 43 0 1 0 86 0a43 43 0 1 0 -86 0M-38 0a38 38 0 1 0 76 0a38 38 0 1 0 -76 0',
 Shield:'M0 -43Q17 -32 36 -32V-5Q36 24 0 44Q-36 24 -36 -5V-32Q-17 -32 0 -43Z',
 Split:'M0 -60H60V60H0Z',Rune:'M-5 -45H5L32 -19L5 5V42H-5V10L-27 30V17L-5 -3ZM5 -30V-8L18 -19Z',
 Wings:'M-5 -3L-48 -29L-39 -8L-26 -3L-39 -4L-30 7L-19 10L-30 11L-5 25ZM5 -3L48 -29L39 -8L26 -3L39 -4L30 7L19 10L30 11L5 25Z',
 Flame:'M-3 -47C22 -24 -2 -17 22 -6Q31 -15 26 -24C57 20 19 43 0 43C-40 41 -44 5 -25 -15Q-23 0 -13 0C-24 -20 2 -24 -3 -47Z'
};
let waxSerial=0;
function impression(host,raw,cls=''){
 if(!raw)return;
 const d=typeof raw==='string'?JSON.parse(raw):raw;
 const ns='http://www.w3.org/2000/svg',id='wax'+(++waxSerial);
 function node(parent,name,attrs){const n=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n}
 const svg=node(host,'svg',{viewBox:'-80 -80 160 160',class:'wax-print '+cls,role:'img','aria-label':'Wax seal '+d.text});
 node(svg,'title',{}).textContent='Wax seal · '+(d.text||'Relict');
 const defs=node(svg,'defs',{}),clip=node(defs,'clipPath',{id});
 node(clip,'circle',{r:48});
 const contour='M-10 -70Q-3 -76 10 -71Q22 -68 32 -66Q45 -64 51 -51Q63 -47 65 -33Q75 -20 70 -6Q79 12 68 23Q68 38 54 46Q47 64 30 63Q18 76 4 70Q-10 77 -23 69Q-45 67 -49 52Q-67 46 -65 30Q-76 21 -70 4Q-78 -17 -65 -29Q-63 -48 -48 -51Q-40 -67 -26 -66Z';
 node(svg,'path',{d:contour,fill:d.base});
 node(svg,'circle',{r:56,fill:'none',stroke:'#f4d8ac','stroke-opacity':.8,'stroke-width':2.2});
 const g=node(svg,'g',{'clip-path':'url(#'+id+')'});
 for(const l of d.layers)if(Object.hasOwn(motifs,l.shape)){
 const layer=node(g,'g',{transform:'translate(0 '+l.y+') rotate('+l.turn+') scale('+l.size/100+')'});
 node(layer,'path',{d:motifs[l.shape],fill:l.color,'fill-rule':'evenodd'})
 }
 if(d.text){const raised=d.layers.some(l=>l.y<0),lower=d.layers.some(l=>l.y>0);const size=Math.min(raised||lower?32:53,96/Array.from(d.text).length);
 const text=node(g,'text',{x:0,y:size*.33+(raised&&!lower?9:lower&&!raised?-9:0),'text-anchor':'middle','font-family':'Georgia,serif','font-size':size,'font-weight':700,fill:d.ink,textLength:Math.min(76,size*.75*Array.from(d.text).length),lengthAdjust:'spacingAndGlyphs'});text.textContent=d.text}
 return svg
}
function waxStudio(){
 const saved=data.wax,initial=()=>saved?{...JSON.parse(saved.design),show:!!saved.shown}:{base:'#ae2845',ink:'#ffedbb',text:data.me.name[0].toUpperCase(),show:true,layers:[{shape:'Ring',size:100,color:'#f7c37a',turn:0,y:0},{shape:'Crown',size:35,color:'#f7c37a',turn:0,y:-22}]};
 let d=initial();
 el('h2','Wax seal creator',root);el('p','Build from the bottom layer up. Stamped letters and posts keep their original impression.',root);
 const grid=el('div',null,root);grid.className='wax-grid';
 const side=panel(grid),tools=panel(grid);side.classList.add('wax-side');
 const preview=el('div',null,side);preview.className='wax-desk';
 const feedback=el('small','',side);feedback.setAttribute('role','status');
 function paint(){preview.replaceChildren();impression(preview,d);feedback.textContent='Unsaved changes'}
 function field(p,label,obj,k,type,opts){
 const l=el('label',label,p),n=el(opts?'select':'input',null,l);
 if(opts)for(const v of opts)el('option',v,n).value=v;else n.type=type;
 if(type==='checkbox')n.checked=obj[k];else n.value=obj[k];
 n.oninput=()=>{obj[k]=type==='checkbox'?n.checked:typeof obj[k]==='number'?Number(n.value):n.value;paint()};return n
 }
 function controls(){
 tools.replaceChildren();el('h3','Wax & lettering',tools);
 const row=bar(tools);field(row,'Wax',d,'base','color');field(row,'Lettering',d,'ink','color');
 const swatches=bar(tools);
 for(const [name,base] of Object.entries({Pride:'#c78821',Greed:'#198666',Lust:'#be3467',Wrath:'#cc2f1e',Sloth:'#3188b2',Envy:'#784bb5',Gluttony:'#71833a'})){
 const b=btn(swatches,'',()=>{d.base=base;controls()});b.title=name;b.setAttribute('aria-label',name+' wax');b.className='ring-wax';b.style.backgroundColor=base
 }
 const txt=field(tools,'Inscription · up to 8 characters',d,'text','text');txt.maxLength=8;txt.placeholder='RELICT';
 field(tools,'Show on my member card',d,'show','checkbox').parentNode.className='wax-check';
 el('h3','Layers · '+d.layers.length+' / 5',tools);
 d.layers.forEach((l,i)=>{
 const box=el('div',null,tools);box.className='wax-layer';
 const head=bar(box);el('strong','Layer '+(i+1),head);
 const swap=j=>{[d.layers[i],d.layers[j]]=[d.layers[j],d.layers[i]];controls()};
 btn(head,'Back',()=>swap(i-1)).disabled=!i;btn(head,'Forward',()=>swap(i+1)).disabled=i===d.layers.length-1;
 btn(head,'Remove',()=>{d.layers.splice(i,1);controls()});
 const options=bar(box);field(options,'Motif',l,'shape',null,Object.keys(motifs));field(options,'Color',l,'color','color');
 field(options,'Size %',l,'size',null,[35,50,65,80,100]);field(options,'Rotate °',l,'turn',null,[0,45,90,135,180,225,270,315]);
 const pos=field(options,'Position',l,'y',null,[-22,0,22]);['Top','Center','Bottom'].forEach((v,i)=>pos.options[i].textContent=v)
 });
 btn(tools,'＋ Add layer',()=>{d.layers.push({shape:'Star',color:d.ink,size:65,turn:0,y:0});controls()}).disabled=d.layers.length>=5;
 paint()
 }
 btn(side,'Save seal',async()=>{try{await api('saveWax',{design:d});await refresh();root.querySelector('.wax-side small').textContent='Seal saved ✓'}catch(e){feedback.textContent=e.message}}).className='primary-action';
 btn(side,'Reset edits',()=>{d=initial();controls();feedback.textContent=saved?'Saved seal':'New design'});
 if(saved)btn(side,'Delete seal',async()=>{if(confirm('Remove your saved seal? Existing stamps will remain.'))await act('saveWax',{design:null})});
 controls();feedback.textContent=saved?'Saved seal':'New design';
}
let alerts=null,signalVersion=0,signalOwner=0;
const originalTitle=document.title;
function badges(){
 const total=rows=>rows?.reduce((a,r)=>a+r.n,0)||0;
 const dm=total(alerts?.direct),rooms=total(alerts?.rooms),posts=alerts?.threads?.n||0;
 document.title=(dm+rooms+posts?'('+(dm+rooms+posts)+') ':'')+originalTitle;
 for(const n of document.querySelectorAll('[data-unread]')){
 const [k,id]=n.dataset.unread.split(':');
 const count=id?alerts?.[k]?.find(x=>x.peer===Number(id))?.n:({home:posts,messages:dm+rooms,direct:dm,rooms})[k];
 let chip=n.querySelector('.wax-badge');
 if(count&&(!n.classList.contains('forum-group-toggle')||n.getAttribute('aria-expanded')==='false')){if(!chip){chip=el('span',null,n);chip.className='wax-badge'}chip.textContent=count;chip.setAttribute('aria-label',count+' new')}else chip?.remove()
 }
 updateSidebar();const note=root.querySelector('.new-threads');
 if(note){note.hidden=!posts;note.textContent=posts+' new discussion'+(posts===1?'':'s')+' · Show newest & clear badge'}
}
async function signals(){
 const ver=++signalVersion;
 if(!data?.me){alerts=null;signalOwner=0;badges();return}
 if(signalOwner!==data.me.id){alerts=null;signalOwner=data.me.id;badges()}
 try{const a=await api('signals');if(ver===signalVersion){alerts=a;badges()}}catch{}
}
async function acknowledge(channel,peer,last){
 if(!last||!data?.me||document.hidden)return;
 try{await api('seen',{channel,peer,last});await signals()}catch{}
}
setInterval(()=>{if(data?.me&&!document.hidden&&!pending)signals()},25000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&data?.me)signals()});
const frameShapes={
 Square:'polygon(4% 4%,96% 4%,96% 96%,4% 96%)',
 Round:'circle(49%)',
 Shield:'polygon(4% 5%,96% 5%,96% 65%,50% 100%,4% 65%)',
 Octagon:'polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%)',
 Diamond:'polygon(50% 0,100% 50%,50% 100%,0 50%)',
 Crown:'polygon(0 3%,30% 16%,50% 0,70% 16%,100% 3%,94% 80%,50% 100%,6% 80%)',
 Spiked:'polygon(0 0,34% 10%,50% 0,66% 10%,100% 0,90% 34%,100% 50%,90% 66%,100% 100%,66% 90%,50% 100%,34% 90%,0 100%,10% 66%,0 50%,10% 34%)',
 Heart:'polygon(50% 17%,72% 0,90% 8%,100% 30%,92% 56%,50% 100%,8% 56%,0 30%,10% 8%,28% 0)'
};
const frameMotifs={None:'',Star:'✦',Crown:'♛',Cross:'✚',Heart:'♥',Moon:'☾',Diamond:'◆',Rune:'ᛟ',Sword:'⚔'};
// V17 single-emblem designs are interpreted without changing the saved record.
const defaultEmblem=(index,motif='None')=>({motif,x:50,y:index===0?7:93,size:18});
function frameEmblems(design){
 const layers=Array.isArray(design.emblems)?design.emblems:[defaultEmblem(0,design.motif||'None')];
 return [0,1].map(i=>({...defaultEmblem(i),...layers[i]}));
}
function customFrame(w,f,raw){
 if(!raw)return;
 const d=typeof raw==='string'?JSON.parse(raw):raw;
 w.dataset.frame='Custom';w.style.setProperty('--shape',frameShapes[d.shape]||frameShapes.Square);
 w.style.setProperty('--custom-main',d.main);w.style.setProperty('--custom-trim',d.trim);
 w.style.setProperty('--custom-thickness',d.thickness+'px');
 w.style.setProperty('--inner',d.shape==='Round'?'circle(50%)':d.shape==='Diamond'?'polygon(50% 0,100% 50%,50% 100%,0 50%)':'none');
 w.dataset.finish=d.finish;
 for(const emblem of frameEmblems(d)){
  const glyph=frameMotifs[emblem.motif];if(!glyph)continue;
  const n=el('span',glyph,w);n.className='frame-emblem';n.setAttribute('aria-hidden','true');
  n.style.left=emblem.x+'%';n.style.top=emblem.y+'%';n.style.setProperty('--emblem-size',emblem.size);
 }
}
function frameStudio(){
 const saved=data.frameDesign,original=saved?JSON.parse(saved):{shape:'Shield',main:'#bd637f',trim:'#f1d398',thickness:5,finish:'Double',motif:'Crown'};
 let d={...original,emblems:frameEmblems(original)};delete d.motif;
 el('h2','Avatar frame editor',root);
 const grid=el('div',null,root);grid.className='frame-studio';
 const preview=panel(grid),form=panel(grid);const spot=el('div',null,preview);spot.className='frame-preview';
 function draw(){spot.replaceChildren();avatar(spot,{...data.me,frame:'Custom',custom_frame:d,motto:''})}
 function field(label,key,options){
 const l=el('label',label,form),n=el(options?'select':'input',null,l);
 if(options){for(const v of options)el('option',v,n).value=v}else n.type='color';
 n.value=d[key];n.addEventListener('input',()=>{d[key]=key==='thickness'?Number(n.value):n.value;draw()})
 }
 field('Shape','shape',Object.keys(frameShapes));field('Main color','main');field('Accent color','trim');field('Border thickness','thickness',[3,5,7,9]);field('Border style','finish',['Solid','Double','Split']);
 for(let i=0;i<2;i++){
  const group=el('fieldset',null,form);group.className='frame-emblem-editor';el('legend','Emblem '+(i+1),group);
  const label=el('label','Symbol',group),select=el('select',null,label);
  select.setAttribute('aria-label','Emblem '+(i+1)+' symbol');
  for(const [name,glyph] of Object.entries(frameMotifs))el('option',glyph?glyph+'  '+name:'None',select).value=name;
  select.value=d.emblems[i].motif;
  const sliders=[];
  function slider(title,key,min,max){
   const row=el('label',null,group);row.className='emblem-range';
   const head=el('span',title,row),value=el('output',d.emblems[i][key]+'%',head);
   const input=el('input',null,row);input.type='range';input.min=min;input.max=max;input.step=1;input.value=d.emblems[i][key];
   input.setAttribute('aria-label','Emblem '+(i+1)+' '+title);
   input.addEventListener('input',()=>{d.emblems[i][key]=Number(input.value);value.textContent=input.value+'%';draw()});
   sliders.push({input,value,key});
  }
  slider('Size','size',10,40);
  slider('Horizontal position','x',0,100);
  slider('Vertical position','y',0,100);
  function enable(){for(const {input} of sliders)input.disabled=select.value==='None'}
  select.addEventListener('change',()=>{d.emblems[i].motif=select.value;enable();draw()});
  btn(group,'Reset placement',()=>{Object.assign(d.emblems[i],defaultEmblem(i,select.value));for(const {input,value,key} of sliders){input.value=d.emblems[i][key];value.textContent=input.value+'%'}draw()});
  enable();
 }
 btn(preview,'Save custom frame',async()=>{await api('saveFrame',{design:d});await refresh();status.textContent='Frame saved. Select Custom avatar frame in My profile.'}).className='primary-action';
 btn(preview,'My profile',()=>go('profile'));
 if(saved)btn(preview,'Delete custom frame',async()=>{if(confirm('Delete your custom frame? Your profile will return to Classic if it is equipped.'))await act('saveFrame',{design:null})});
 draw();
}
let memberDialog;
function memberActions(anchor,u,uid){
 if(memberDialog?.open)memberDialog.close();
 const dialog=el('dialog',null,document.body);memberDialog=dialog;dialog.className='member-action-dialog';dialog.setAttribute('aria-label','Actions for '+(u.name||'member'));
 const header=bar(dialog);el('strong',u.name||'Member',header);btn(header,'Close',()=>dialog.close());
 const action=(title,fn)=>btn(dialog,title,()=>{dialog.close();return fn()});
 if(view!=='members')action('View profile',()=>openMember(uid));
 if(data.me?.id===uid){action('Edit my profile',()=>go('profile'))}
 else if(data.me){
 const blocked=data.blocked?.includes(uid);
 if(!blocked)action('Send message',()=>go('dm',uid));
 action(blocked?'Unblock':'Block contact',()=>act('block',{id:uid,enabled:!blocked}));
 action('Report profile',async()=>{const reason=prompt('What should moderators review?');if(reason){await api('profileReport',{id:uid,body:reason});status.textContent='Report sent.'}});
 }
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{dialog.remove();if(anchor.isConnected)anchor.focus({preventScroll:true})},{once:true});
 dialog.showModal();
}
const smallScreen=matchMedia('(max-width:760px)');
const layout=nav.parentElement;
const navToggle=el('button',null);navToggle.type='button';navToggle.id='forum-toggle';navToggle.setAttribute('aria-controls','forum-nav');navToggle.className='forum-toggle';
layout.before(navToggle);let sidebarOpen=!smallScreen.matches;const shutGroups=new Set();
function updateSidebar(){layout.classList.toggle('sidebar-hidden',!sidebarOpen);nav.hidden=!sidebarOpen;navToggle.setAttribute('aria-expanded',String(sidebarOpen));navToggle.textContent=sidebarOpen?'☰ Hide forum menu':'☰ Open forum menu';const n=(alerts?.threads?.n||0)+[...(alerts?.direct||[]),...(alerts?.rooms||[])].reduce((a,r)=>a+r.n,0);if(!sidebarOpen&&n){const badge=el('span',n,navToggle);badge.className='wax-badge'}}
navToggle.onclick=()=>{sidebarOpen=!sidebarOpen;updateSidebar();if(sidebarOpen)nav.classList.add('nav-reveal')};
smallScreen.addEventListener('change',()=>{sidebarOpen=!smallScreen.matches;updateSidebar()});
function renderNav(){
 nav.replaceChildren();
 const group=(name,links)=>{
 const box=el('div',null,nav);box.className='forum-nav-group';
 const toggle=el('button',name,box);toggle.type='button';toggle.className='forum-group-toggle';
 const contents=el('div',null,box);contents.className='forum-group-items';contents.hidden=shutGroups.has(name);
 const update=()=>{contents.hidden=shutGroups.has(name);toggle.setAttribute('aria-expanded',String(!contents.hidden));toggle.textContent=(contents.hidden?'▸ ':'▾ ')+name};
 toggle.onclick=()=>{if(shutGroups.has(name))shutGroups.delete(name);else shutGroups.add(name);update();badges()};update();
 for(const [v,t,icon] of links){const n=btn(contents,icon+'  '+t,async()=>{if(smallScreen.matches){sidebarOpen=false;updateSidebar()}await go(v)});if(v==='home'||v==='messages')n.dataset.unread=v;n.setAttribute('aria-current',view===v||(v==='home'&&['thread','compose'].includes(view))||(v==='messages'&&['dm','room'].includes(view))||(v==='alliances'&&view==='alliance')?'page':'false')}
 if(name==='Community')toggle.dataset.unread='home';if(name==='Your account')toggle.dataset.unread='messages';
 };
 group('Community',[['home','Discussions','▤'],['members','Members','♙'],['alliances','Alliances','⚑'],...(data.me?[['atlas','Heartlands Atlas','⌖']]:[])]);
 if(data.me){
 group('Your account',[['messages','Messages & rooms','✉'],['profile','My profile','◈'],['privacy','Privacy & security','◇'],...(staff()?[['admin','Administration','⚙']]:[])]);
 group('Customization',[['frame','Avatar frame editor','◇'],['wax','Wax seal creator','✦']]);
 const g=el('div',null,nav);g.className='forum-nav-group';el('small','Signed in as '+data.me.name,g);btn(g,'Sign out',async()=>{await api('logout',{});await go('home')});
 }else group('Account',[['login','Sign in','↪'],['register','Register','✦'],['recover','Recover account','⚿']]);
 const g=el('div',null,nav);g.className='forum-nav-group';btn(g,document.documentElement.classList.contains('no-avatar-motion')?'Enable effects':'Disable effects',()=>{const off=document.documentElement.classList.toggle('no-avatar-motion');try{localStorage.setItem('relict-no-motion',off?'1':'0')}catch{}renderNav();badges()});
 updateSidebar()
}
async function render(){releaseDrafts();root.replaceChildren();const me=data.me;if(!me&&view==='profile'){await go('login');return}
if(view==='frame'){if(!me)return go('login');frameStudio();return}
if(view==='wax'){if(!me)return go('login');waxStudio();return}
if(view==='privacy'){
 if(!me)return go('login');
 const p=panel();el('h2','Privacy & security',p);
 const link=(box,t,url)=>{const a=el('a',t,box);a.href=url;return a};
 const links=bar(p);link(links,'Privacy notice','/legal.html#privacy');link(links,'Report illegal content','/legal.html#report');
 el('p','Profiles, pictures, banners and open discussions are public. Use a nickname. Keep personal contact details out of your profile.',p);
 btn(p,'Edit public profile',()=>go('profile'));
 btn(p,'Sign out on other devices',async()=>{await api('otherSessions',{});status.textContent='Other sessions signed out.'});
 btn(p,'Reset motion preference',()=>{localStorage.removeItem('relict-no-motion');document.documentElement.classList.remove('no-avatar-motion');renderNav();status.textContent='Motion preference cleared.'});
 const blocks=panel();el('h3','Blocked members',blocks);el('p','Blocking stops new DMs and room invitations in both directions. Existing conversations, shared rooms and public posts stay visible.',blocks);
 if(!data.blocked?.length)el('small','No blocked members.',blocks);
 for(const id of data.blocked||[])btn(blocks,'Unblock '+(data.users.find(u=>u.id===id)?.name||'#'+id),()=>act('block',{id,enabled:false}));
 const currentPass=['password','Current password','password'];
 function secure(parent,defs,title,cb){
  const form=fields(parent,defs,title,cb);
  for(const n of form.querySelectorAll('input')){n.required=true;if(n.type==='password'){n.maxLength=128;n.autocomplete=n.name==='password'?'current-password':'new-password'}}
  return form
 }
 const pass=panel();el('h3','Change password',pass);
 el('p','This signs you out on all devices. Keep your recovery code private.',pass);
 secure(pass,[currentPass,['next','New password · 12–128 characters','password'],['repeat','Repeat new password','password']],'Change password',async b=>{
  if(b.next!==b.repeat)throw Error('Passwords do not match');
  await api('changePassword',{password:b.password,next:b.next});await go('login');status.textContent='Password changed. Sign in again.'
 });
 const exp=panel();el('h3','Download my forum data',exp);
 el('p','Includes your profile, posts, votes, sent messages, room activity, markers and a list of your uploads. Images are available separately below after export. Contact the operator about applications, server data or a full access request.',exp);
 const form=secure(exp,[currentPass],'Download JSON',async b=>{
  form.reset();const out=await api('exportMine',b);
  const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.download='Relict-my-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  files.replaceChildren();out.uploads.forEach((f,i)=>{const l=link(files,'Image '+(i+1),'/api/forum?action=image&id='+encodeURIComponent(f.id));l.download='relict-'+(i+1)+'.'+f.mime.split('/')[1]})
 });
 const files=bar(exp);
 const del=panel();el('h3','Delete account',del);
 el('p','This permanently erases your forum profile, uploads, markers, votes, room messages and DM history on both sides. Your posts become empty placeholders so others keep their replies. Applications, game records, backups and other people’s copies are separate. Contact the operator for assistance.',del);
 if(admin())el('p','Transfer administration before requesting deletion from the operator.',del);
 else secure(del,[currentPass,['confirm','Type your username exactly to confirm','text']],'Delete my account',async b=>{
  if(b.confirm!==me.name)throw Error('Enter your exact username');
  if(!confirm('Permanently delete your forum account and content? This cannot be undone.'))return;
  await api('eraseMine',b);await go('home');status.textContent='Forum account deleted.'
 });
 return
}
if(['login','register','recover','bootstrap'].includes(view)){const p=panel();el('h2',({login:'Sign in',register:'Become a Chosen',recover:'Recover account',bootstrap:'Owner setup'})[view],p);const defs=[['name','Username','text'],['password',view==='recover'?'New password (12+ characters)':'Password','password']];if(view==='recover')defs.push(['recovery','Recovery code','password']);if(view==='bootstrap')defs.push(['secret','Cloudflare setup secret','password']);const reg=fields(p,defs,'Continue',async b=>{if(view==='register')b.rules=reg.querySelector('input[type=checkbox]').checked;const j=await api(view,b);await go('home');status.textContent=j.recovery?'Save this recovery code privately: '+j.recovery+(j.pending?' — awaiting admin approval.':''):'Signed in.'});if(view==='register'){
const notice=el('div');reg.lastElementChild.before(notice);
notice.innerHTML='<p>Use a nickname. Approved profiles are public. <a href="/legal.html#privacy" target="_blank" rel="noopener">Privacy notice</a></p><label style="display:flex;align-items:center;gap:12px"><input style="width:auto" type="checkbox" required> I accept the <a href="/legal.html#terms" target="_blank" rel="noopener">Community terms</a></label>';
}return}
if(view==='atlas'){if(!me)return go('login');return window.openAtlas(root,me,api)}if(view==='compose'){if(!me){await go('login');return}const p=panel();btn(p,'← Discussions',()=>go('home'));el('h2','Create a post',p);fields(p,[['category','Category','select',data.cats.filter(c=>staff()||c!=='Announcements'),feedCategory==='All'?'General Discussion':feedCategory],['title','Title','text'],['rp_tag','Roleplay mode','select',['OOC','IC']],['body','Post','textarea'],file,...(data.membership?[['aid','Visibility','select',[[0,'Public'],[data.membership.aid,'Alliance only']]]]:[])],'Publish',async b=>{await api('thread',b);await go('home')});return}
if(view==='home'){const head=el('div',null,root);head.className='feed-heading';const lead=el('div',null,head);el('h2','Discussions',lead);el('p','Share discoveries, tell stories and make your voice heard.',lead);btn(head,me?'＋ Create post':'Sign in to post',()=>go(me?'compose':'login')).className='primary-action';const filter=el('div',null,root);filter.className='feed-filter';const search=el('input',null,filter);search.placeholder='Search discussions';search.setAttribute('aria-label','Search discussions');search.value=feedQuery;const category=el('select',null,filter);category.setAttribute('aria-label','Category');for(const c of ['All',...data.cats]){const n=el('option',c,category);n.value=c}category.value=feedCategory;const sort=el('select',null,filter);sort.setAttribute('aria-label','Sort posts');for(const c of ['Hot','New','Top'])el('option',c,sort);sort.value=feedSort;
if(me){const note=btn(root,'Show newest',async()=>{const last=alerts?.threads.last;feedSort='New';feedCategory='All';feedQuery='';await go('home');await acknowledge('feed',0,last)});note.className='new-threads';note.hidden=true;
}
const list=el('div',null,root);list.className='thread-feed';function draw(){list.replaceChildren();const rows=data.threads.filter(t=>(feedCategory==='All'||t.category===feedCategory)&&(t.title+' '+t.body+' '+t.category).toLowerCase().includes(feedQuery.toLowerCase()));const score=t=>(t.likes||0)-(t.dislikes||0);const hot=t=>(score(t)+Math.log1p(t.reply_count||0)*2)/(1+Math.max(0,Date.now()-Date.parse((t.created||'').replace(' ','T')+'Z'))/86400000)||0;rows.sort((a,b)=>(b.pinned-a.pinned)||(feedSort==='Top'?score(b)-score(a):feedSort==='Hot'?hot(b)-hot(a):b.id-a.id)||b.id-a.id);if(!rows.length)el('p','No posts found.',list);for(const t of rows){const p=panel(list);p.classList.add('reddit-post');voteBar(p,t,true);const content=el('div',null,p);content.className='reddit-content';const meta=el('div',null,content);meta.className='post-meta';el('strong',t.category,meta);el('small',(t.rp_tag||'OOC')+(t.aid?' · Alliance only':'')+(t.pinned?' · Pinned':'')+(t.created?' · '+t.created.slice(0,10):''),meta);person(content,t,true);const title=btn(content,t.title,()=>go('thread',t.id));title.className='post-title';el('p',t.body.length>420?t.body.slice(0,420)+'…':t.body,content).className='post-excerpt';if(t.image){const thumb=img(content,t.image,'feed-image');thumb.alt='Post attachment'}impression(content,t.stamp);const barActions=bar(content);btn(barActions,'💬 '+(t.reply_count||0)+' comments',()=>go('thread',t.id));if(me)btn(barActions,'Report',()=>{const reason=prompt('Reason for report');if(reason)return act('report',{kind:'threads',id:t.id,body:reason})});}}
search.oninput=()=>{feedQuery=search.value;draw()};category.onchange=()=>{feedCategory=category.value;draw()};sort.onchange=()=>{feedSort=sort.value;draw()};draw();return}
if(view==='thread'){const {thread:t,replies}=await api('thread',undefined,current);const p=panel();p.classList.add('discussion-detail');el('h2',t.title,p);btn(p,'← Discussions',()=>go('home'));person(p,t,true);el('small',t.category+' · '+(t.rp_tag||'OOC')+(t.locked?' · Locked':''),p);body(p,t);voteBar(p,t);controls(p,t,'threads');if(me){if(staff()){btn(p,t.locked?'Unlock':'Lock',()=>act('moderate',{id:t.id,field:'locked',value:!t.locked}));btn(p,t.pinned?'Unpin':'Pin',()=>act('moderate',{id:t.id,field:'pinned',value:!t.pinned}))}}el('h3',replies.length+' comments',root);const branches=new Map();for(const r of replies){const parent=branches.get(r.parent_id);const p=panel(parent?.box||root);p.classList.add('comment-card');if(parent)el('small','Reply to '+parent.name,p);person(p,r,true);if(r.created)el('small',r.created+' UTC',p).className='post-date';body(p,r);controls(p,r,'replies');if(me&&!t.locked){const editor=el('div',null,p);editor.hidden=true;const toggle=btn(p,'Reply',()=>{editor.hidden=!editor.hidden;toggle.textContent=editor.hidden?'Reply':'Cancel reply';if(!editor.hidden)editor.querySelector('textarea').focus()});fields(editor,[['body','Reply to '+r.name,'textarea'],file],'Send reply',b=>act('reply',{...b,id:t.id,parent:r.id}))}const depth=(parent?.depth||0)+1;branches.set(r.id,{name:r.name,depth,box:depth>=4?parent.box:el('div',null,p)})}if(me&&!t.locked)fields(root,[['body','Reply','textarea'],file],'Reply',b=>act('reply',{...b,id:t.id}));return}
if(view==='profile'){const p=panel();const member=data.users.find(u=>u.id===me.id)||me;const drafts={};el('h2','Member card',p);const editTools=bar(p);btn(editTools,'Edit my wax seal',()=>go('wax'));btn(editTools,'Edit avatar frame',()=>go('frame'));const preview=el('div',null,p);preview.className='cosmetic-preview';themeCard(preview,me);person(preview,me);profileMeta(preview,me);const form=fields(p,[['ring','Ring','select',['None','Pride','Greed','Lust','Wrath','Sloth','Envy','Gluttony'],me.ring],['origin','Origin','select',['None','Predator','Savagery','Brute','Stalker'],me.origin],['color','Profile color','color',null,me.color],['frame','Avatar frame','select',[...frames,...(data.frameDesign?[['Custom','Custom avatar frame']]:[])],me.frame],['addon','Animated add-on','select',addons,me.addon||'none'],['bio','Biography','textarea',null,me.bio],["mc_name","Minecraft username (unverified)","text",null,me.mc_name],["character_name","Character name","text",null,me.character_name],["rp_title","Roleplay title","text",null,me.rp_title],["occupation","Occupation","select",[["","None"], "Unemployed", "Sovereign", "Noble", "Knight", "Mercenary", "Merchant", "Blacksmith", "Relict Hunter", "Scholar", "Priest", "Heretic", "Assassin", "Outlaw", "Diplomat", "Chronicler", "Wanderer"],me.occupation],["occupation_color_mode","Occupation accent","select",[["default","Use occupation default"],["custom","Custom color"]],me.occupation_color?"custom":"default"],["occupation_color","Occupation accent color","color",null,me.occupation_color||"#9bb9a5"],["religion","Religion","select",["", "The Woven Faith", "The Children of Erebos", "The Unbound"],me.religion],["alignment","Alignment","select",["", "Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "True Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil"],me.alignment],["character_status","Character status","select",["", "Alive", "Missing", "Deceased", "Retired"],me.character_status],["motto","Motto","text",null,me.motto]],'Save profile',async b=>{
for(const [key,d] of Object.entries(drafts)){
 if(!d){if(key==='avatar')b.removeAvatar=true;else b.banner='';continue}
 if(!d.id){const fd=new FormData();fd.append('image',d.blob,'crop.webp');d.id=(await api('upload',fd)).id}
 b[key==='avatar'?'image':'banner']=d.id
}
if(b.occupation_color_mode!=='custom')b.occupation_color='';delete b.occupation_color_mode;await act('profile',b);status.textContent='Profile saved.'});const update=()=>{const v={...member,custom_frame:data.frameDesign};if('avatar' in drafts){v.avatar='';v.localAvatar=drafts.avatar?.url}if('banner' in drafts){v.banner='';v.localBanner=drafts.banner?.url}for(const n of form.elements){if(n.name&&n.type!=='file')v[n.name]=n.value}if(v.occupation_color_mode!=='custom')v.occupation_color='';form.elements.occupation_color.disabled=v.occupation_color_mode!=='custom';preview.replaceChildren();themeCard(preview,v);paintBanner(preview,v);if(v.alliance_name){preview.classList.add('alliance-member');preview.style.setProperty('--alliance',v.alliance_color);el('span','⚑ '+v.alliance_name,preview).className='alliance-crest'}person(preview,v);profileMeta(preview,v);if(v.wax){preview.classList.add('wax-holder');impression(preview,v.wax,'wax-corner')}};form.addEventListener('input',update);form.addEventListener('change',update);mediaEditor(form,member,drafts,update);update();return}
if(view==='members'){if(current&&memberReturn){const b=bar(root);btn(b,'← Back',()=>{const dest=memberReturn;memberReturn=null;memberFocus=0;return go(dest.view,dest.current)});btn(b,'All members',()=>{memberFocus=0;return go('members')})}let rank=0;for(const u of data.users){const p=panel();themeCard(p,u);p.classList.add('member-card');paintBanner(p,u);p.id='member-'+u.id;if(u.alliance_name){p.classList.add('alliance-member');p.style.setProperty('--alliance',/^#[0-9a-f]{6}$/i.test(u.alliance_color||'')?u.alliance_color:'#d6b66e');const crest=btn(p,'⚑ '+u.alliance_name,()=>go('alliance',u.alliance_id));crest.className='alliance-crest'}if(current===u.id)p.classList.add('member-selected');person(p,u);if(u.bounty!=null)el('h3','#'+(++rank)+' · Bounty: '+u.bounty.toLocaleString(),p);else el('small','Bounty not yet synchronized',p);if(u.mc_name)el('small',u.mc_name+' · '+(u.online?'Online':u.synced?'Offline / last known':'Not synchronized'),p);if(u.wax){p.classList.add('wax-holder');impression(p,u.wax,'wax-corner')}if(u.bio)el('p',u.bio,p).className='member-bio';profileMeta(p,u);}if(memberFocus){const target=$('member-'+memberFocus);memberFocus=0;if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'center',behavior:'auto'})}else el('p','This member is not currently listed.',root)}return}
if(view==='messages'||view==='dm'||view==='room'){if(!me){await go('login');return}const head=el('div',null,root);head.className='feed-heading';el('h2','Messages',head);if(view==='messages')btn(head,'Refresh inbox',refresh);const tabs=bar(root);tabs.classList.add('subtabs');for(const [key,label] of [['direct','Direct messages'],['rooms','Chat rooms']]){const b=btn(tabs,label,()=>{messageTab=key;return go('messages')});b.dataset.unread=key;b.setAttribute('aria-current',((view==='dm'?'direct':view==='room'?'rooms':messageTab)===key)?'page':'false')}
if(view==='dm'||view==='room'){const isRoom=view==='room',j=await api(isRoom?'room':'dm',undefined,current),chat=panel();chat.classList.add('chat-panel');const peer=isRoom?j.room:j.peer;const top=bar(chat);btn(top,'← Inbox',()=>{messageTab=isRoom?'rooms':'direct';return go('messages')});el('h3',peer.name,top);if(isRoom)el('small',peer.visibility+' room',top);const feed=el('div',null,chat);feed.className='chat-feed';feed.setAttribute('aria-live','polite');const channel=isRoom?'room':'dm',peerID=Number(current);let seen=0;
const mark=()=>{const last=Number(feed.dataset.last||0);if(!document.hidden&&feed.isConnected&&last>seen&&feed.scrollHeight-feed.scrollTop-feed.clientHeight<75){seen=last;acknowledge(channel,peerID,last)}};
feed.addEventListener('scroll',mark);
const redraw=(messages,force=false)=>{feed.dataset.last=Math.max(0,...messages.map(m=>m.event_no||0));requestAnimationFrame(mark);const last=messages.at(-1)?.id||0;const key=messages.map(x=>x.id).join(',');if(!force&&feed.dataset.key===key)return;const bottom=feed.scrollHeight-feed.scrollTop-feed.clientHeight<70;feed.replaceChildren();feed.dataset.key=key;for(const m of messages){const own=(isRoom?m.uid:m.sender)===me.id;const item=el('article',null,feed);item.className='chat-message'+(own?' own':'');person(item,{...m,name:isRoom?m.name:m.senderName,profile_id:isRoom?m.uid:m.sender},true);el('small',m.created||'',item);body(item,m);if(isRoom&&(own||staff()||peer.owner===me.id))btn(item,'Delete',async()=>{if(confirm('Delete message?')){await api('roomDeleteMessage',{id:current,message:m.id});redraw((await api('room',undefined,current)).messages,true)}})}if(!messages.length)el('p','No messages yet. Start the conversation.',feed);if(bottom||force)feed.scrollTop=feed.scrollHeight};redraw(j.messages,true);const form=fields(chat,[['body','Write a message','textarea'],...(!isRoom?[file]:[])],'Send',async b=>{await api(isRoom?'roomMessage':'message',{...b,id:current});form.reset();redraw((await api(isRoom?'room':'dm',undefined,current)).messages,true)});form.classList.add('chat-compose');btn(top,'Refresh',async()=>redraw((await api(isRoom?'room':'dm',undefined,current)).messages,true));const chatView=view,chatId=current;const timer=setInterval(async()=>{if(view!==chatView||current!==chatId||!feed.isConnected){clearInterval(timer);return}if(document.hidden||pending)return;try{redraw((await api(isRoom?'room':'dm',undefined,chatId)).messages)}catch{}},8000);if(isRoom){const info=panel();el('h3','Room details',info);el('p',peer.description||'No description.',info);if(peer.visibility==='private'){for(const m of j.members){const line=bar(info);el('span',m.name+' · '+m.state,line);if(peer.owner===me.id&&m.id!==me.id)btn(line,'Remove',()=>act('roomRemove',{id:peer.id,uid:m.id}))}if(peer.owner===me.id){const opts=users().filter(([id])=>id!==me.id&&!j.members.some(m=>m.id===id));if(opts.length)fields(info,[['uid','Invite a member','select',opts]],'Send invite',b=>act('roomInvite',{...b,id:peer.id}))}else btn(info,'Leave room',async()=>{await api('roomLeave',{id:peer.id});await go('messages')})}if(peer.owner===me.id||admin())btn(info,'Delete room',async()=>{if(confirm('Delete room and all messages?')){await api('roomDelete',{id:peer.id});await go('messages')}})}return}
if(messageTab==='direct'){const p=panel();el('h3','Start a conversation',p);const choices=users().filter(([id])=>id!==me.id);if(choices.length)fields(p,[['id','Choose a member','select',choices]],'Open conversation',b=>go('dm',Number(b.id)));else el('p','No other active members yet.',p);const seen=new Set();for(const m of await api('messages')){const id=m.sender===me.id?m.recipient:m.sender;if(seen.has(id))continue;seen.add(id);const card=panel();card.classList.add('inbox-row');const u=data.users.find(u=>u.id===id)||{name:m.sender===me.id?m.recipientName:m.senderName};person(card,u);el('p',(m.sender===me.id?'You: ':'')+m.body.slice(0,100),card);el('small',m.created||'',card);btn(card,'Open chat',()=>go('dm',id)).dataset.unread='direct:'+id}if(!seen.size)el('p','No previous conversations.',root);return}
const p=panel();el('h3','Create a chat room',p);fields(p,[['name','Room name','text'],['description','Description','textarea'],['visibility','Visibility','select',[['public','Public — all signed-in members'],['private','Private — invite only']]]],'Create room',async b=>{const j=await api('createRoom',b);await go('room',j.id)});const d=await api('rooms');for(const r of d.rooms){const p=panel();p.classList.add('inbox-row');el('h3',r.name,p);el('small',r.visibility+' · Hosted by '+r.ownerName,p);el('p',r.description,p);if(r.my_state==='invited'){el('strong','You have been invited',p);btn(p,'Accept invitation',async()=>{await api('roomDecision',{id:r.id,accept:true});await go('room',r.id)});btn(p,'Decline',()=>act('roomDecision',{id:r.id,accept:false}))}else btn(p,'Open room',()=>go('room',r.id)).dataset.unread='rooms:'+r.id}if(!d.rooms.length)el('p','No rooms yet.',root);return}
if(view==='alliances'){if(me&&!data.membership){fields(root,[['name','Alliance name','text'],['body','Description','textarea'],['color','Alliance color','color',null,'#d6b66e']],'Create alliance',b=>act('createAlliance',b));btn(root,'Withdraw pending application',()=>act('leaveAlliance',{}))}if(data.membership)btn(root,'Leave alliance',()=>act('leaveAlliance',{}));for(const a of data.alliances){const p=panel();p.classList.add('alliance-directory-card');p.style.setProperty('--alliance',a.color||'#d6b66e');el('h2',a.name,p);el('small','Leader: '+a.leaderName,p);el('p',a.description,p);btn(p,'View alliance',()=>go('alliance',a.id));if(me&&!data.membership)btn(p,'Apply to join',()=>act('applyAlliance',{id:a.id}))}for(const d of data.diplomacy){const p=panel();el('p',`${data.alliances.find(a=>a.id===d.a)?.name} — ${d.state} — ${data.alliances.find(a=>a.id===d.b)?.name}`,p)}return}
if(view==='alliance'){const {alliance:a,members}=await api('alliance',undefined,current);const p=panel();el('h2',a.name,p);el('p',a.description,p);el('p',a.motto,p);p.classList.add('alliance-directory-card');p.style.setProperty('--alliance',a.color||'#d6b66e');if(admin()||me?.id===a.leader)fields(p,[['color','Alliance crest color','color',null,a.color||'#d6b66e']],'Save alliance color',b=>act('allianceColor',{...b,id:a.id}));if(me?.id===a.leader)fields(p,[['motto','House motto','text',null,a.motto]],'Save motto',b=>act('allianceMotto',{...b,id:a.id}));for(const m of members){person(p,data.users.find(u=>u.id===m.id)||m);el('small',m.status+' · '+(m.rank||'Member'),p);if(me?.id===a.leader)btn(p,'Set rank for '+m.name,()=>{const rank=prompt('Alliance rank',m.rank||'');if(rank!==null)return act('allianceRank',{id:m.id,rank})});if((admin()||me?.id===a.leader)&&m.id!==a.leader){if(m.status==='pending')btn(p,'Approve '+m.name,()=>act('memberDecision',{id:m.id,approve:true}));btn(p,'Remove '+m.name,()=>act('memberDecision',{id:m.id,approve:false}))}}if(me?.id===a.leader)fields(p,[['id','Other alliance','select',data.alliances.filter(x=>x.id!==a.id).map(x=>[x.id,x.name])],['state','Diplomacy','select',['Allied','Neutral','Rival','At War','Truce']]],'Declare / accept',b=>act('diplomacy',b));if(admin())btn(p,'Dissolve alliance',async()=>{if(confirm('Dissolve alliance and delete its private threads?')){await api('dissolve',{id:a.id});await go('alliances')}});return}
if(view==='admin'){if(!staff()){await go('home');return}el('h2','Administration',root);const tabs=bar(root);tabs.classList.add('subtabs');for(const [key,label] of [['accounts','Accounts'],['reports','Reports'],...(admin()?[['applications','Applications']]:[])]){const b=btn(tabs,label,()=>{adminTab=key;return go('admin')});b.setAttribute('aria-current',adminTab===key?'page':'false')}
if(adminTab==='applications'&&admin()){const list=await api('applications');el('p',list.length+' applications · Contact applicants manually using their chosen method.',root);for(const a of list){const p=panel();el('h3',a.mc_name,p);el('small',a.status+' · '+a.created,p);el('p','Timezone: '+a.timezone+' · Activity: '+a.activity,p);el('p',(a.method==='Other'?a.social:a.method)+': '+a.contact,p);el('div',a.body,p).className='fpost';const b=bar(p);for(const state of ['new','reviewed','accepted','declined'])if(a.status!==state)btn(b,state,()=>act('applicationStatus',{id:a.id,status:state}));btn(b,'Delete application',async()=>{if(confirm('Permanently delete this application?'))await act('applicationDelete',{id:a.id})})}if(!list.length)el('p','No applications yet.',root);return}
const d=await api('admin');if(adminTab==='accounts')for(const u of d.users){const p=panel();el('strong',u.name+' · '+u.status+' · '+u.role,p);if(admin())btn(p,'Grant / clear honour',()=>{const honour=prompt('Administrative honour (empty clears)');if(honour!==null)return act('honour',{id:u.id,honour})});if(admin()&&u.role!=='admin'){const b=bar(p);for(const s of ['active','suspended','pending'])btn(b,s,()=>act('userStatus',{id:u.id,status:s}));for(const role of ['member','moderator'])btn(b,role,()=>act('role',{id:u.id,role}));btn(b,'Reset recovery code',()=>act('reset',{id:u.id}))}}if(adminTab==='reports'&&!d.reports.length)el('p','No pending reports.',root);if(adminTab==='reports')for(const r of d.reports){const p=panel();el('p',r.kind+' #'+r.target+': '+r.reason,p);if(r.kind==='profile')btn(p,'Review profile',()=>openMember(r.target));else btn(p,'Delete reported content',()=>act('delete',{kind:r.kind,id:r.target}));btn(p,'Dismiss report',()=>act('dismiss',{id:r.id}))}return}}
function voteBar(p,t,rail=false){const b=bar(p);b.classList.add('thread-votes');if(rail)b.classList.add('vote-rail');for(const [v,s,n] of [[1,'▲',t.likes],[-1,'▼',t.dislikes]]){const label=v===1?'Upvote':'Downvote';const x=btn(b,s+' '+(n||0),()=>act('vote',{id:t.id,vote:t.my_vote===v?0:v}));x.disabled=!data.me;x.setAttribute('aria-label',label+' '+(n||0));x.setAttribute('aria-pressed',String(t.my_vote===v));x.title=data.me?label:'Sign in to vote';if(t.my_vote===v)x.classList.add('vote-selected');if(v===1&&rail)el('strong',String((t.likes||0)-(t.dislikes||0)),b)}if(!rail)el('small',(t.reply_count||0)+' comments',b)}
function controls(p,t,kind){if(!data.me||t.uid==null)return;const b=bar(p);if(staff()||data.me.id===t.uid){btn(b,'Edit',()=>{const v=prompt('Edit post',t.body);if(v!==null)return act('edit',{kind,id:t.id,body:v})});btn(b,'Delete',async()=>{if(confirm('Delete this post?')){await api('delete',{kind,id:t.id});await go(kind==='threads'?'home':'thread',current)}})}btn(b,'Report',()=>{const v=prompt('Reason for report');if(v)return act('report',{kind,id:t.id,body:v})})}
try{document.documentElement.classList.toggle('no-avatar-motion',localStorage.getItem('relict-no-motion')==='1')}catch{};if(new URLSearchParams(location.search).has('setup'))view='bootstrap';if(new URLSearchParams(location.search).get('tab')==='applications'){view='admin';adminTab='applications'}if(new URLSearchParams(location.search).get('tab')==='privacy')view='privacy';root.classList.add('view-enter');safe(refresh);setInterval(()=>{if(view==='members'&&!memberDialog?.open)safe(refresh)},60000);
})();
