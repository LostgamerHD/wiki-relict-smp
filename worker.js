import { onRequest } from './functions/api/forum.js';
const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/minecraft-sync'){
  if(request.method!=='POST')return json({error:'POST required'},405);
  if(!env.RELICT_SYNC_SECRET||request.headers.get('Authorization')!==`Bearer ${env.RELICT_SYNC_SECRET}`)return json({error:'Unauthorized'},401);
  try{const raw=await request.text();if(raw.length>200000)return json({error:'Too large'},413);const rows=JSON.parse(raw);if(!Array.isArray(rows)||rows.length>1000||rows.some(x=>!x||!(/^[A-Za-z0-9_]{3,16}$/).test(x.name)||!Number.isSafeInteger(x.bounty)||x.bounty<0||x.bounty>2147483647||typeof x.online!=='boolean'))return json({error:'Invalid rows'},400);
  const db=env.FORUM_DB;const now=Math.floor(Date.now()/1000);for(let i=0;i<rows.length;i+=50)await db.batch(rows.slice(i,i+50).map(x=>db.prepare('INSERT INTO mc_stats VALUES(?,?,?,?) ON CONFLICT(username) DO UPDATE SET bounty=excluded.bounty,online=excluded.online,updated=excluded.updated').bind(x.name.toLowerCase(),x.bounty,x.online?1:0,now)));return json({ok:true,count:rows.length});}catch(e){return json({error:'Sync failed'},500)}
 }
 if(path==='/api/forum'||path==='/api/forum/')return onRequest({request,env});return env.ASSETS.fetch(request);
}};
