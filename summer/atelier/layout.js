import {assign,roster} from './roster.js'
const {sin,cos,atan2,hypot,PI}=Math
export const wrap=a=>atan2(sin(a),cos(a))
export const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
export const point=(b,x,z)=>({x:b.x+x*b.c+z*b.s,z:b.z-x*b.s+z*b.c})
export const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)
export const heading=b=>atan2(b.s,b.c)
export const ground=.064
export function layout(env){
 const {plazaProgramme,campBenches,plazaFrame,blocked,residentModel}=env
 const {people}=plazaProgramme()
 const crowd=plazaProgramme()
 const benches=campBenches.filter(b=>{
  const [u,v]=plazaFrame(b.x,b.z)
  return Math.abs(u)<11&&v>-7&&v<33
 })
 const nearTarget=b=>{const [u,v]=plazaFrame(b.x,b.z);return hypot(u+10,v-6.4)}
 const bench=benches.slice().sort((a,b)=>nearTarget(a)-nearTarget(b))[0]
 const seats=benches.flatMap(b=>[-1,0,1].map(k=>({...point(b,k*(b.w-.315),.158),b,k})))
 const history=[]
 function prepare(p){
  Object.assign(p,{model:residentModel(p),speech:'',greeting:'',look:0,pitch:0,attention:0,dance:0,wave:0})
  return p
 }
 for(const p of [...people,...crowd.people])prepare(p)
 const copies=Array.from({length:3},()=>people.map(p=>prepare({...p})))
 function dress(ids){
  for(const p of people){
   const id=ids[p.i]
   assign(p,id);assign(crowd.people[p.i],id)
   for(const cast of copies)assign(cast[p.i],id)
  }
 }
 function reset(){
  dress(people.map(p=>p.i))
  const pos=[[-1.99,1.36,.37],[-1.35,1.01,.13],[-.41,.158,.22],[.41,.158,-.25],[1.31,.74,-.16],[2.04,1.08,-.34]]
  for(const p of people){
   const [x,z,a]=pos[p.i],sit=p.i===2||p.i===3
   Object.assign(p,point(bench,x,z),{y:sit?bench.base:ground,yaw:heading(bench)+a,seat:sit?bench:null,
    motion:null,seated:sit,action:sit?'sit':'stand',step:0,phase:p.i*1.1,travel:0})
  }
 }
 function save(){
  history.push(people.map(({x,y,z,yaw,seat,seated,phase,action,travel,lookId})=>({x,y,z,yaw,seat,seated,phase,action,travel,lookId})))
  if(history.length>40)history.shift()
 }
 function undo(){
  const old=history.pop()
  if(old){dress(old.map(p=>p.lookId));old.forEach((v,i)=>Object.assign(people[i],v,{motion:null}))}
 }
 const free=(p,q,r)=>people.every(o=>o===p||distance(o,q)>r)
 function onSquare(q){
  const [x,z]=plazaFrame(q.x,q.z)
  if(x< -9.25||x>9.96||z< -8.9||z>36.7||Math.abs(x-.52)<5.98&&Math.abs(z+3.44)<5.05)return false
  return !blocked(q.x,q.z,ground,.22)
 }
 function canStand(p,q){
  if(!onSquare(q)||!free(p,q,.52))return false
  return people.every(o=>o===p||!o.seated||distance(q,point(o.seat,(o.x-o.seat.x)*o.seat.c-(o.z-o.seat.z)*o.seat.s,.57))>.43)
 }
 function seatAt(p,q,limit=Infinity){
  let choice
  for(const s of seats){
   const d=distance(s,q)
   if(d>=limit||!free(p,s,.565)||!free(p,point(s.b,s.k*(s.b.w-.315),.64),.42))continue
   choice=s;limit=d
  }
  return choice
 }
 function toSeat(p,s){
  Object.assign(p,{x:s.x,z:s.z,y:s.b.base,seat:s.b,seated:true,yaw:heading(s.b)-s.k*.095,action:'sit'})
 }
 function toGround(p,q){
  Object.assign(p,{x:q.x,z:q.z,y:ground,seat:null,seated:false,action:'stand'})
 }
 function stand(p){
  if(!p.seated)return true
  for(const z of [.91,1.13,1.41,1.72])for(const dx of [0,.33,-.33,.72,-.72]){
   const q=point({...p,c:p.seat.c,s:p.seat.s},dx,z)
   if(canStand(p,q)){toGround(p,q);return true}
  }
  return false
 }
 function rotate(p,dir){
  const angle=p.yaw+dir*PI/4
  if(p.seated){
   const base=heading(p.seat)
   p.yaw=base+clamp(wrap(angle-base),-.59,.59)
  }else p.yaw=wrap(angle)
 }
 function walk(p,dt){
  if(p.action!=='walk'||!dt)return
  const travel=dt*1.09*p.scale*Math.min(1,(p.step||0)+dt*7)
  const q={x:p.x+sin(p.yaw)*travel,z:p.z+cos(p.yaw)*travel}
  if(!canStand(p,q)){p.action='stand';return false}
  Object.assign(p,q)
  p.travel+=travel
  p.phase+=travel*2*PI/((p.i===1?1.18:1.068)*p.scale)
  return true
 }
 // Keep each entry in world metres for the camp renderer. Identify a bench
 // by its anchor, so reordering campBenches cannot attach someone to another.
 function serialize(){
  return people.map(({i,lookId,name,x,y,z,yaw,action,phase,seat})=>({
   i,lookId,name,x,y,z,yaw,action,phase,bench:seat?[seat.x,seat.z]:null
  }))
 }
 function restore(rows){
  if(!Array.isArray(rows)||rows.length!==people.length)throw Error('Нужны все шесть пионеров')
  const ids=rows.map(row=>row.lookId??row.i)
  if(new Set(ids).size!==people.length||ids.some(id=>!Number.isInteger(id)||!roster[id]))throw Error('Проверьте состав')
  const staged=rows.map((row,i)=>{
   const {x,z,action,yaw,phase}=row
   if(row.i!==i||![x,z,yaw,phase].every(Number.isFinite)||Math.abs(yaw)>2*PI||Math.abs(phase)>1e7||
      !['stand','sit','walk','wave'].includes(action))throw Error('Неизвестная поза')
   const seated=action==='sit',seat=seated?benches.find(b=>b.x===row.bench?.[0]&&b.z===row.bench?.[1]):null
   if(seated){
    if(!seat)throw Error('Лавочка не найдена')
    const u=(x-seat.x)*seat.c-(z-seat.z)*seat.s
    const v=(x-seat.x)*seat.s+(z-seat.z)*seat.c
    if(Math.abs(u)>seat.w-.22||Math.abs(v-.158)>.01||Math.abs(wrap(yaw-heading(seat)))>.6)
     throw Error('Проверьте посадку на лавочке')
   }else{
    if(!onSquare(row))throw Error('Место недоступно')
   }
   return {x,z,y:seat?seat.base:ground,action,seated,seat,yaw,phase,travel:0}
  })
  for(let i=0;i<staged.length;i++){
   if(staged.slice(i+1).some(p=>distance(p,staged[i])<.5))throw Error('Два пионера занимают одно место')
  }
  save()
  dress(ids)
  staged.forEach((s,i)=>Object.assign(people[i],s,{motion:null}))
 }
 function compare(p,action,yaw){
  const seated=action==='sit'
  // The three trials share a physical bench. In a standing pose put them
  // a few steps in front of it, with space beyond for a full camera orbit.
  return copies.map((cast,j)=>{
   const c=cast[p.i],a=heading(bench)
   Object.assign(c,point(bench,(j-1)*(seated?.725:1.06),seated?.158:3.74),{
    seated,y:seated?bench.base:ground,yaw:a+(seated?clamp(yaw,-.59,.59):yaw),action,phase:p.phase,seat:seated?bench:null})
   return c
  })
 }
 reset()
 return {people,crowd,bench,seats,history,dress,reset,save,undo,serialize,restore,seatAt,toSeat,toGround,stand,rotate,canStand,walk,compare}
}
