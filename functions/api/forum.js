const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
async function digest(s){return hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))}
// Workers Web Crypto supports at most 100,000 PBKDF2 iterations per call.
const rounds=100000;
async function derive(p,s,n){const k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(s),iterations:n},k,256))}
async function hash(p,s=random()){return `pbkdf2-sha256:${rounds}:${s}:${await derive(p,s,rounds)}`}
function equal(a,b){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
async function verify(p,h){if(!h)return false;const parts=h.split(':');if(parts.length===2)fail('Legacy password: use your recovery code or contact the administrator',409);if(parts.length!==4||parts[0]!=='pbkdf2-sha256'||parts[1]!==String(rounds))return false;return equal(await derive(p,parts[2],rounds),parts[3])}
const json=(v,status=200,headers={})=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store',...headers}});
const fail=(s,status=400)=>{throw {s,status}};
const clean=(s,n=4000)=>String(s??'').trim().slice(0,n);
const rings=['None','Pride','Greed','Lust','Wrath','Sloth','Envy','Gluttony'], origins=['None','Predator','Savagery','Brute','Stalker'],frames=['Classic','Royal','Infernal','Spectral','Corrupted','Emerald','Celestial',"Pride \u2014 Lion Crest","Pride \u2014 Royal Aegis","Pride \u2014 Sun Crown","Greed \u2014 Gilded Vault","Greed \u2014 Emerald Hoard","Greed \u2014 Ore Bastion","Lust \u2014 Rose Embrace","Lust \u2014 Heart Locket","Lust \u2014 Thorn Veil","Wrath \u2014 Infernal Spikes","Wrath \u2014 Ember Shield","Wrath \u2014 Flame Crown","Sloth \u2014 Cloud Halo","Sloth \u2014 Wind Crest","Sloth \u2014 Storm Eye","Envy \u2014 Spider Web","Envy \u2014 Golem Plate","Envy \u2014 Shifting Crystal","Gluttony \u2014 Ravenous Jaws","Gluttony \u2014 Devouring Maw","Gluttony \u2014 Fang Cage"];
const addons=["none", "pride0", "pride1", "pride2", "greed0", "greed1", "greed2", "lust0", "lust1", "lust2", "wrath0", "wrath1", "wrath2", "sloth0", "sloth1", "sloth2", "envy0", "envy1", "envy2", "gluttony0", "gluttony1", "gluttony2"];
const cats=['Announcements','General Discussion','Combat & Rings','Settlements & Politics','Marketplace','Suggestions & Feedback','Bug Reports',"Royal Decrees","War Declarations","Diplomatic Hall","Merchant\u2019s Guild","Underworld","Grand Archive","Open Letters","Sanctum","Tavern","Heartlands Gazette","Hall of the Fallen"];
const bannerDatabases=new WeakSet();
async function ensureBanners(db){
 if(bannerDatabases.has(db))return;
 await db.batch([
 db.prepare('CREATE TABLE IF NOT EXISTS custom_frames(uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,design TEXT NOT NULL)'),
 db.prepare('CREATE TABLE IF NOT EXISTS wax_cards(uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,design TEXT NOT NULL,shown INTEGER NOT NULL)'),
 db.prepare('CREATE TABLE IF NOT EXISTS wax_events(seq INTEGER PRIMARY KEY AUTOINCREMENT,post INTEGER UNIQUE REFERENCES threads(id) ON DELETE CASCADE,reply INTEGER UNIQUE REFERENCES replies(id) ON DELETE CASCADE,dm INTEGER UNIQUE REFERENCES messages(id) ON DELETE CASCADE,chat INTEGER UNIQUE REFERENCES chat_room_messages(id) ON DELETE CASCADE,stamp TEXT)'),
 db.prepare('CREATE TABLE IF NOT EXISTS wax_seen(uid INTEGER REFERENCES users(id) ON DELETE CASCADE,channel TEXT,peer INTEGER,last INTEGER,PRIMARY KEY(uid,channel,peer))'),
 db.prepare('CREATE INDEX IF NOT EXISTS wax_recipient ON messages(recipient,sender,id)'),
 db.prepare('CREATE TABLE IF NOT EXISTS privacy_blocks(uid INTEGER NOT NULL,other INTEGER NOT NULL,PRIMARY KEY(uid,other))'),
 db.prepare('CREATE TABLE IF NOT EXISTS forum_acceptance(uid INTEGER PRIMARY KEY,version TEXT NOT NULL,accepted TEXT DEFAULT CURRENT_TIMESTAMP)'),
 db.prepare('CREATE TABLE IF NOT EXISTS member_banners(uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,image TEXT NOT NULL UNIQUE)'),
 ]);
 bannerDatabases.add(db);
}
export async function onRequest({request:r,env}){let action="unknown",stage="initialization";try{
const db=env.FORUM_DB;if(!db)fail('Database binding FORUM_DB missing',503);
const q=(s,...a)=>db.prepare(s).bind(...a), one=(s,...a)=>q(s,...a).first(), all=async(s,...a)=>(await q(s,...a).all()).results, run=(s,...a)=>q(s,...a).run();
const url=new URL(r.url);action=url.searchParams.get('action')||'home';
if(action!=='atlasUpload' && r.method==='POST' && r.headers.get('Origin')!==url.origin)fail('Invalid origin',403);
const token=(r.headers.get('Cookie')||'').match(/(?:^|; )relict_session=([a-f0-9]+)/)?.[1];
let me=token?await one('SELECT u.* FROM users u JOIN sessions s ON s.uid=u.id WHERE s.token=? AND s.expires>?',await digest(token),Date.now()):null;
if(me?.status!=='active')me=null;
const admin=me?.role==='admin', mod=admin||me?.role==='moderator';
const auth=()=>{if(!me)fail('Sign in required',401)}, staff=()=>{if(!mod)fail('Forbidden',403)}, owner=()=>{if(!admin)fail('Forbidden',403)};
if(action.startsWith('atlas')){
 const num=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const param=k=>url.searchParams.has(k)?Number(url.searchParams.get(k)):NaN;
 if(action==='atlasUpload'){
  if(r.method!=='POST'||!env.ATLAS_SECRET||env.ATLAS_SECRET.length<32||!equal(r.headers.get('Authorization')||'','Bearer '+env.ATLAS_SECRET))fail('Forbidden',403);
  const x=param('x'),z=param('z'),t=param('tile');
  if(!num(x,-30000000,30000000)||!num(z,-30000000,30000000)||!num(t,0,63))fail('Bounds');
  const bytes=new Uint8Array(await r.arrayBuffer());
  if(bytes.length<30||bytes.length>350000||new DataView(bytes.buffer).getUint32(0)!==0x89504e47||[16,20].some(i=>new DataView(bytes.buffer).getUint32(i)!==256))fail('Invalid tile');
  await run('INSERT INTO atlas_tiles VALUES(?,?,?,?,1,?) ON CONFLICT(tile) DO UPDATE SET x=excluded.x,z=excluded.z,png=excluded.png,rev=rev+1,stamp=excluded.stamp',t,x,z,bytes,Date.now());
  return json({ok:true});
 }
 auth();
 const bounds=await one('SELECT x,z,stamp FROM atlas_tiles ORDER BY stamp DESC LIMIT 1');
 if(!bounds)return json({waiting:true},r.method==='GET'?200:409);
 const {x,z}=bounds;
 const inside=(a,b)=>num(a,x,x+1799)&&num(b,z,z+1799);
 if(r.method==='GET'&&action==='atlasTile'){
 const tile=await one('SELECT png FROM atlas_tiles WHERE tile=? AND x=? AND z=?',param('id'),x,z);if(!tile)fail('Missing tile',404);
 return new Response(new Uint8Array(tile.png),{headers:{'Content-Type':'image/png','Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'}})}
 const house=await one('SELECT id FROM alliances WHERE leader=?',me.id);
 if(r.method==='GET'&&action==='atlas'){
 return json({...bounds,leader:house?.id,tiles:await all('SELECT tile,rev FROM atlas_tiles WHERE x=? AND z=?',x,z),
 marks:await all("SELECT p.*,u.name owner,a.name house,s.color FROM atlas_marks p JOIN users u ON u.id=p.uid LEFT JOIN membership m ON m.uid=p.uid AND m.status='active' LEFT JOIN alliances a ON a.id=m.aid LEFT JOIN alliance_styles s ON s.aid=a.id WHERE p.x BETWEEN ? AND ? AND p.z BETWEEN ? AND ?",x,x+1799,z,z+1799),
 land:await all('SELECT l.*,a.name,s.color FROM atlas_land l JOIN alliances a ON l.aid=a.id LEFT JOIN alliance_styles s ON s.aid=a.id')})}
 if(r.method!=='POST'||r.headers.get('Origin')!==url.origin)fail('Forbidden',403);
 const b=await r.json();
 if(action==='atlasLand'){const aid=admin?Number(b.aid):house?.id;if(!aid||!await one('SELECT id FROM alliances WHERE id=?',aid))fail('Leader only',403);
 if(b.remove)await run('DELETE FROM atlas_land WHERE aid=?',aid);
 else{if(!Array.isArray(b.points)||!num(b.points.length,3,64)||!b.points.every(p=>Array.isArray(p)&&p.length===2&&inside(...p)))fail('Draw 3–64 points inside the border');
 await run('INSERT INTO atlas_land VALUES(?,?) ON CONFLICT(aid) DO UPDATE SET points=excluded.points',aid,JSON.stringify(b.points))}}
 else if(action==='atlasMark'){
 const id=Number(b.id)||0;
 if(id&&!await one('SELECT id FROM atlas_marks WHERE id=? AND (uid=? OR ?=1)',id,me.id,admin?1:0))fail('Forbidden',403);
 if(b.remove){if(!id)fail('Choose a marker');await run('DELETE FROM atlas_marks WHERE id=?',id)}
 else{const name=clean(b.name,55),desc=clean(b.description,300),kind=clean(b.kind,25);if(!name||!inside(b.x,b.z)||!kind)fail('Check name and border coordinates');
 if(id)await run('UPDATE atlas_marks SET name=?,kind=?,x=?,z=?,description=? WHERE id=?',name,kind,b.x,b.z,desc,id);
 else{const result=await run('INSERT INTO atlas_marks(uid,name,kind,x,z,description) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM atlas_marks WHERE uid=?)<8',me.id,name,kind,b.x,b.z,desc,me.id);if(!result.meta.changes)fail('Eight markers per account. Remove one first.',409)}}}
 else fail('Unknown Atlas action',404);
 return json({ok:true});
}
const member=async()=>me?await one("SELECT * FROM membership WHERE uid=? AND status='active'",me.id):null;
const canThread=async(t)=>{if(!t)fail('Thread not found',404);if(t.aid&&!admin&&(await member())?.aid!==t.aid)fail('Private alliance thread',403)};
const roomAccess=async(id)=>{auth();const room=await one('SELECT * FROM chat_rooms WHERE id=?',Number(id));if(!room)fail('Room not found',404);if(room.visibility==='private'&&!await one("SELECT uid FROM chat_room_members WHERE room_id=? AND uid=? AND state='active'",room.id,me.id))fail('Private room',403);return room};
const pub='id,name,role,ring,origin,color,frame,avatar,bio,addon,mc_name,character_name,rp_title,occupation,occupation_color,religion,alignment,character_status,motto,seal,honour';
const identity=pub.split(',').map(k=>`u.${k} AS ${k==='id'?'profile_id':k}`).join(',')+", (SELECT design FROM custom_frames WHERE uid=u.id AND u.frame='Custom') custom_frame";
const votes=`(SELECT COUNT(*) FROM likes WHERE tid=t.id AND vote=1) likes,(SELECT COUNT(*) FROM likes WHERE tid=t.id AND vote=-1) dislikes,(SELECT COUNT(*) FROM replies WHERE tid=t.id) reply_count,COALESCE((SELECT vote FROM likes WHERE tid=t.id AND uid=?),0) my_vote`;
await ensureBanners(db);
const designSQL="SELECT design FROM wax_cards WHERE uid=?";
const signal=async()=>{
 auth();
 const aid=(await member())?.aid||-1;
 const threads=await one("SELECT count(*) n,coalesce(max(w.seq),0) last FROM wax_events w JOIN threads t ON t.id=w.post WHERE w.seq>coalesce((SELECT last FROM wax_seen WHERE uid=? AND channel='feed' AND peer=0),0) AND t.uid<>? AND (t.aid=0 OR t.aid=? OR ?=1)",me.id,me.id,aid,admin?1:0);
 const direct=await all("SELECT m.sender peer,count(*) n FROM messages m JOIN wax_events w ON w.dm=m.id LEFT JOIN wax_seen s ON s.uid=? AND s.channel='dm' AND s.peer=m.sender WHERE m.recipient=? AND w.seq>coalesce(s.last,0) GROUP BY m.sender",me.id,me.id);
 const rooms=await all("SELECT r.id peer,count(*) n FROM chat_rooms r JOIN chat_room_messages m ON m.room_id=r.id JOIN wax_events w ON w.chat=m.id LEFT JOIN wax_seen s ON s.uid=? AND s.channel='room' AND s.peer=r.id WHERE m.uid<>? AND w.seq>coalesce(s.last,0) AND (r.visibility='public' OR EXISTS(SELECT 1 FROM chat_room_members c WHERE c.room_id=r.id AND c.uid=? AND c.state='active')) GROUP BY r.id",me.id,me.id,me.id);
 return {threads,direct,rooms};
};
if(action==='signals'&&r.method==='GET')return json(await signal());

if(r.method==='GET'){
if(action==='image'){const im=await one('SELECT * FROM images WHERE id=?',url.searchParams.get('id'));if(!im)fail('Not found',404);
if(im.uid!==me?.id){
const viewer=me?.id||-1,aid=(await member())?.aid||-1;
const allowed=await one(`SELECT 1 WHERE EXISTS(SELECT 1 FROM users WHERE (avatar=? OR id IN (SELECT uid FROM member_banners WHERE image=?)) AND status='active')
 OR EXISTS(SELECT 1 FROM messages WHERE image=? AND (sender=? OR recipient=?))
 OR EXISTS(SELECT 1 FROM threads WHERE image=? AND (aid=0 OR aid=? OR ?=1))
 OR EXISTS(SELECT 1 FROM replies r JOIN threads t ON t.id=r.tid WHERE r.image=? AND (t.aid=0 OR t.aid=? OR ?=1))`,im.id,im.id,im.id,viewer,viewer,im.id,aid,admin?1:0,im.id,aid,admin?1:0);
if(!allowed)fail('Not found',404)}
return new Response(new Uint8Array(im.data),{headers:{'Content-Type':im.mime,'X-Content-Type-Options':'nosniff','Cache-Control':'private,no-store'}})}
if(action==='applications'){owner();return json(await all('SELECT * FROM applications ORDER BY id DESC'))}
if(action==='rooms'){auth();return json({rooms:await all("SELECT r.*,u.name ownerName,(SELECT state FROM chat_room_members WHERE room_id=r.id AND uid=?) my_state FROM chat_rooms r JOIN users u ON u.id=r.owner WHERE r.visibility='public' OR EXISTS(SELECT 1 FROM chat_room_members WHERE room_id=r.id AND uid=?) ORDER BY r.id DESC",me.id,me.id)})}
if(action==='room'){const room=await roomAccess(url.searchParams.get('id'));return json({room,members:await all("SELECT u.id,u.name,m.state FROM chat_room_members m JOIN users u ON u.id=m.uid WHERE room_id=? AND (m.state='active' OR ?=1) ORDER BY u.name",room.id,me.id===room.owner?1:0),messages:await all("SELECT * FROM (SELECT m.*,(SELECT stamp FROM wax_events WHERE chat=m.id) stamp,(SELECT seq FROM wax_events WHERE chat=m.id) event_no,u.name,u.avatar,u.frame,(SELECT design FROM custom_frames WHERE uid=u.id AND u.frame='Custom') custom_frame,u.addon,u.color,u.ring,u.role,u.rp_title,u.occupation,u.occupation_color,u.character_status,u.motto FROM chat_room_messages m JOIN users u ON u.id=m.uid WHERE m.room_id=? ORDER BY m.id DESC LIMIT 200) ORDER BY id",room.id)})}
if(action==='dm'){auth();const id=Number(url.searchParams.get('id'));const peer=await one("SELECT id,name FROM users WHERE id=?",id);if(!peer)fail('User not found',404);return json({peer,messages:await all("SELECT * FROM (SELECT m.*,(SELECT stamp FROM wax_events WHERE dm=m.id) stamp,(SELECT seq FROM wax_events WHERE dm=m.id) event_no,s.name senderName,u.name recipientName,s.avatar,s.frame,(SELECT design FROM custom_frames WHERE uid=s.id AND s.frame='Custom') custom_frame,s.addon,s.color,s.ring,s.role,s.rp_title,s.occupation,s.occupation_color,s.character_status,s.motto FROM messages m JOIN users s ON s.id=m.sender JOIN users u ON u.id=m.recipient WHERE (m.sender=? AND m.recipient=?) OR (m.sender=? AND m.recipient=?) ORDER BY m.id DESC LIMIT 200) ORDER BY id",me.id,id,id,me.id)})}
if(action==='home'){const m=await member();return json({frameDesign:me?(await one('SELECT design FROM custom_frames WHERE uid=?',me.id))?.design||null:null,wax:me?await one('SELECT design,shown FROM wax_cards WHERE uid=?',me.id):null,blocked:me?(await all('SELECT other FROM privacy_blocks WHERE uid=?',me.id)).map(x=>x.other):[],me:me?Object.fromEntries(pub.split(',').map(k=>[k,me[k]])):null,membership:m,threads:await all(`SELECT t.*,(SELECT stamp FROM wax_events WHERE post=t.id) stamp,(SELECT seq FROM wax_events WHERE post=t.id) event_no,${identity},${votes} FROM threads t LEFT JOIN users u ON u.id=t.uid WHERE aid=0 OR aid=? OR ?=1 ORDER BY pinned DESC,t.id DESC LIMIT 200`,me?.id||0,m?.aid||-1,admin?1:0),alliances:await all(`SELECT a.*,u.name leaderName,COALESCE((SELECT color FROM alliance_styles WHERE aid=a.id),'#d6b66e') color FROM alliances a JOIN users u ON u.id=a.leader`),diplomacy:await all('SELECT * FROM diplomacy'),users:await all(`SELECT ${pub},(SELECT design FROM custom_frames WHERE uid=users.id AND users.frame='Custom') custom_frame,(SELECT design FROM wax_cards WHERE uid=users.id AND shown=1) wax,(SELECT image FROM member_banners WHERE uid=users.id) banner,(SELECT a.name FROM membership m JOIN alliances a ON a.id=m.aid WHERE m.uid=users.id AND m.status='active') alliance_name,(SELECT COALESCE(c.color,'#d6b66e') FROM membership m JOIN alliances a ON a.id=m.aid LEFT JOIN alliance_styles c ON c.aid=a.id WHERE m.uid=users.id AND m.status='active') alliance_color,(SELECT m.aid FROM membership m WHERE m.uid=users.id AND m.status='active') alliance_id,(SELECT bounty FROM mc_stats WHERE username=lower(users.mc_name)) bounty,(SELECT online FROM mc_stats WHERE username=lower(users.mc_name) AND updated>unixepoch()-150) online,(SELECT updated FROM mc_stats WHERE username=lower(users.mc_name)) synced FROM users WHERE status='active' ORDER BY bounty DESC,name LIMIT 500`),cats})}
if(action==='thread'){const t=await one(`SELECT t.*,(SELECT stamp FROM wax_events WHERE post=t.id) stamp,(SELECT seq FROM wax_events WHERE post=t.id) event_no,${identity},${votes} FROM threads t LEFT JOIN users u ON u.id=t.uid WHERE t.id=?`,me?.id||0,Number(url.searchParams.get('id')));await canThread(t);return json({thread:t,replies:await all(`SELECT r.*,(SELECT stamp FROM wax_events WHERE reply=r.id) stamp,(SELECT parent_id FROM comment_links WHERE reply_id=r.id) parent_id,${identity} FROM replies r LEFT JOIN users u ON u.id=r.uid WHERE tid=? ORDER BY r.id LIMIT 500`,t.id)})}
if(action==='messages'){auth();return json(await all(`SELECT m.*,(SELECT stamp FROM wax_events WHERE dm=m.id) stamp,(SELECT seq FROM wax_events WHERE dm=m.id) event_no,s.name senderName,u.name recipientName,s.avatar,s.frame,(SELECT design FROM custom_frames WHERE uid=s.id AND s.frame='Custom') custom_frame,s.addon,s.color,s.ring,s.role FROM messages m JOIN users s ON s.id=m.sender JOIN users u ON u.id=m.recipient WHERE m.id IN (SELECT MAX(id) FROM messages WHERE sender=? OR recipient=? GROUP BY CASE WHEN sender=? THEN recipient ELSE sender END) ORDER BY m.id DESC`,me.id,me.id,me.id))}
if(action==='alliance'){const id=Number(url.searchParams.get('id'));const a=await one(`SELECT a.*,COALESCE((SELECT color FROM alliance_styles WHERE aid=a.id),'#d6b66e') color FROM alliances a WHERE a.id=?`,id);if(!a)fail('Not found',404);return json({alliance:a,members:await all("SELECT u.id,u.name,m.status,m.rank FROM membership m JOIN users u ON u.id=m.uid WHERE aid=? AND (m.status='active' OR ?=1)",id,admin||me?.id===a.leader?1:0)})}
if(action==='admin'){staff();return json({users:await all('SELECT id,name,role,status FROM users ORDER BY id'),reports:await all('SELECT * FROM reports ORDER BY id DESC')})}fail('Unknown action',404)}
if(r.method!=='POST')fail('Method not allowed',405);
if(action==='upload'){auth();const f=(await r.formData()).get('image');if(!f||f.size>900000||!['image/png','image/jpeg','image/webp','image/gif'].includes(f.type))fail('PNG/JPEG/WebP/GIF, max 900 KB');const data=new Uint8Array(await f.arrayBuffer());const ok=(f.type==='image/png'&&data[0]===137&&data[1]===80)||(f.type==='image/jpeg'&&data[0]===255&&data[1]===216)||(f.type==='image/gif'&&String.fromCharCode(...data.slice(0,3))==='GIF')||(f.type==='image/webp'&&String.fromCharCode(...data.slice(8,12))==='WEBP');if(!ok)fail('Invalid image');const id=random();await run('INSERT INTO images VALUES(?,?,?,?)',id,me.id,f.type,data);return json({id})}
const raw=await r.text();if(raw.length>25000)fail('Request too large',413);let b;try{b=JSON.parse(raw)}catch{fail('Invalid JSON')};if(!b||typeof b!=='object'||Array.isArray(b))fail('Invalid request');
if(action==='application'){await run('DELETE FROM attempts WHERE expires<?',Date.now());const key=await digest((r.headers.get('CF-Connecting-IP')||'unknown')+':application');await run('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<? THEN 1 ELSE count+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END',key,Date.now()+3600000,Date.now(),Date.now());if((await one('SELECT count FROM attempts WHERE key=?',key)).count>5)fail('Too many applications. Try again later.',429);
const mc=clean(b.mc_name,40),tz=clean(b.timezone,100),activity=clean(b.activity,300),method=clean(b.method,20),contact=clean(b.contact,200),social=clean(b.social,60),body=clean(b.body,5000);
if(!/^[A-Za-z0-9_]{3,16}$/.test(mc)||!tz||!activity||!['Discord','Email','Other'].includes(method)||!contact||!body||b.consent!==true||(method==='Email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))||(method==='Other'&&!social))fail('Please complete every required field with valid contact details.');
await run('INSERT INTO applications(mc_name,timezone,activity,method,contact,social,body) VALUES(?,?,?,?,?,?,?)',mc,tz,activity,method,contact,method==='Other'?social:'',body);return json({ok:true},201)}
const name=clean(b.name,24), password=String(b.password||'');
const image=async()=>{if(!b.image)return '';if(!await one('SELECT id FROM images WHERE id=? AND uid=?',b.image,me.id))fail('Invalid image');return b.image};
if(['register','login','recover','bootstrap'].includes(action)){const key=await digest((r.headers.get('CF-Connecting-IP')||'unknown')+':'+action);await run('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<? THEN 1 ELSE count+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END',key,Date.now()+900000,Date.now(),Date.now());if((await one('SELECT count FROM attempts WHERE key=?',key)).count>8)fail('Try again in 15 minutes',429)}
if(action==='register'||action==='bootstrap'){if(!/^[A-Za-z0-9_]{3,24}$/.test(name)||password.length<12||password.length>128)fail('Username 3–24 letters/numbers/underscore; password 12–128 characters');const boot=action==='bootstrap';if(!boot&&b.rules!==true)fail('Please accept the community terms');if(boot&&(!env.FORUM_SETUP_SECRET||b.secret!==env.FORUM_SETUP_SECRET||name!=='JayTsaa'))fail('Invalid setup secret',403);if(!boot&&name.toLowerCase()==='jaytsaa')fail('Reserved username');stage='account lookup';if(await one('SELECT id FROM users WHERE name=?',name))fail('Username already exists',409);const recovery=random();stage='password hashing';const hashed=await hash(password);stage='account insertion';const create=q('INSERT INTO users(name,password,recovery,role,status) VALUES(?,?,?,?,?)',name,hashed,await digest(recovery),boot?'admin':'member',boot?'active':'pending');
if(boot)await create.run();else await db.batch([create,q("INSERT OR REPLACE INTO forum_acceptance(uid,version) SELECT id,'15' FROM users WHERE name=?",name)]);return json({recovery,pending:!boot})}
if(action==='login'){await db.batch([q('DELETE FROM attempts WHERE expires<?',Date.now()),q('DELETE FROM sessions WHERE expires<?',Date.now())]);const u=await one('SELECT * FROM users WHERE name=?',name);if(password.length>128||!u||!await verify(password,u.password))fail('Invalid credentials',401);if(u.status!=='active')fail('Account awaiting approval or suspended',403);const t=random();await run('INSERT INTO sessions VALUES(?,?,?)',await digest(t),u.id,Date.now()+604800000);return json({ok:true},200,{'Set-Cookie':`relict_session=${t}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`})}
if(action==='recover'){const u=await one('SELECT * FROM users WHERE name=?',name);if(!u||await digest(String(b.recovery))!==u.recovery||password.length<12||password.length>128)fail('Invalid recovery details');const recovery=random();await db.batch([q('UPDATE users SET password=?,recovery=? WHERE id=?',await hash(password),await digest(recovery),u.id),q('DELETE FROM sessions WHERE uid=?',u.id)]);return json({recovery})}
auth();
if(action==='saveFrame'){
 const d=b.design;
 if(d===null){await db.batch([q("UPDATE users SET frame='Classic' WHERE id=? AND frame='Custom'",me.id),q('DELETE FROM custom_frames WHERE uid=?',me.id)]);return json({ok:true})}
 const c=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
 if(!d||!['Square','Round','Shield','Octagon','Diamond','Crown','Spiked','Heart'].includes(d.shape)||!c(d.main)||!c(d.trim)||![3,5,7,9].includes(d.thickness)||!['Solid','Double','Split'].includes(d.finish))fail('Invalid frame design');
 const motifs=['None','Star','Crown','Cross','Heart','Moon','Diamond','Rune','Sword'];
 const {shape,main,trim,thickness,finish}=d;
 const design={shape,main,trim,thickness,finish};
 if(Object.hasOwn(d,'emblems')){
  const between=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  if(!Array.isArray(d.emblems)||d.emblems.length>2||!d.emblems.every(e=>e&&motifs.includes(e.motif)&&between(e.x,0,100)&&between(e.y,0,100)&&between(e.size,10,40)))fail('Invalid emblem design');
  design.emblems=d.emblems.map(({motif,x,y,size})=>({motif,x,y,size}));
 }else{
  if(!motifs.includes(d.motif))fail('Invalid frame design');
  design.motif=d.motif;
 }
 await run('INSERT INTO custom_frames(uid,design) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET design=excluded.design',me.id,JSON.stringify(design));
 return json({ok:true});
}
if(action==='saveWax'){
 const d=b.design;
 if(d===null){await run('DELETE FROM wax_cards WHERE uid=?',me.id);return json({ok:true})}
 const color=x=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x);
 if(!d||!color(d.base)||!color(d.ink)||typeof d.text!=='string'||!/^[\p{L}\p{N} .'-]{0,8}$/u.test(d.text)||!Array.isArray(d.layers)||d.layers.length>5||typeof d.show!=='boolean')fail('Check seal colors, layers and inscription (8 letters or digits maximum).');
 const layers=d.layers.map(l=>{
  if(!l||!['Sun','Moon','Star','Heart','Crown','Sword','Cross','Diamond','Band','Chevron','Ring','Shield','Split','Rune','Wings','Flame'].includes(l.shape)||!color(l.color)||![35,50,65,80,100].includes(l.size)||![0,45,90,135,180,225,270,315].includes(l.turn)||![-22,0,22].includes(l.y))fail('Invalid layer');
  return {shape:l.shape,color:l.color,size:l.size,turn:l.turn,y:l.y};
 });
 const design=JSON.stringify({base:d.base,ink:d.ink,text:d.text.trim(),layers});
 await db.batch([q("UPDATE users SET seal='' WHERE id=?",me.id),q('INSERT INTO wax_cards(uid,design,shown) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET design=excluded.design,shown=excluded.shown',me.id,design,d.show?1:0)]);
 return json({ok:true});
}
if(action==='seen'){
 const {channel,peer,last}=b;
 if(!['dm','room','feed'].includes(channel)||!Number.isSafeInteger(last)||last<1||!Number.isSafeInteger(peer)||peer<0)fail('Invalid notification');
 if(channel==='room')await roomAccess(peer);
 if(channel==='dm'&&!await one('SELECT 1 FROM wax_events w JOIN messages m ON m.id=w.dm WHERE seq=? AND ((sender=? AND recipient=?) OR (recipient=? AND sender=?))',last,me.id,peer,me.id,peer))fail('Invalid conversation',403);
 if(channel==='feed'&&peer!==0)fail('Invalid feed');
 await run('INSERT INTO wax_seen(uid,channel,peer,last) VALUES(?,?,?,?) ON CONFLICT(uid,channel,peer) DO UPDATE SET last=max(last,excluded.last)',me.id,channel,peer,last);
 return json({ok:true});
}
const publish=async(kind,statement,parent=0)=>{
 let stamp=null;
 if(b.stamp===true){stamp=(await one(designSQL,me.id))?.design;if(!stamp)fail('Save a wax seal first.')}
 const writes=[statement,q('INSERT INTO wax_events('+kind+',stamp) VALUES(last_insert_rowid(),?)',stamp)];
 if(parent)writes.push(q('INSERT INTO comment_links(reply_id,parent_id) SELECT reply,? FROM wax_events WHERE seq=last_insert_rowid()',parent));
 await db.batch(writes);
};
if(['block','profileReport','roomInvite','message','otherSessions','changePassword','exportMine','eraseMine'].includes(action)){
 await ensureBanners(db);
 const id=me.id;
 if(action==='block'||action==='profileReport'){
  const other=Number(b.id);
  if(other===id||!await one("SELECT id FROM users WHERE id=? AND status='active'",other))fail('Member unavailable');
  if(action==='profileReport'){
   if(!clean(b.body))fail('Add a reason');
   await run("INSERT INTO reports(uid,kind,target,reason) VALUES(?,'profile',?,?)",id,other,clean(b.body,500));
  }else if(b.enabled===true)await run('INSERT OR IGNORE INTO privacy_blocks(uid,other) VALUES(?,?)',id,other);
  else if(b.enabled===false)await run('DELETE FROM privacy_blocks WHERE uid=? AND other=?',id,other);
  else fail('Choose block or unblock');
  return json({ok:true});
 }
 if(action==='message'||action==='roomInvite'){
  const other=Number(action==='message'?b.id:b.uid);
  if(await one('SELECT 1 FROM privacy_blocks WHERE (uid=? AND other=?) OR (uid=? AND other=?)',id,other,other,id))fail('Contact unavailable',403);
 }else if(action==='otherSessions'){
  await run('DELETE FROM sessions WHERE uid=? AND token<>?',id,await digest(token));return json({ok:true});
 }else{
  const key=await digest('sensitive:'+id);
  await run('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<? THEN 1 ELSE count+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END',key,Date.now()+900000,Date.now(),Date.now());
  if((await one('SELECT count FROM attempts WHERE key=?',key)).count>8)fail('Try again in 15 minutes',429);
  if(!password||password.length>128||!await verify(password,me.password))fail('Check your current password',403);
  await run('DELETE FROM attempts WHERE key=?',key);
  if(action==='exportMine'){
   const data={created:new Date().toISOString(),account:await one('SELECT '+pub+',status FROM users WHERE id=?',id)};
   for(const [field,query] of Object.entries({
    customFrame:'SELECT design FROM custom_frames WHERE uid=?',seal:'SELECT design,shown FROM wax_cards WHERE uid=?',readPositions:'SELECT channel,peer,last FROM wax_seen WHERE uid=?',
    posts:'SELECT *, (SELECT stamp FROM wax_events WHERE post=threads.id) stamp FROM threads WHERE uid=?',comments:'SELECT *, (SELECT stamp FROM wax_events WHERE reply=replies.id) stamp FROM replies WHERE uid=?',votes:'SELECT * FROM likes WHERE uid=?',
    sent:'SELECT *, (SELECT stamp FROM wax_events WHERE dm=messages.id) stamp FROM messages WHERE sender=?',roomPosts:'SELECT *, (SELECT stamp FROM wax_events WHERE chat=chat_room_messages.id) stamp FROM chat_room_messages WHERE uid=?',
    rooms:'SELECT * FROM chat_room_members WHERE uid=?',ownedRooms:'SELECT * FROM chat_rooms WHERE owner=?',
    membership:'SELECT * FROM membership WHERE uid=?',markers:'SELECT * FROM atlas_marks WHERE uid=?',reports:'SELECT * FROM reports WHERE uid=?',
    blocks:'SELECT other FROM privacy_blocks WHERE uid=?',sessions:'SELECT expires FROM sessions WHERE uid=?',banner:'SELECT image FROM member_banners WHERE uid=?',
    uploads:'SELECT id,mime FROM images WHERE uid=?',terms:'SELECT version,accepted FROM forum_acceptance WHERE uid=?'
   }))data[field]=await all(query,id);
   return json(data);
  }
  const exit=()=>json({ok:true},200,{'Set-Cookie':'relict_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict'});
  if(action==='changePassword'){
   if(typeof b.next!=='string'||b.next.length<12||b.next.length>128||b.next===password)fail('Choose a different password with 12–128 characters');
   await db.batch([q('UPDATE users SET password=? WHERE id=?',await hash(b.next),id),q('DELETE FROM sessions WHERE uid=?',id)]);return exit();
  }
  if(admin||b.confirm!==me.name)fail('Check the username. Admin accounts require manual handover.',403);
  if(await one('SELECT 1 FROM alliances WHERE leader=? UNION ALL SELECT 1 FROM chat_rooms WHERE owner=?',id,id))fail('Arrange a handover with the administrator first. You still own a room or alliance.',409);
  const sqls=[
   "DELETE FROM custom_frames WHERE uid=?",
   "DELETE FROM wax_seen WHERE uid=? OR (channel='dm' AND peer=?)",
   "DELETE FROM wax_cards WHERE uid=?",
   "DELETE FROM wax_events WHERE post IN (SELECT id FROM threads WHERE uid=?) OR reply IN (SELECT id FROM replies WHERE uid=?)",

   "DELETE FROM reports WHERE uid=? OR (kind='profile' AND target=?)",
   "DELETE FROM privacy_blocks WHERE uid=? OR other=?",
   "DELETE FROM messages WHERE sender=? OR recipient=?",
   "UPDATE threads SET uid=NULL,title='[removed]',body='[removed]',image='' WHERE uid=?",
   "UPDATE replies SET uid=NULL,body='[removed]',image='' WHERE uid=?",
   ...['likes','atlas_marks','membership','chat_room_members','chat_room_messages','member_banners','images','sessions','forum_acceptance'].map(t=>'DELETE FROM '+t+' WHERE uid=?'),
   "DELETE FROM users WHERE id=?"
  ];
  await db.batch(sqls.map(s=>q(s,...Array(s.split('?').length-1).fill(id))));
  return exit();
 }
}

if(action==='logout'){await run('DELETE FROM sessions WHERE token=?',await digest(token));return json({ok:true},200,{'Set-Cookie':'relict_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict'})}
if(action==='applicationStatus'){owner();if(!['new','reviewed','accepted','declined'].includes(b.status))fail('Invalid status');await run('UPDATE applications SET status=? WHERE id=?',b.status,Number(b.id))}
else if(action==='applicationDelete'){owner();await run('DELETE FROM applications WHERE id=?',Number(b.id))}
else if(action==='createRoom'){const title=clean(b.name,60),description=clean(b.description,300);if(!title||!['public','private'].includes(b.visibility))fail('Invalid room');const count=await one('SELECT COUNT(*) n FROM chat_rooms WHERE owner=?',me.id);if(count.n>=20)fail('Room limit reached');const result=await run('INSERT INTO chat_rooms(name,description,visibility,owner) VALUES(?,?,?,?)',title,description,b.visibility,me.id);const id=result.meta.last_row_id;await run("INSERT INTO chat_room_members(room_id,uid,state) VALUES(?,?,'active')",id,me.id);return json({ok:true,id})}
else if(action==='roomInvite'){const room=await roomAccess(b.id);if(room.owner!==me.id||room.visibility!=='private')fail('Only the private room owner can invite',403);const uid=Number(b.uid);if(!await one("SELECT id FROM users WHERE id=? AND status='active'",uid)||uid===me.id)fail('Invalid recipient');await run("INSERT INTO chat_room_members(room_id,uid,state) VALUES(?,?,'invited') ON CONFLICT(room_id,uid) DO NOTHING",room.id,uid)}
else if(action==='roomDecision'){const room=await one('SELECT * FROM chat_rooms WHERE id=?',Number(b.id));if(!room)fail('Room not found',404);const m=await one("SELECT * FROM chat_room_members WHERE room_id=? AND uid=? AND state='invited'",room.id,me.id);if(!m)fail('No pending invitation',403);if(b.accept===true)await run("UPDATE chat_room_members SET state='active' WHERE room_id=? AND uid=?",room.id,me.id);else await run("DELETE FROM chat_room_members WHERE room_id=? AND uid=?",room.id,me.id)}
else if(action==='roomMessage'){const room=await roomAccess(b.id);const body=clean(b.body,4000);if(!body)fail('Empty message');await publish('chat',q('INSERT INTO chat_room_messages(room_id,uid,body) VALUES(?,?,?)',room.id,me.id,body))}
else if(action==='roomLeave'){const room=await roomAccess(b.id);if(room.owner===me.id)fail('Owner must delete room instead');await run('DELETE FROM chat_room_members WHERE room_id=? AND uid=?',room.id,me.id)}
else if(action==='roomRemove'){const room=await roomAccess(b.id);if(room.owner!==me.id||Number(b.uid)===me.id)fail('Forbidden',403);await run('DELETE FROM chat_room_members WHERE room_id=? AND uid=?',room.id,Number(b.uid))}
else if(action==='roomDelete'){const room=await one('SELECT * FROM chat_rooms WHERE id=?',Number(b.id));if(!room||(!admin&&room.owner!==me.id))fail('Forbidden',403);await db.batch([q('DELETE FROM chat_room_messages WHERE room_id=?',room.id),q('DELETE FROM chat_room_members WHERE room_id=?',room.id),q('DELETE FROM chat_rooms WHERE id=?',room.id)])}
else if(action==='roomDeleteMessage'){const room=await roomAccess(b.id);const m=await one('SELECT * FROM chat_room_messages WHERE id=? AND room_id=?',Number(b.message),room.id);if(!m||(m.uid!==me.id&&room.owner!==me.id&&!mod))fail('Forbidden',403);await run('DELETE FROM chat_room_messages WHERE id=? AND room_id=?',m.id,room.id)}
else if(action==='allianceColor'){const a=await one('SELECT id,leader FROM alliances WHERE id=?',Number(b.id));if(!a||(!admin&&a.leader!==me.id)||!/^#[0-9a-f]{6}$/i.test(b.color))fail('Invalid alliance color',403);await run('INSERT INTO alliance_styles(aid,color) VALUES(?,?) ON CONFLICT(aid) DO UPDATE SET color=excluded.color',a.id,b.color)}
else if(action==='profile'){const accent=b.occupation_color??me.occupation_color??'';if(typeof accent!=='string'||(accent!==''&&!/^#[0-9a-f]{6}$/i.test(accent)))fail('Invalid occupation accent');const mc=clean(b.mc_name,16);if(mc&&!/^[A-Za-z0-9_]{3,16}$/.test(mc))fail('Invalid Minecraft username');if(mc&&await one('SELECT id FROM users WHERE mc_name=? COLLATE NOCASE AND id<>?',mc,me.id))fail('Minecraft username already claimed',409);const frameValid=frames.includes(b.frame)||(b.frame==='Custom'&&await one('SELECT 1 FROM custom_frames WHERE uid=?',me.id));if(!rings.includes(b.ring)||!origins.includes(b.origin)||!frameValid||!addons.includes(b.addon??'none')||!/^#[0-9a-f]{6}$/i.test(b.color))fail('Invalid profile');const writes=[];
if(b.banner==='')writes.push(q('DELETE FROM member_banners WHERE uid=?',me.id));
else if(b.banner!==undefined){
 if(typeof b.banner!=='string'||!await one('SELECT 1 FROM images WHERE uid=? AND id=?',me.id,b.banner))fail('Invalid banner');
 writes.push(q('INSERT INTO member_banners(uid,image) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET image=excluded.image',me.id,b.banner));
}
writes.push(q('UPDATE users SET ring=?,origin=?,color=?,frame=?,addon=?,bio=?,avatar=?,mc_name=?,character_name=?,rp_title=?,occupation=?,occupation_color=?,religion=?,alignment=?,character_status=?,motto=?,seal=? WHERE id=?',b.ring,b.origin,b.color,b.frame,b.addon??'none',clean(b.bio,500),b.image?await image():b.removeAvatar===true?'':me.avatar,mc,clean(b.character_name,60),clean(b.rp_title,80),clean(b.occupation,60),accent,clean(b.religion,60),clean(b.alignment,40),clean(b.character_status,30),clean(b.motto,160),me.seal||'',me.id));await db.batch(writes)}
else if(action==='thread'){const aid=Number(b.aid)||0;if(aid&&(await member())?.aid!==aid)fail('Not a member',403);if(!cats.includes(b.category)||(!mod&&b.category==='Announcements')||!clean(b.title,120)||!clean(b.body))fail('Invalid thread');await publish('post',q('INSERT INTO threads(uid,category,title,body,image,aid,rp_tag) VALUES(?,?,?,?,?,?,?)',me.id,b.category,clean(b.title,120),clean(b.body),await image(),aid,b.rp_tag==='IC'?'IC':'OOC'))}
else if(action==='reply'){const t=await one('SELECT * FROM threads WHERE id=?',b.id);await canThread(t);if(t.locked&&!mod)fail('Locked');if(!clean(b.body))fail('Empty reply');const parent=Number(b.parent)||0;if(parent&&!await one('SELECT 1 FROM replies WHERE tid=? AND id=?',t.id,parent))fail('Parent comment unavailable');const insert=q('INSERT INTO replies(tid,uid,body,image) VALUES(?,?,?,?)',t.id,me.id,clean(b.body),await image());await publish('reply',insert,parent)}
else if(action==='vote'||action==='like'){await canThread(await one('SELECT * FROM threads WHERE id=?',b.id));const v=action==='like'?1:b.vote;if(![-1,0,1].includes(v))fail('Invalid vote');if(v===0)await run('DELETE FROM likes WHERE uid=? AND tid=?',me.id,b.id);else await run('INSERT INTO likes(uid,tid,vote) VALUES(?,?,?) ON CONFLICT(uid,tid) DO UPDATE SET vote=excluded.vote',me.id,b.id,v)}
else if(action==='message'){if(!await one("SELECT id FROM users WHERE id=? AND status='active'",b.id)||!clean(b.body))fail('Invalid message');await publish('dm',q('INSERT INTO messages(sender,recipient,body,image) VALUES(?,?,?,?)',me.id,b.id,clean(b.body),await image()))}
else if(action==='createAlliance'){if(await one('SELECT uid FROM membership WHERE uid=?',me.id))fail('Already in an alliance or pending');if(!clean(b.name,60))fail('Name required');await db.batch([q('INSERT INTO alliances(name,description,leader) VALUES(?,?,?)',clean(b.name,60),clean(b.body),me.id),q("INSERT INTO membership(uid,aid,status) SELECT ?,id,'active' FROM alliances WHERE name=?",me.id,clean(b.name,60))]);if(/^#[0-9a-f]{6}$/i.test(b.color||''))await run('INSERT INTO alliance_styles(aid,color) SELECT id,? FROM alliances WHERE name=?',b.color,clean(b.name,60))}
else if(action==='applyAlliance'){if(!await one('SELECT id FROM alliances WHERE id=?',b.id))fail('Not found');await run("INSERT INTO membership(uid,aid,status) VALUES(?,?,'pending')",me.id,b.id)}
else if(action==='leaveAlliance'){if(await one('SELECT id FROM alliances WHERE leader=?',me.id))fail('Leader must ask admin to dissolve alliance');await run('DELETE FROM membership WHERE uid=?',me.id)}
else if(action==='memberDecision'){const m=await one('SELECT m.*,a.leader FROM membership m JOIN alliances a ON a.id=m.aid WHERE m.uid=?',b.id);if(!m||(!admin&&m.leader!==me.id)||m.leader===Number(b.id))fail('Forbidden',403);if(b.approve)await run("UPDATE membership SET status='active' WHERE uid=?",b.id);else await run('DELETE FROM membership WHERE uid=?',b.id)}
else if(action==='diplomacy'){const a=await one('SELECT id FROM alliances WHERE leader=?',me.id);const other=Number(b.id);if(!a||a.id===other||!await one('SELECT id FROM alliances WHERE id=?',other)||!['Allied','Neutral','Rival','At War','Truce'].includes(b.state))fail('Invalid diplomacy');const x=Math.min(a.id,other),y=Math.max(a.id,other);const old=await one('SELECT * FROM diplomacy WHERE a=? AND b=?',x,y);const mutual=['Allied','Truce'].includes(b.state);const state=mutual&&!(old?.state===`Pending ${b.state}`&&old.proposer===other)?`Pending ${b.state}`:b.state;await run('INSERT INTO diplomacy VALUES(?,?,?,?) ON CONFLICT(a,b) DO UPDATE SET state=excluded.state,proposer=excluded.proposer',x,y,state,a.id)}
else if(action==='report'){if(!['threads','replies'].includes(b.kind)||!clean(b.body))fail('Invalid report');const target=await one(`SELECT * FROM ${b.kind} WHERE id=?`,b.id);if(!target)fail('Post not found',404);await canThread(b.kind==='threads'?target:await one('SELECT * FROM threads WHERE id=?',target.tid));await run('INSERT INTO reports(uid,kind,target,reason) VALUES(?,?,?,?)',me.id,b.kind,b.id,clean(b.body,500))}
else if(action==='delete'||action==='edit'){if(!['threads','replies'].includes(b.kind))fail('Invalid type');const p=await one(`SELECT * FROM ${b.kind} WHERE id=?`,b.id);if(!p||(!mod&&p.uid!==me.id))fail('Forbidden',403);await canThread(b.kind==='threads'?p:await one('SELECT * FROM threads WHERE id=?',p.tid));if(action==='edit'){if(!clean(b.body))fail('Empty body');await run(`UPDATE ${b.kind} SET body=? WHERE id=?`,clean(b.body),b.id)}else if(b.kind==='threads')await db.batch([q('DELETE FROM comment_links WHERE reply_id IN (SELECT id FROM replies WHERE tid=?)',b.id),q('DELETE FROM replies WHERE tid=?',b.id),q('DELETE FROM likes WHERE tid=?',b.id),q('DELETE FROM threads WHERE id=?',b.id)]);else await db.batch([q('DELETE FROM comment_links WHERE reply_id=? OR parent_id=?',b.id,b.id),q('DELETE FROM replies WHERE id=?',b.id)])}
else if(action==='moderate'){staff();if(!['locked','pinned'].includes(b.field))fail('Invalid field');await run(`UPDATE threads SET ${b.field}=? WHERE id=?`,b.value?1:0,b.id)}
else if(action==='userStatus'){owner();if(!['active','pending','suspended'].includes(b.status)||Number(b.id)===me.id)fail('Invalid status');await db.batch([q('UPDATE users SET status=? WHERE id=? AND role<>\'admin\'',b.status,b.id),q('DELETE FROM sessions WHERE uid=?',b.id)])}
else if(action==='honour'){owner();await run('UPDATE users SET honour=? WHERE id=?',clean(b.honour,100),b.id)}
else if(action==='allianceMotto'){await run('UPDATE alliances SET motto=? WHERE id=? AND leader=?',clean(b.motto,160),b.id,me.id)}
else if(action==='allianceRank'){const a=await one('SELECT id FROM alliances WHERE leader=?',me.id);if(!a)fail('Forbidden',403);await run('UPDATE membership SET rank=? WHERE uid=? AND aid=?',clean(b.rank,60),b.id,a.id)}
else if(action==='role'){owner();if(!['member','moderator'].includes(b.role)||Number(b.id)===me.id)fail('Invalid role');await run("UPDATE users SET role=? WHERE id=? AND role<>'admin'",b.role,b.id)}
else if(action==='reset'){owner();const recovery=random();await db.batch([q("UPDATE users SET recovery=? WHERE id=? AND role<>'admin'",await digest(recovery),b.id),q('DELETE FROM sessions WHERE uid=?',b.id)]);return json({recovery})}
else if(action==='dismiss'){staff();await run('DELETE FROM reports WHERE id=?',b.id)}
else if(action==='dissolve'){owner();await db.batch([q('DELETE FROM membership WHERE aid=?',b.id),q('DELETE FROM diplomacy WHERE a=? OR b=?',b.id,b.id),q('DELETE FROM comment_links WHERE reply_id IN (SELECT r.id FROM replies r JOIN threads t ON r.tid=t.id WHERE t.aid=?)',b.id),q('DELETE FROM replies WHERE tid IN (SELECT id FROM threads WHERE aid=?)',b.id),q('DELETE FROM likes WHERE tid IN (SELECT id FROM threads WHERE aid=?)',b.id),q('DELETE FROM threads WHERE aid=?',b.id),q('DELETE FROM atlas_land WHERE aid=?',b.id),q('DELETE FROM alliance_styles WHERE aid=?',b.id),q('DELETE FROM alliances WHERE id=?',b.id)])}
else fail('Unknown action',404);return json({ok:true});
}catch(e){if(e.s)return json({error:e.s},e.status||400);const ref=random().slice(0,12);console.error(JSON.stringify({event:'forum_error',ref,action,stage,type:e.name||'Error',message:String(e.message||'Unknown error').replace(/\b[0-9a-f]{32,}\b/gi,'[redacted]').slice(0,300)}));return json({error:`Server error during ${stage} (${ref}). Check Worker logs.`},500)}}
