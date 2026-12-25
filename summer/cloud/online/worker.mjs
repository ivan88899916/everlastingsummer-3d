import {DurableObject} from 'cloudflare:workers'
import {DailyBudget,policy} from './quota.mjs'

const publicSeats=20
const deviceTTL=90*86400
const ownerCookie='__Host-camp-owner'
const deviceKey=async token=>{
 if(!/^[a-f0-9-]{36}$/.test(token||''))return null
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}

async function ownerRequest(request,url,env){
 const action=url.searchParams.get('owner')
 const headers={'Cache-Control':'no-store'}
 const denied=()=>new Response('Forbidden',{status:403,headers})
 if(request.method!=='POST'||!env.OWNER_ADMIN)return denied()
 const camp=env.CAMP.getByName('main')
 if(action==='activate'){
  if(request.headers.get('Origin')!==url.origin)return denied()
  const ticket=await deviceKey(request.headers.get('X-Camp-Ticket'))
  if(!ticket)return denied()
  const session=crypto.randomUUID()
  if(!await camp.activate(ticket,await deviceKey(session)))return denied()
  headers['Set-Cookie']=ownerCookie+'='+session+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+deviceTTL
  return new Response(null,{status:204,headers})
 }
 if(request.headers.get('Authorization')!=='Bearer '+env.OWNER_ADMIN)return denied()
 if(action==='issue'){
  const ticket=crypto.randomUUID()
  const expires=await camp.issue(await deviceKey(ticket))
  return Response.json({ticket,expires},{headers})
 }
 if(action==='revoke'){
  await camp.revoke()
  return new Response(null,{status:204,headers})
 }
 return denied()
}
function valid(p){
 if(!Array.isArray(p)||p.length!==7)return false
 const [x,y,z,yaw,layer,jump,boat]=p
 return [x,y,z,yaw].every(Number.isFinite)&&Math.abs(x)<=1000&&Math.abs(z)<=1000&&
  Math.abs(y)<=100&&Math.abs(yaw)<=3.15&&[0,1,2].includes(layer)&&
  Number.isSafeInteger(jump)&&jump>=0&&typeof boat==='boolean'
}

export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname!=='/sync')return new Response('Not found',{status:404})
  if(url.searchParams.has('owner'))return ownerRequest(request,url,env)
  if(request.method==='GET'&&url.searchParams.has('status')){
   const admin=url.searchParams.has('admin')
   if(admin&&(!env.QUOTA_READ||request.headers.get('Authorization')!=='Bearer '+env.QUOTA_READ))
    return new Response('Forbidden',{status:403})
   const headers={'Cache-Control':'no-store'}
   try{
    const result=await env.CAMP.getByName('main').report(admin)
    return Response.json(result,{headers})
   }catch(e){
    const limited=/exceeded.*(?:quota|daily limit)|quota exceeded|daily limit exceeded/i.test(e.message)
    return Response.json({limited},{status:limited?429:503,headers})
   }
  }
  if(request.method!=='GET'||request.headers.get('Upgrade')?.toLowerCase()!=='websocket')
   return new Response('WebSocket required',{status:426})
  if(request.headers.get('Origin')!==url.origin)return new Response('Forbidden',{status:403})
  return env.CAMP.getByName('main').fetch(request)
 }
}

// One shared camp. The ordered player list and sky are restored from live
// socket attachments when the object wakes. Storage holds counters and
// hashes of the short-lived ticket and trusted browser credentials.
export class Camp extends DurableObject {
 constructor(ctx,env){
  super(ctx,env)
  this.budget=new DailyBudget(ctx.storage.kv,Date.now())
  this.mode=policy(this.budget.used).mode
  this.resetSky();this.serial=0
  this.players=new Map()
  this.devices=ctx.storage.kv.get('owner-devices')||[]
  const restored=ctx.getWebSockets().map(ws=>[ws,ws.deserializeAttachment()])
    .filter(([ws,p])=>ws.readyState===1&&p).sort((a,b)=>a[1].id-b[1].id)
  for(const [ws,p] of restored){
   this.players.set(ws,p)
   this.serial=p.id;this.time=p.time;this.winter=p.winter??true
  }
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
 }
 issue(hash){
  this.charge(true)
  const expires=Date.now()+300000
  this.ctx.storage.kv.put('owner-ticket',{hash,expires})
  return expires
 }
 activate(hash,key){
  this.charge(true)
  const kv=this.ctx.storage.kv,ticket=kv.get('owner-ticket')
  if(!ticket||ticket.expires<=Date.now()||ticket.hash!==hash)return false
  // Synchronous storage calls keep ticket consumption and enrollment atomic.
  kv.delete('owner-ticket')
  this.devices=this.devices.filter(d=>d.until>Date.now()).slice(-11)
  this.devices.push({key,until:Date.now()+deviceTTL*1000})
  kv.put('owner-devices',this.devices)
  return true
 }
 revoke(){
  this.charge(true)
  this.ctx.storage.kv.delete('owner-ticket')
  this.ctx.storage.kv.delete('owner-devices')
  this.devices=[]
  // If all public seats are occupied, end only the now-revoked extra session.
  if(this.players.size>publicSeats){
   const reserved=[...this.players].reverse().find(([,p])=>p.owner)
   if(reserved)this.disconnect(reserved[0],reserved[1],'revoked')
  }
  for(const [ws,p] of this.players)if(p.owner||p.delegated){
   p.owner=false;p.delegated=false;ws.serializeAttachment(p)
  }
  this.roster()
 }
 leader(){
  let first,owner
  for(const p of this.players.values()){
   if(p.delegated)return p
   first??=p
   if(p.owner)owner=p
  }
  return owner||first
 }
 delegate(target){
  // Keep the assignment on the live socket, including across hibernation.
  for(const [ws,p] of this.players){
   if(!!p.delegated===(p===target))continue
   p.delegated=p===target
   ws.serializeAttachment(p)
  }
 }
 // Older tabs treat unknown close codes as network failures. Reject only
 // retries of the removed session, never a fresh login or a nickname.
 removed=new Map()
 disconnect(peer,player,reason){
  if(player.resume)this.removed.set(player.resume,Date.now()+45000)
  this.players.delete(peer)
  peer.serializeAttachment(null)
  try{peer.send(JSON.stringify({type:'kicked',reason}))}catch{}
  peer.close(reason==='revoked'?4009:4008,reason)
 }
 moderate(ws,actor,{action,target}){
  if(!actor.owner||this.players.get(ws)!==actor)return
  // A fresh public reference per join avoids acting on a reused name or ID.
  const entry=typeof target==='string'&&[...this.players].find(([peer,p])=>peer.readyState===1&&p.ref===target)
  if(!entry){ws.send(JSON.stringify({type:'gone'}));return}
  const [peer,player]=entry
  if(action==='lead'){
   if(this.leader()===player)return
   this.delegate(player)
  }else if(action==='kick'&&!player.owner&&player!==actor){
   this.disconnect(peer,player,'removed by owner')
  }else return
  this.roster()
 }
 // Exactly one owner can be counted outside the public seats. Joining
 // first or last, delegating, and reconnecting all use the same rule.
 capacity(incomingOwner=false){
  return publicSeats+Number(incomingOwner||[...this.players.values()].some(p=>p.owner))
 }
 trusted(key){
  return !!key&&this.devices.some(d=>d.key===key&&d.until>Date.now())
 }
 report(admin){
  this.charge(true)
  const report=this.budget.info(Date.now())
  if(admin)return {...report,online:this.players.size,capacity:this.capacity()}
  return {paused:this.budget.paused,now:report.now,resetAt:report.resetAt}
 }
 charge(http=false){
  const now=Date.now()
  this.budget.count(now,http)
  // Auto-responses do not run this handler. Estimate the 30-second
  // application heartbeats lazily, without waking the room just to count.
  if(http||now-(this.lastHeartbeatCheck||0)>=10000){
   this.lastHeartbeatCheck=now
   for(const [ws,p] of this.players){
    const last=this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime()
    if(!last||last<=p.seen)continue
    const from=Math.max(p.seen,Math.floor(now/86400000)*86400000)
    if(last>=from)this.budget.record.messages+=Math.max(1,Math.floor((last-from)/30000))
    p.seen=last
    ws.serializeAttachment(p)
   }
  }
  const {mode,interval}=policy(this.budget.used)
  if(mode!==this.mode){
   this.mode=mode
   this.budget.save()
   if(mode==='pause'){
    this.broadcast({type:'quota',now,resetAt:this.budget.info(now).resetAt})
    for(const peer of this.players.keys())peer.close(4007,'daily budget')
    this.players.clear()
    this.resetSky()
   }else this.broadcast({type:'rate',mode,interval})
  }
  // Coalesce writes, including joins. No permanent timer prevents hibernation.
  if(!this.saving){
   this.saving=true
   this.ctx.waitUntil(new Promise(resolve=>setTimeout(()=>{
    this.saving=false
    this.budget.save()
    resolve()
   },5000)))
  }
  return mode!=='pause'
 }
 async fetch(request){
  if(!this.charge(true))return new Response('Daily budget reached',{status:429})
  const cookie=(request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(ownerCookie+'='))
  const key=cookie&&this.env.OWNER_ADMIN?await deviceKey(cookie.slice(ownerCookie.length+1)):null
  if(this.ctx.getWebSockets().length>=32+Number(this.trusted(key)))return new Response('Busy',{status:429})
  const [client,ws]=Object.values(new WebSocketPair())
  this.ctx.acceptWebSocket(ws)
  // Pending sockets cannot occupy a player slot without a valid name.
  this.ctx.waitUntil(new Promise(resolve=>{
   const t=setTimeout(()=>{this.pending.delete(ws);ws.close(1008,'timeout');resolve()},8000)
   this.pending.set(ws,{key,finish:()=>{clearTimeout(t);this.pending.delete(ws);resolve()}})
  }))
  return new Response(null,{status:101,webSocket:client})
 }
 pending=new Map()
 prune(){
  const now=Date.now()
  let changed=false
  for(const [ws,p] of this.players){
   const seen=Math.max(p.seen||0,this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime()||0)
   if(now-seen<=45000&&ws.readyState===1)continue
   this.players.delete(ws);changed=true
   if(ws.readyState===1)ws.close(4005,'inactive')
  }
  this.checked=now
  if(changed)this.roster()
 }
 broadcast(msg,include){
  const encoded=JSON.stringify(msg)
  for(const [ws,p] of this.players){
   if(ws.readyState!==1||(include&&!include(p)))continue
   try{ws.send(encoded)}catch{ws.close(1011,'connection')}
  }
 }
 chat(ws,p,{channel,text}){
  const reject=reason=>ws.send(JSON.stringify({type:'chatError',reason}))
  if(channel!=='camp'&&channel!=='near'||typeof text!=='string'||text.length>160)return reject('invalid')
  text=text.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\u200b\u200e\u200f]/gu,' ').replace(/\s+/gu,' ').trim()
  if(!text||!/[\p{L}\p{N}\p{P}\p{S}]/u.test(text))return reject('invalid')
  if(channel==='near'&&!p.pose)return reject('position')
  const now=Date.now()
  if(now-(p.chatAt||0)<1200)return reject('slow')
  // Only the cooldown survives hibernation. No transcript or client-supplied identity.
  p.chatAt=now
  ws.serializeAttachment(p)
  const message={type:'chat',channel,text,id:p.id,ref:p.ref,name:p.name,color:p.color}
  if(channel==='camp')return this.broadcast(message)
  const [,x,y,z,,layer]=p.pose
  this.broadcast(message,other=>{
   const q=other.pose
   return q&&q[5]===layer&&Math.hypot(q[1]-x,q[2]-y,q[3]-z)<=15
  })
 }
 resetSky(){
  this.time=1 // Sunset
  this.winter=true
 }
 roster(){
  if(!this.players.size)this.resetSky()
  const leader=this.leader()
  const people=[...this.players.values()]
  // Keep the leader first for older clients, without disturbing join order.
  if(leader&&leader!==people[0])people.unshift(...people.splice(people.indexOf(leader),1))
  const owners=people.filter(p=>p.owner).map(p=>p.id)
  this.broadcast({type:'roster',time:this.time,winter:this.winter,capacity:this.capacity(),owner:owners[0]||0,owners,...policy(this.budget.used),
   people:people.map(p=>[p.id,p.name,p.color,p.ref])})
  this.schedule()
 }
 schedule(){
  if(this.scheduled||!this.players.size)return
  this.scheduled=true
  this.ctx.waitUntil(new Promise(resolve=>setTimeout(()=>{
   this.scheduled=false
   this.broadcast({type:'poses',players:[...this.players.values()].filter(p=>p.pose).map(p=>p.pose)})
   resolve()
  },80)))
 }
 join(ws,name,resume){
  const pending=this.pending.get(ws)
  if(!pending)return ws.close(1008,'expired')
  pending.finish()
  const owner=this.trusted(pending.key)
  this.prune()
  const capacity=this.capacity(owner)
  if(typeof name!=='string')return ws.close(4003,'name')
  name=name.normalize('NFC').trim().replace(/\s+/gu,' ')
  if(!/^[\p{L}\p{N} _-]{1,16}$/u.test(name))return ws.close(4003,'name')
  if(typeof resume==='string'&&resume.length===36){
   for(const [key,until] of this.removed)if(until<=Date.now())this.removed.delete(key)
   if(!owner&&this.removed.has(resume))return ws.close(4008,'removed by owner')
   for(const [old,p] of this.players){
    if(p.resume!==resume||p.name!==name||!!p.owner!==owner)continue
    this.players=new Map([...this.players].map(([peer,state])=>[peer===old?ws:peer,state]))
    p.seen=Date.now()
    ws.serializeAttachment(p)
    old.close(4006,'resumed')
    ws.send(JSON.stringify({type:'hello',id:p.id,capacity,color:p.color,chat:true}))
    return this.roster()
   }
  }
  if(this.players.size>=capacity)return ws.close(owner?4010:4002,'full')
  const used=[...this.players.values()]
  if(used.some(p=>p.name.toLowerCase()===name.toLowerCase()))return ws.close(4004,'duplicate')
  let color=0
  while(used.some(p=>p.color===color))color++
  if(owner)this.delegate(null)
  const p={id:++this.serial,ref:crypto.randomUUID(),name,color,owner,time:this.time,winter:this.winter,since:Date.now(),seen:Date.now(),count:0,
   resume:typeof resume==='string'&&resume.length===36?resume:null}
  this.players.set(ws,p)
  ws.serializeAttachment(p)
  ws.send(JSON.stringify({type:'hello',id:p.id,capacity,color,chat:true}))
  this.roster()
 }
 webSocketMessage(ws,raw){
  if(!this.charge()){
   if(ws.readyState===1)ws.close(4007,'daily budget')
   return
  }
  // Allow for JSON escaping of quotes and backslashes in 160-character chat.
  if(typeof raw!=='string'||raw.length>512)return ws.close(1008,'size')
  let data
  try{data=JSON.parse(raw)}catch{return ws.close(1008,'json')}
  const p=this.players.get(ws)
  if(raw.length>256&&(!p||data?.type!=='chat'))return ws.close(1008,'size')
  if(!p)return this.join(ws,data?.name,data?.resume)
  p.seen=Date.now()
  if(Date.now()-(this.checked||0)>10000)this.prune()
  if(Date.now()-p.since>=1000){p.since=Date.now();p.count=0}
  const cap=Math.max(4,Math.ceil(1000/policy(this.budget.used).interval)+5)
  if(++p.count>cap)return ws.close(1008,'rate')
  if(data?.type==='chat')return this.chat(ws,p,data)
  if(data?.type==='moderate')return this.moderate(ws,p,data)
  if(data?.type==='sky'||data?.type==='season'){
   if(this.leader()!==p)return
   const now=Date.now()
   if(data.type==='season'){
    if(typeof data.winter!=='boolean'||now-(p.seasonAt||0)<600)return
    this.winter=data.winter;p.seasonAt=now
   }else{
    if(![0,1,2,3,4].includes(data.time)||now-(p.skyAt||0)<600)return
    this.time=data.time;p.skyAt=now
   }
   for(const [peer,state] of this.players){
    state.time=this.time;state.winter=this.winter;peer.serializeAttachment(state)
   }
   this.broadcast({type:'sky',time:this.time,winter:this.winter})
   return
  }
  if(!valid(data))return ws.close(1008,'pose')
  p.pose=[p.id,...data];ws.serializeAttachment(p)
  this.schedule()
 }
 webSocketClose(ws,code){
  this.pending.get(ws)?.finish()
  if(this.players.delete(ws))this.roster()
  if(ws.readyState===2&&code!==1006)ws.close(1000)
 }
 webSocketError(ws){this.webSocketClose(ws,1006)}
}
