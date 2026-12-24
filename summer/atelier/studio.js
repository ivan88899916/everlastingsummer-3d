import * as T from 'three'
import {company,portrait as paintPortrait} from './cast.js'
import {gallery} from './gallery.js'
import {layout,point,heading,distance,clamp,wrap,ground} from './layout.js'
import {icon} from './icons.js'
import {changeSeat} from './motion.js'

const {PI,sin,cos,atan2,max,min,abs}=Math
const $=s=>document.querySelector(s)
const button=id=>$('#'+id)
const press=(node,v)=>node.setAttribute('aria-pressed',String(v))
const names=['3D','Гибрид','2,5D']

export function studio(env){
 const {camera,world,poseResident,models}=env
 const scene=layout(env),{people,crowd,bench}=scene
 const group=new T.Group();world.add(group)
 const figures=company(env,group)
 const canvas=button('view'),tags=button('tags'),help=$('dialog')
 const bm=heading(bench)
 let style=2,id=1,mode='place',clock=1.3,light=0,paused=false
 let all=true,zoom=1,portrait=false,orbit=bm,elevation=.135,follow=true,dirty=true
 let focus=point(bench,0,.45),targetY=.89,framing=3.1
 let compareAction='stand',angle=0,phase=0,notice,shown=[],last=0
 const isTest=location.search.includes('test')
 const active=()=>people[id]
 const compared=()=>mode==='compare'
 const demo=()=>mode==='demo'
 const label=(id,glyph,desc)=>{const b=button(id);b.innerHTML=icon(glyph)+(desc?'<span>'+desc+'</span>':'')}
 const note=text=>{
  clearTimeout(notice)
  button('note').textContent=text
  if(text)notice=setTimeout(()=>button('note').textContent='',2350)
 }
 document.querySelectorAll('[data-icon]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon)))
 const picks=people.map(({name},i)=>{
  const b=document.createElement('button')
  b.title=name+' ('+(i+1)+')'
  b.innerHTML='<span><canvas width="120" height="120"></canvas></span><b>'+name+'</b>'
  b.ondblclick=()=>menu.show(i)
  b.onclick=()=>choose(i)
  button('cast').append(b)
  return b
 })
 const menu=gallery(models,()=>people.map(p=>p.lookId),(ids,slot,group)=>{
  scene.save();scene.dress(ids);style=2
  choose(group?-1:slot)
 },true)
 const styles=[...document.querySelectorAll('[data-style]')]
 const actions=[...document.querySelectorAll('[data-act]')]
 const labels=names.map((n,i)=>{
  const el=document.createElement('span');el.className='tag';el.textContent=n;tags.append(el)
  el.onclick=()=>changeStyle(i)
  return el
 })
 function sync(){
  dirty=true
  styles.forEach((b,k)=>press(b,!compared()&&k===style))
  press(button('compare'),compared())
  press(button('all'),all)
  picks.forEach((b,k)=>{
   press(b,k===id&&!all)
   const {lookId,name}=people[k]
   if(b.lookId===lookId)return
   b.lookId=lookId;b.title=name+' ('+(k+1)+')'
   b.querySelector('b').textContent=name
   paintPortrait(b.querySelector('canvas'),models,lookId)
  })
  tags.hidden=!compared()
  const p=active()
  actions.forEach(b=>press(b,all?people.every(o=>o.action===b.dataset.act):(compared()?compareAction:p.action)===b.dataset.act))
  button('actions').hidden=demo()
  press(button('portrait'),portrait)
  button('undo').disabled=mode!=='place'||!scene.history.length
  label('light',['sun','dawn','moon'][light],['День','Закат','Ночь'][light])
  label('pause',paused?'play':'pause')
  button('pause').title=paused?'Продолжить (пробел)':'Пауза (пробел)'
  label('programme',demo()?'stop':'play',demo()?'К расстановке':'Оживить')
  button('programme').title=demo()?'Вернуться к расстановке':'Прогулка, альбом и игра в мяч'
  button('hint').textContent=compared()?'Потяните за фон, чтобы сменить ракурс':demo()?'Выберите портрет, чтобы перейти к паре':all?
   'Перетащите пионера на дорожку или лавочку':p.name+' · '+(p.seated?'На лавочке':p.action==='walk'?'Идёт':p.action==='wave'?'Машет рукой':'Стоит')
 }
 function resetView(){
  follow=true;zoom=1;portrait=false;elevation=demo()&&all?.35:.13
  orbit=demo()?(id<2?env.plaza.a:id<4?bm:env.plaza.a-PI/2):compared()||all?bm:active().seat?heading(active().seat):active().yaw
  figures.reset()
 }
 function choose(i){
  if(i<0){
   if(compared())mode='place'
   all=true
  }else{
   id=i;all=false
   if(demo()&&light===2&&(i<2||i>=4)){light=1;env.setLight(light)}
  }
  const close=portrait
  if(!compared()){resetView();if(i>=0)portrait=close}
  figures.reset();sync()
 }
 function changeStyle(k){
  style=k
  if(compared()){mode='place';resetView()}
  sync()
 }
 function compare(){
  if(compared())mode='place'
  else {
   mode='compare';all=false;angle=0;phase=active().phase;compareAction=active().action
  }
  resetView();sync()
 }
 function programme(){
  mode=demo()?'place':'demo'
  if(demo()){
   id=light===2?2:0;all=false;clock=2.25;paused=false
  }else all=true
  resetView();sync()
 }
 function reset(){
  if(mode==='place')scene.save()
  mode='place';scene.reset();all=true;id=1;light=0;clock=1.3;paused=false
  env.setLight(light);resetView();sync()
 }
 function pose(which){
  if(demo())return
  if(compared()){
   if((which==='sit')!==(compareAction==='sit')){
    const from=scene.compare(active(),compareAction,angle).map(p=>({...p}))
    scene.compare(active(),which,angle).forEach((p,j)=>changeSeat(p,from[j]))
    paused=false
   }
   compareAction=which;follow=true;sync();return
  }
  scene.save()
  for(const p of all?people:[active()]){
   const from={...p}
   if(which==='sit'){
    if(p.seated)continue
    const s=scene.seatAt(p,p)
    if(!s){note('Свободных мест поблизости нет');scene.undo();return}
    scene.toSeat(p,s)
    if(!all)resetView()
   }else{
    if(!scene.stand(p)){note('Перед лавочкой занято');scene.undo();return}
    p.action=which
   }
   if(from.seated!==p.seated)changeSeat(p,from)
  }
  if(which==='walk'||people.some(p=>p.motion))paused=false
  follow=true
  sync()
 }
 function rotate(sign){
  if(demo()){orbit+=sign*PI/4;return}
  if(compared())angle=compareAction==='sit'?clamp(angle+sign*PI/4,-.59,.59):wrap(angle+sign*PI/4)
  else{
   scene.save()
   for(const p of all?people:[active()])scene.rotate(p,sign)
  }
  sync()
 }
 function zoomFace(){
  if(all)all=false
  follow=true;portrait=!portrait;zoom=1
  if(!compared()&&!demo())orbit=active().yaw
  sync()
 }
 function toggle(){
  button('show').hidden=!button('show').hidden
  document.body.classList.toggle('clear',!button('show').hidden)
 }
 function undo(){
  if(demo()||compared()||!scene.history.length)return
  scene.undo();follow=true;sync()
 }
 function zoomBy(f){zoom=clamp(zoom*f,.25,3.8);dirty=true}
 function changeTime(){
  light=(light+1)%3;env.setLight(light)
  if(demo()&&light===2)choose(2)
  sync()
 }
 function pause(){paused=!paused;sync()}
 const files=button('files'),source=button('source')
 function save(){
  const state={version:1,style,light,people:scene.serialize()}
  const link=document.createElement('a')
  link.download='Otryad.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),3000)
  files.close()
 }
 source.onchange=async()=>{
  const f=source.files[0]
  if(!f)return
  source.value=''
  files.close()
  try{
   if(f.size>32000)throw Error()
   const data=JSON.parse(await f.text())
   if(data.version!==1||![data.style,data.light].every(n=>[0,1,2].includes(n)))throw Error()
   scene.restore(data.people)
   mode='place';all=true;style=data.style;light=data.light;env.setLight(light)
   paused=true;resetView();sync();note('Расстановка открыта на паузе')
  }catch{note('Проверьте файл расстановки. Сцена не изменилась')}
 }
 const buttons={left:()=>rotate(-1),right:()=>rotate(1),all:()=>choose(-1),compare,programme,reset,
  heroes:()=>menu.show(id),file:()=>files.showModal(),done:()=>files.close(),save,load:()=>source.click(),
  closer:()=>zoomBy(.78),further:()=>zoomBy(1.28),focus:()=>{all=false;resetView();sync()},portrait:zoomFace,
  light:changeTime,pause,undo,help:()=>help.showModal(),close:()=>help.close(),hide:toggle,show:toggle}
 for(const [k,f] of Object.entries(buttons))button(k).onclick=f
 styles.forEach((b,i)=>b.onclick=()=>changeStyle(i))
 actions.forEach(b=>b.onclick=()=>pose(b.dataset.act))
 window.addEventListener('keydown',e=>{
  if(help.open||files.open||menu.dialog.open||e.altKey||e.repeat)return
  if(e.ctrlKey||e.metaKey){if(e.code==='KeyZ'){e.preventDefault();undo()}return}
  if(/^Digit[0-6]$/.test(e.code)){choose(+e.key-1);return}
  const f={KeyJ:buttons.heroes,BracketLeft:()=>menu.cycle(-1,id),BracketRight:()=>menu.cycle(1,id),
   ArrowLeft:buttons.left,ArrowRight:buttons.right,Space:pause,KeyC:compare,KeyZ:zoomFace,KeyF:buttons.focus,
   KeyH:toggle,KeyT:changeTime,KeyR:reset,Equal:buttons.closer,Minus:buttons.further,KeyP:programme}[e.code]
  if(f){e.preventDefault();f()}
 })
 const screen=new T.Vector3()
 function project(p,h){
  screen.set(p.x,p.y+h,p.z).project(camera)
  return {x:(screen.x+1)*innerWidth/2,y:(1-screen.y)*innerHeight/2,z:screen.z}
 }
 const ray=new T.Raycaster(),groundPlane=new T.Plane(new T.Vector3(0,1,0),-ground)
 function at(x,y,h=ground){
  ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},camera)
  groundPlane.constant=-h
  return ray.ray.intersectPlane(groundPlane,new T.Vector3())
 }
 function hit(x,y){
  let found,best=Infinity
  for(const p of shown){
   const toe=project(p,0),head=project(p,(p.seated?1.412:1.762)*p.scale)
   if(head.z>1||head.z<0)continue
   const h=toe.y-head.y
   if(y<head.y-5||y>toe.y+4||abs(x-toe.x)>max(17,h*(p.seated?.24:.17)))continue
   if(abs(x-toe.x)<best){best=abs(x-toe.x);found=p}
  }
  return found
 }
 const fingers=new Map()
 let drag=null,pinch=0
 const spread=()=>distance(...fingers.values())
 canvas.onpointerdown=e=>{
  const x=e.clientX,y=e.clientY
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,{x,y})
  if(fingers.size===2){pinch=spread();drag=null;return}
  const hitActor=hit(x,y)
  const p=hitActor&&mode==='place'?people[hitActor.i]:hitActor
  drag={x,y,firstX:x,firstY:y,p,kind:p&&mode==='place'?'move':'orbit',began:false}
 }
 canvas.onpointermove=e=>{
  const x=e.clientX,y=e.clientY
  if(!fingers.has(e.pointerId)){
   canvas.style.cursor=hit(x,y)&&!compared()?'pointer':'grab'
   return
  }
  fingers.set(e.pointerId,{x,y})
  if(fingers.size===2){
   const current=spread()
   if(current>10&&pinch>10)zoomBy(pinch/current)
   pinch=current;return
  }
  if(!drag)return
  if(!drag.began&&Math.hypot(drag.firstX-x,drag.firstY-y)<5)return
  if(drag.kind==='move'){
   const p=drag.p
   if(!drag.began){
    id=p.i;all=false;follow=false
    scene.save()
    p.motion=null
    // Project the feet instead of extending a ray through the grabbed head.
    // At eye level that ray can point above the horizon.
    const o=project({x:p.x,z:p.z,y:ground},0)
    drag.dx=o.x-drag.firstX;drag.dy=o.y-drag.firstY
    sync()
   }
   const v=at(x+drag.dx,y+drag.dy),onBench=at(x,y,.495)
   if(v){
    // Preserve the grab offset on the paving. Also accept dropping the
    // cursor directly onto a seat when the initial grab was high up.
    const seat=scene.seatAt(p,v,.52)||(onBench&&scene.seatAt(p,onBench,.44))
    if(seat)scene.toSeat(p,seat)
    else if(scene.canStand(p,v))scene.toGround(p,v)
   }
  }else{
   const dx=(x-drag.x)*.009
   if(compared()&&compareAction!=='sit')angle=wrap(angle+dx)
   else orbit=compared()?bm+clamp(orbit-bm-dx,-.94,.94):wrap(orbit-dx)
   elevation=clamp(elevation+(y-drag.y)*.005,-.11,.72)
  }
  dirty=true;drag.began=true;drag.x=x;drag.y=y
 }
 function release(e){
  fingers.delete(e.pointerId)
  if(!drag)return
  if(!drag.began&&e.type==='pointerup'){
   if(drag.p&&!compared())choose(drag.p.i)
   else if(!compared()&&!demo()){
    const p=at(drag.x,drag.y)
    if(p&&distance(p,focus)<10){
     focus=p;follow=false;portrait=false;targetY=.79
    }
   }
  }
  drag=null;sync()
 }
 canvas.onpointerup=canvas.onpointercancel=release
 canvas.ondblclick=e=>{if(hit(e.clientX,e.clientY))zoomFace()}
 canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(e.deltaY*.001))}

 function setCamera(){
  const narrow=innerWidth<670&&innerHeight>innerWidth
  const subject=shown.find(p=>p.i===id)||shown[0]
  const seated=subject?.seated
  const sit=subject.sitBlend??Number(seated)
  const a=camera.aspect
  const frac=narrow?.47:innerHeight<560?.64:.70
  let w=0,h=1.94,mid=subject
  if(compared()){
   mid=shown[1];w=2.92-.48*sit;h=2.03-.25*sit
  }else if(demo()&&!all&&!portrait){
   const p=shown.find(p=>p.i===(id^1))
   if(p){
    mid={x:(subject.x+p.x)/2,z:(subject.z+p.z)/2}
    w=distance(subject,p)+1.28
   }
  }else if(all){
   const X=shown.map(p=>p.x*cos(orbit)-p.z*sin(orbit))
   const Z=shown.map(p=>p.x*sin(orbit)+p.z*cos(orbit))
   const cx=(max(...X)+min(...X))/2,cz=(max(...Z)+min(...Z))/2
   mid={x:cx*cos(orbit)+cz*sin(orbit),z:cz*cos(orbit)-cx*sin(orbit)}
   const depth=max(...Z)-min(...Z)
   w=max(...X)-min(...X)+1.17+depth*.155
   h=1.99+depth*(.29+abs(sin(elevation)))
  }
  const close=portrait&&!all
  const aimY=close?(1.448-.324*sit)*subject.scale:demo()&&id>=4&&!all?1.31:.916-(all?0:.121*sit)
  if(follow){focus={x:mid.x,z:mid.z};targetY=aimY}
  if(close){
   if(compared())w=seated?1.96:2.69
   else w=.68
   h=.83
  }
  const available=narrow?.90:a<1.28?.74:.80
  if(follow)framing=max(h/frac,w/(available*a))
  camera.fov=narrow?43:35
  camera.updateProjectionMatrix()
  const r=clamp(framing*.5/Math.tan(camera.fov*PI/360)*zoom,.66,60)
  const y=targetY-(narrow?.025:0)
  camera.position.set(focus.x+sin(orbit)*r*cos(elevation),max(.26,y+sin(elevation)*r),focus.z+cos(orbit)*r*cos(elevation))
  camera.lookAt(focus.x,y,focus.z);camera.updateMatrixWorld()
 }
 function render(dt=0){
  clock+=dt
  if(demo()){
   crowd.sample(clock,light,false);shown=crowd.people.filter(p=>p.active)
  }else if(compared()){
   shown=scene.compare(active(),compareAction,angle).map(p=>p.motion?.advance(dt)??p)
   if(compareAction==='walk')phase+=dt*2*PI*1.09/(id===1?1.18:1.068)
  }else{
   for(const p of people)if(!p.motion&&scene.walk(p,dt)===false){sync();note(p.name+' · Дальше не пройти')}
   shown=people.map(p=>p.motion?.advance(dt)??p)
  }
  setCamera()
  figures.begin()
  for(const [j,p] of shown.entries()){
   if(!demo()){
    if(p.sitBlend==null){
     const target=p.action==='walk'?1:0
     p.step=compared()||p.seated?target:p.step+clamp(target-p.step,-dt*6,dt*7)
     if(compared())p.phase=phase
    }
    p.turn=p.seated?.59+.33*sin(clock*.84+p.i):1
    p.wave=p.sitBlend==null&&p.action==='wave'?1:0
   }
   p.d=distance(p,camera.position)
   if(p.d<.32)continue
   for(const arm of p.model.arms)arm.hand.quaternion.identity()
   poseResident(p,clock,demo()?crowd.ball:{active:false})
   figures.actor(p,compared()?j:style,j)
   if(compared()){
    const s=project(p,(p.seated?1.436:1.806)*p.scale)
    labels[j].style.left=s.x+'px'
    labels[j].style.top=(s.y-4)+'px'
   }
  }
  if(demo()&&crowd.ball.active)figures.volley(crowd.ball)
  figures.finish()
  env.draw(clock)
 }
 function tick(t){
  const elapsed=t-last,stopped=paused||help.open||files.open||menu.dialog.open||document.hidden
  if(dirty||(!stopped&&elapsed>=15.5)){
   render(stopped?0:clamp(elapsed*.001,0,.06))
   dirty=false;last=t
  }else if(stopped)last=t
  requestAnimationFrame(tick)
 }
 window.addEventListener('resize',()=>{env.fit();render()})
 function snapshot(){
  return {mode,style,id,all,clock,light,paused,portrait,orbit,stats:env.stats,people:shown.map(p=>({
   name:p.name,lookId:p.lookId,x:p.x,y:p.y,z:p.z,yaw:p.yaw,frame:p.frame,action:p.action,seated:p.seated,sit:p.sitBlend,
   head:project(p,(p.seated?1.2:1.584)*p.scale),feet:project(p,0),body:project(p,p.seated?.9:1.04)
  }))}
 }
 window.atelier={snapshot}
 if(isTest)Object.assign(window.atelier,{scene,camera,render,choose,pose,compare,changeStyle,programme,reset,project,
  set(opts){
   if(opts.t!=null)clock=opts.t
   if(opts.orbit!=null)orbit=opts.orbit
   if(opts.angle!=null)angle=opts.angle
   if(opts.zoom!=null)zoom=opts.zoom
   if(opts.elevation!=null)elevation=opts.elevation
   if(opts.phase!=null)phase=opts.phase
   if(opts.light!=null){light=opts.light;env.setLight(light)}
   render();return snapshot()
  }})
 sync();render()
 document.body.classList.add('ready')
 if(!isTest)requestAnimationFrame(tick)
}
