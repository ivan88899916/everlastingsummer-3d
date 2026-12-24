import {portraitLayer} from './portrait.js'
import * as T from 'three'
import {names,sizes,looks,phase,progress,heights,seatMask} from './poses.js'
const {sin,cos,atan2,PI,hypot,min,max,abs,round,floor}=Math
const clamp=x=>max(0,min(1,x))
export const roles=['walk','left','walk','left','walk','talk','talk','talk','talk','talk','walk','right','right']
const positions={5:[-3.55,9.35,.89],7:[-2.1,9.25,-.89],8:[-2.9,8.4,.12],6:[2.55,8.4,-.7],9:[1.35,9.2,1.76]}
const hello=['Чего стоишь? Догоняй!','Здесь хорошо рисовать.','Привет! Пойдём к памятнику?','Хочешь послушать новую песню?','Спорим, не догонишь?','Книгу в библиотеку вернул?','Мяу?','Заглядывай в клуб!','Паяльник не видал?','Кажется, мы уже встречались.','Привет! Ты здесь давно?','Далеко не уходи, скоро линейка!','Как самочувствие?']
export function plazaCast(sheets){
 const review=new URLSearchParams(location.hash.slice(1)).has('turns')
 let camera,textures,people,loader,selected=0
 const detail=new Map()
 function closeup(url){
  let entry=detail.get(url)
  if(!entry){
   entry={map:null}
   detail.set(url,entry)
   loader.loadAsync(url).then(map=>{
    if(detail.get(url)!==entry){map.dispose();return}
    map.generateMipmaps=false;map.minFilter=T.LinearFilter
    entry.map=map
   }).catch(()=>{entry.retry=performance.now()+15000})
  }
  entry.used=performance.now()
  return entry.map
 }
 function release(all=false){
  const now=performance.now()
  for(const [url,e] of detail){
   if(all||now-e.used>1600||now>=e.retry){
    e.map?.dispose()
    detail.delete(url)
   }
  }
 }
 async function init(env){
  camera=env.camera;loader=env.loader
  textures=await Promise.all(sheets.map(async({src,cols,front,turn})=>{
   turn.preview=await loader.loadAsync(turn.src)
   if(front){
    front.preview=await loader.loadAsync(front.src)
    front.preview.generateMipmaps=false;front.preview.minFilter=T.LinearFilter
   }
   const map=await env.loader.loadAsync(src)
   map.repeat.set(1/cols,1/5);map.generateMipmaps=false;map.minFilter=T.LinearFilter
   return map
  }))
 }
 function plaza({group,speak,benches,origin,S,isNight}){
  const X=origin.m*S,Z=origin.n*S
  const world=(u,v)=>[X+origin.c*u+origin.s*v,Z-origin.s*u+origin.c*v]
  function closest(u,v){
   const [x,z]=world(u,v),distance=b=>hypot(b.x-x,b.z-z)
   return benches.reduce((a,b)=>distance(a)<distance(b)?a:b)
  }
  const seats={left:closest(-10,6.38),right:closest(9.39,5.63)}
  const mesh=new T.PlaneGeometry(1,1,1,24)
  const disk=new T.CircleGeometry(1,24)
  const shadow=new T.MeshBasicMaterial({color:0x23182c,opacity:.23,transparent:true,depthWrite:false})
  people=names.map((name,i)=>{
   const body=new T.Mesh(mesh.clone(),new T.MeshBasicMaterial({map:textures[i],alphaTest:.49,side:T.DoubleSide}))
   const shade=new T.Mesh(disk,shadow)
   if(i===3)body.userData.mask=seatMask(body)
   if(sheets[i].portrait)body.userData.face=portraitLayer(body,i)
   for(const o of [body,shade]){o.layers.set(1);o.frustumCulled=false;group.add(o)}
   const role=roles[i],area=role==='talk'?'у памятника':role==='walk'?'на дорожке':role==='left'?'левая лавочка':'правая лавочка'
   return {i,name,body,shade,area,role,lookId:looks[i],scale:sizes[i],shift:0,visible:false,until:0,next:0}
  })
  function place(p,u,v,a){
   ;[p.x,p.z]=world(u,v);p.y=.065;p.yaw=origin.a+a
  }
  function sample(p,t,dt){
   const {i,role}=p
   p.sit=0;p.frame=0;p.seated=false
   if(review&&role!=='talk'){
    const spot=[0,2,4,10,1,3,11,12].indexOf(i)
    place(p,-5.4+(spot%4)*3.6,spot<4?13.4:6.1,0)
    p.action='stand'
   }else if(role==='walk'){
    // Two pairs share a loop. Phase is derived from world time, including
    // for players who join the same room after the loop has started.
    const outer=i===0||i===2
    const offset=outer?3:7
    const elapsed=t+offset,cycle=elapsed%20
    const moving=floor(elapsed/20)*16+min(cycle,16)-offset
    const a=moving*.206+(i===0||i===4?0:PI)+(outer?-.29:.31),u=outer?6.9:5.85,v=outer?3.75:2.75
    const yaw=atan2(u*cos(a),-v*sin(a))
    place(p,-.48+u*sin(a),9.23+v*cos(a),yaw)
    p.action=cycle>=16?'pause':'walk'
    p.frame=floor(((u+v)*.5*a+(u-v)*.25*sin(2*a))*6/(1.1*p.scale)+i)%6
    if(p.frame<0)p.frame+=6
    const nx=cos(p.yaw),nz=-sin(p.yaw)
    const dx=camera.position.x-p.x,dz=camera.position.z-p.z
    const side=outer?-1:1
    const goal=side*.84*clamp((2.1-abs(dx*nz-dz*nx))/1.24)*clamp(1.26-abs(dx*nx+dz*nz))
    p.shift+=(goal-p.shift)*(1-Math.exp(-dt*7))
    p.x+=nx*p.shift;p.z+=nz*p.shift
   }else if(role==='talk'){
    const [x,z,yaw]=positions[i]
    place(p,x,z,yaw+.29*sin(.52*t+i))
    p.action='talk'
   }else{
    const b=seats[role],side=i===1||i===11?-1:1
    // Offset the four seats so at most one person is getting up at a time.
    const cycle=(t+2+(side===1?10:0)+(role==='right'?5:0))%20
    const j=phase(cycle<4?cycle:cycle<17?3:cycle-13)
    p.frame=j;p.sit=progress[j];p.seated=j>=3
    const forward=-.021+.44*(1-p.sit)
    p.x=b.x+side*.47*b.c+forward*b.s
    p.z=b.z-side*.47*b.s+forward*b.c
    p.y=b.base+(role==='left'?.165:.145);p.yaw=atan2(b.s,b.c)
    p.action=j===0?'stand':j===5?'sit':cycle<4?'lower':'rise'
   }
  }
  const proj=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),1.1)
  let last=0,speaker,cooldown=0
  function paint(p,night,time){
   const {i,body,shade,frame}=p
   const view=atan2(camera.position.x-p.x,camera.position.z-p.z)
   const rel=atan2(sin(p.yaw-view),cos(p.yaw-view))
   const sheet=sheets[i],standing=p.action==='stand'||p.action==='talk'||p.action==='pause'
   const sector=abs(rel)*4/PI
   // Hysteresis stops the image alternating when the camera is on a boundary.
   const d=standing&&abs(sector-p.direction)<.56?p.direction:round(sector)
   p.direction=d
   const sign=d===0||d===4?1:rel<0?-1:1
   const front=standing&&d===0?sheet.front:null
   const turn=standing&&!front?sheet.turn:null
   p.front=!!front
   p.close=p.d<(p.close?6:5)
   const hi=p.close?closeup(front?.hd??turn?.hd??sheet.hd[d]):null
   const map=hi||front?.preview||turn?.preview||textures[i]
   p.hd=!!hi
   body.material.map=map
   const greet=p.until>time
   if(turn){
    map.repeat.set(1/3,.5)
    map.offset.set(d%3/3,(1-floor(d/3))/2)
   }else if(front){
    if(hi){map.repeat.set(.5,1);map.offset.set(greet?.5:0,0)}
   }else if(!hi)map.offset.set(frame/sheet.cols,(4-d)/5)
   else if(sheet.cols>1){
    map.repeat.set(1/3,1/2)
    map.offset.set((frame%3)/3,(1-floor(frame/3))/2)
   }
   const walk=p.action==='walk'
   const [foot,span,base]=front?[front.foot,front.span]:turn?turn.cells[d]:sheet.cells[d*6+frame]
   const face=!standing&&p.close&&d===0&&sheet.portrait?closeup(sheet.portrait.src):null
   body.userData.face?.(face,sheet.portrait,frame,span,greet)
   p.original=!!(front||face||turn)
   const height=standing?1.69:walk?1.69+[0,.018,.009][frame%3]:heights[frame]
   const h=(height*p.scale+.4*(1-p.scale)*p.sit)/span
   const w=h*(front?.aspect??(turn?512/896:i?224/384:450/800)),bottom=base??front?.bottom??(i?380/384:777/800)
   const dist=.44*p.sit
   body.userData.mask?.set(p.seated?.355:-1,dist*sin(rel),frame===3?.208:.155,0)
   const pos=body.geometry.attributes.position
   for(let n=0;n<pos.count;n++){
    const raw=(bottom-floor(n/2)/24)*h
    const y=raw-.065*p.sit*clamp(raw/.39)
    pos.setXYZ(n,(front||face?1:sign)*(n%2-foot)*w+dist*sin(rel),y,dist*cos(rel)*clamp((.59-y)/.19))
   }
   pos.needsUpdate=true
   body.material.color.setRGB(...(night?[.48,.56,.78]:[1,1,1]))
   body.position.set(p.x,p.y,p.z);body.rotation.y=view
   shade.position.set(p.x+dist*sin(p.yaw),p.y+.009,p.z+dist*cos(p.yaw))
   shade.rotation.set(-PI/2,0,view);shade.scale.set(walk?.34:.22,.13,1)
  }
  function draw(time){
   const online=window.summer?.online?.id||window.summer?.duo?.slot
   const t=time+(online?performance.timeOrigin*.001:0)
   const dt=max(0,min(.1,time-last));last=time
   group.visible=true;camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   speaker=null
   let near
   for(const p of people){
    sample(p,t,dt)
    const dx=camera.position.x-p.x,dz=camera.position.z-p.z
    p.d=hypot(dx,dz)
    sphere.center.set(p.x,p.y+.84,p.z)
    p.visible=p.body.visible=p.shade.visible=p.d>.43&&p.d<43&&frustum.intersectsSphere(sphere)
    if(!p.visible){clearDetail(p);continue}
    paint(p,isNight(),time)
    if(p.d<3.35&&dx*sin(p.yaw)+dz*cos(p.yaw)>-.25&&(!near||p.d<near.d))near=p
    if(p.until>time&&p.d<5)speaker=p
   }
   if(near&&time>=cooldown&&near.next<=time){
    near.greeting=near.name+' · '+hello[near.i];near.until=time+2.5;near.next=time+26
    speaker=near;cooldown=time+6
   }
   release();speak(speaker)
  }
  function clearDetail(p){
   p.body.material.map=textures[p.i];p.body.userData.face?.(null)
   p.visible=p.hd=p.original=p.front=false
  }
  function hide(){
   group.visible=false;speaker=null;release(true)
   people.forEach(clearDetail)
  }
  function snapshot(){return {residents:people.map(({name,lookId,frame,sit,x,y,z,yaw,visible,hd,front,original,direction,action})=>({name,lookId,frame,sit,x,y,z,yaw,visible,hd,front,original,direction,action})),line:speaker?.greeting||'',ball:null}}
  return {draw,hide,snapshot}
 }
 function controls({hud,locate,showHelp,resetInput}){
  const panel=document.createElement('div')
  panel.id='plaza-names';panel.hidden=true
  panel.style.cssText='position:fixed;bottom:86px;left:50%;transform:translateX(-50%);background:#103338ed;border-radius:24px;padding:7px;white-space:nowrap;color:white;pointer-events:auto;font:15px system-ui'
  panel.innerHTML='<button aria-label="Назад">‹</button><button></button><button aria-label="Вперёд">›</button><button aria-label="Закрыть">×</button>'
  hud.append(panel)
  const [prev,who,next,close]=panel.children
  for(const el of panel.children)el.style.cssText='position:static;color:inherit;background:transparent;border:none;padding:7px 12px;cursor:pointer;font:inherit'
  function cycle(n){
   if(!people){window.summer.travel(2);return}
   selected=(selected+n+names.length)%names.length
   const p=people[selected]
   panel.hidden=false;who.textContent=p.name
   showHelp(false);resetInput();locate(p)
  }
  prev.onclick=()=>cycle(-1);next.onclick=()=>cycle(1);who.onclick=()=>cycle(0);close.onclick=()=>panel.hidden=true
  return {cycle,open:()=>panel.hidden?cycle(0):panel.hidden=true,preview:()=>cycle(0)}
 }
 return {init,plaza,controls}
}

