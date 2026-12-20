window.openAtlas=async(root,me,api)=>{
const box=document.createElement('section');box.className='atlas';root.append(box);
box.innerHTML=`<h2>Heartlands Atlas</h2><p class="at-state">Reading the map…</p>
<div class="at-ui" hidden><div class="fbar"><button data-act="plus">＋</button><button data-act="minus">−</button><button data-act="reset">Fit map</button><button data-act="full">Fullscreen</button><button data-act="new">Add marker</button><button data-act="draw" hidden>Draw border</button><button data-act="layers">Hide borders</button></div>
<div class="at-map"><canvas tabindex="0" aria-label="Heartlands surface. Drag to pan, scroll to zoom, click to mark."></canvas><div class="at-tip" hidden></div><output></output></div>
<div class="at-draw" hidden><p>Click corners in order. Saving replaces your alliance’s previous border.</p><div class="fbar"><button data-act="undo">Undo corner</button><button data-act="save">Save border</button><button data-act="cancel">Cancel</button><button data-act="erase">Remove border</button></div></div>
<form hidden><h3>Map marker</h3><div class="at-xy"><label>X<input required type="number" name="x"></label><label>Z<input required type="number" name="z"></label></div><label>Name<input name="title" required maxlength="55" placeholder="CJ’s Candy Shop"></label><label>Category<select name="kind"><option>Shop</option><option>Residence</option><option>Alliance HQ</option><option>Harbour</option><option>Farm</option><option>Tavern</option><option>Blacksmith</option><option>Arena</option><option>Landmark</option><option>Other</option></select></label><label>Description<textarea name="desc" maxlength="300"></textarea></label><div class="fbar"><button>Save marker</button><button type="button" data-act="close">Cancel</button><button type="button" data-act="delete">Delete marker</button></div></form>
<p class="at-help">Click terrain to pin a place or use Add marker to enter coordinates. Drag to pan. Hover or tap a pin for details.</p><input type="search" aria-label="Search places" placeholder="Find a place, shop or owner"><div class="at-list"></div></div>`;
const $=s=>box.querySelector(s),btn=k=>$('[data-act="'+k+'"]'),cv=$('canvas'),ctx=cv.getContext('2d'),tip=$('.at-tip'),state=$('.at-state'),f=$('form'),fields=f.elements,search=$('[type=search]');
let d,scale=1,cx=900,cz=900,tiles={},land=true,points=null,editing=0,busy=false;
const markerIcons=Object.freeze({Shop:'🛒',Residence:'🏠','Alliance HQ':'🏰',Harbour:'⚓',Farm:'🌾',Tavern:'🍺',Blacksmith:'⚒️',Arena:'⚔️',Landmark:'📍',Other:'📌'});
const markerIcon=kind=>markerIcons[kind]||'📌';
for(const option of fields.kind.options){const kind=option.value;option.value=kind;option.textContent=markerIcon(kind)+' '+kind;}
const col=c=>/^#[a-f0-9]{6}$/i.test(c)?c:'#edc881';
function draw(){
 if(!d||d.waiting)return;
 let w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 cv.width=w*2;cv.height=h*2;ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
 const s=scale*Math.min(w,h)/1800,ox=w/2-cx*s,oz=h/2-cz*s;
 cv.project=(x,z)=>[ox+(x-d.x+.5)*s,oz+(z-d.z+.5)*s];cv.s=s;
 ctx.save();ctx.beginPath();ctx.rect(ox,oz,1800*s,1800*s);ctx.clip();
 ctx.fillStyle='#272236';ctx.fillRect(ox,oz,1800*s,1800*s);
 for(const [i,t] of Object.entries(tiles))if(t.img)ctx.drawImage(t.img,ox+(i%8)*256*s,oz+Math.floor(i/8)*256*s,256*s,256*s);
 function outline(ps,c,label){if(!ps.length)return;ctx.beginPath();ps.forEach(([x,z],i)=>ctx[i?'lineTo':'moveTo'](...cv.project(x,z)));ctx.closePath();ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=c+'38';ctx.fill();ctx.fillStyle=c;for(const p of ps)ctx.fillRect(...cv.project(...p),4,4);ctx.font='bold 14px system-ui';ctx.strokeStyle='#15101e';ctx.strokeText(label,...cv.project(...ps[0]));ctx.fillText(label,...cv.project(...ps[0]))}
 if(land)for(const l of d.land)outline(JSON.parse(l.points),col(l.color),l.name);
 if(points)outline(points,'#9af4ff',points.length+' corners');
 ctx.restore();ctx.strokeStyle='#e4c18a';ctx.strokeRect(ox,oz,1800*s,1800*s);
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
 for(const m of d.marks){const [x,y]=cv.project(m.x,m.z);if(x<-16||y<-16||x>w+16||y>h+16)continue;
 ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fillStyle='#21192e';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=col(m.color);ctx.stroke();ctx.fillStyle='#fff4db';ctx.fillText(markerIcon(m.kind),x,y+1);}
 ctx.restore();
}
function describe(m){return [markerIcon(m.kind)+' '+m.name+' · '+m.kind,'X '+m.x+'   Z '+m.z,m.owner+(m.house?' · '+m.house:''),m.description].join('\n')}
function show(m){const [x,y]=cv.project(m.x,m.z);tip.textContent=describe(m);tip.hidden=false;tip.style.left=Math.max(0,Math.min(cv.clientWidth-tip.offsetWidth,x+12))+'px';tip.style.top=Math.max(0,Math.min(cv.clientHeight-tip.offsetHeight,y+12))+'px'}
function edit(m={}){if(points)return;editing=m.id||0;f.hidden=false;fields.x.value=m.x??'';fields.z.value=m.z??'';fields.title.value=m.name||'';fields.desc.value=m.description||'';fields.kind.value=m.kind||'Shop';btn('delete').hidden=!editing;f.scrollIntoView({block:'nearest'});fields.title.focus({preventScroll:true})}
function list(){const area=$('.at-list');area.replaceChildren();for(const m of d.marks.filter(m=>describe(m).toLowerCase().includes(search.value.toLowerCase()))){const row=document.createElement('div');row.className='fbar';area.append(row);const b=document.createElement('button');b.textContent=markerIcon(m.kind)+' '+m.name+' · '+m.x+', '+m.z+' · '+m.owner;b.style.borderColor=col(m.color);b.onclick=()=>{cx=m.x-d.x+.5;cz=m.z-d.z+.5;scale=Math.max(scale,3);draw();show(m);cv.scrollIntoView({block:'nearest'})};row.append(b);
 if(m.uid===me.id||me.role==='admin'){const e=document.createElement('button');e.textContent='Edit';e.onclick=()=>edit(m);row.append(e)}}if(me.role==='admin')for(const l of d.land){const b=document.createElement('button');b.textContent='Remove border · '+l.name;b.onclick=()=>remove(l.aid);area.append(b)}}
async function refresh(){try{const next=await api('atlas');if(!box.isConnected)return;if(next.waiting){state.textContent='Waiting for the first Heartlands tile from the server.';return}
 if(d?.x!==next.x||d?.z!==next.z)tiles={};d=next;$('.at-ui').hidden=false;btn('draw').hidden=!d.leader;
 state.textContent='1,800 × 1,800 · North ↑ · '+d.marks.filter(m=>m.uid===me.id).length+'/8 markers · Last terrain change '+new Date(d.stamp).toLocaleString();
 for(const t of d.tiles){if(tiles[t.tile]?.rev===t.rev)continue;const img=new Image(),record=tiles[t.tile]={rev:t.rev,img:tiles[t.tile]?.img};img.onload=()=>{record.img=img;draw()};img.onerror=()=>{record.rev=-1};img.src='/api/forum?action=atlasTile&id='+t.tile+'&v='+t.rev}
 list();draw()}catch(e){state.textContent=e.message;if(e.message.includes('Sign in'))$('.at-ui').hidden=true}}
async function save(action,b){if(busy)return;busy=true;try{await api(action,b);f.hidden=true;mode(false);tip.hidden=true;await refresh()}catch(e){alert(e.message)}finally{busy=false}}
function mode(on){points=on?[]:null;$('.at-draw').hidden=!on;f.hidden=true;tip.hidden=true;draw()}
function remove(aid){if(confirm('Remove this alliance border?'))save('atlasLand',{aid,remove:true})}
btn('draw').onclick=()=>mode(true);btn('undo').onclick=()=>{points.pop();draw()};btn('cancel').onclick=()=>mode(false);btn('save').onclick=()=>save('atlasLand',{aid:d.leader,points});btn('erase').onclick=()=>remove(d.leader);
btn('layers').onclick=()=>{land=!land;btn('layers').textContent=land?'Hide borders':'Show borders';draw()};
btn('new').onclick=()=>{mode(false);edit()};btn('close').onclick=()=>f.hidden=true;btn('delete').onclick=()=>{if(confirm('Delete this marker?'))save('atlasMark',{id:editing,remove:true})};
f.onsubmit=e=>{e.preventDefault();save('atlasMark',{id:editing,x:+fields.x.value,z:+fields.z.value,name:fields.title.value,kind:fields.kind.value,description:fields.desc.value})};
function zoom(v){scale=Math.min(32,Math.max(1,scale*v));tip.hidden=true;draw()}
btn('plus').onclick=()=>zoom(1.5);btn('minus').onclick=()=>zoom(1/1.5);btn('reset').onclick=()=>{cx=cz=900;zoom(0)};
btn('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen();search.oninput=list;
let drag;
function pos(e){const r=cv.getBoundingClientRect(),a=e.clientX-r.left,b=e.clientY-r.top;return {a,b,x:d.x+Math.floor(cx+(a-r.width/2)/cv.s),z:d.z+Math.floor(cz+(b-r.height/2)/cv.s),m:d.marks.reduce((best,m)=>{const [u,v]=cv.project(m.x,m.z),distance=Math.hypot(a-u,b-v);return distance<16&&(!best||distance<best.distance)?{m,distance}:best},null)?.m}}
cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2)};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag={...pos(e),cx,cz};tip.hidden=true};
cv.onpointermove=e=>{let p=pos(e);$('output').textContent='X '+p.x+' · Z '+p.z;if(drag){cx=Math.max(0,Math.min(1800,drag.cx+(drag.a-p.a)/cv.s));cz=Math.max(0,Math.min(1800,drag.cz+(drag.b-p.b)/cv.s));draw()}else if(p.m)show(p.m);else tip.hidden=true};
cv.onpointercancel=()=>drag=null;cv.onpointerleave=e=>{if(e.pointerType==='mouse')tip.hidden=true};
cv.onpointerup=e=>{const old=drag;drag=null;if(!old)return;const p=pos(e);if(Math.hypot(old.a-p.a,old.b-p.b)>5)return;if(p.m&&!points)return show(p.m);if(p.x<d.x||p.z<d.z||p.x>=d.x+1800||p.z>=d.z+1800)return;
 if(points){if(points.length<64)points.push([p.x,p.z]);draw()}else edit(p)};
const ro=new ResizeObserver(draw);ro.observe(cv);await refresh();const timer=setInterval(()=>{if(!box.isConnected){clearInterval(timer);ro.disconnect()}else if(!document.hidden&&!busy)refresh()},20000);
};
