import * as T from 'three'
const {sin,cos,atan2,PI,round,abs,min,max}=Math
const unit=t=>max(0,min(t,1))
// Ankle centre, floor line and height in the source cells. The seated
// silhouettes have different amounts of headroom in each drawing.
const ankles=[[181,174,158,181,168,157],[146,135,122,159,172,213],[151,133,116,161,202,248],[171,148,122,149,190,216],[176,170,166,174,173,162]]
const floor=[[747,739],[752,744],[743,725],[729,712],[742,739]]
const heights=[1.69,1.65,1.55,1.42,1.315,1.345]
const top=[[8,19,56,60,77,64],[17,36,74,108,133,120],[33,56,93,124,149,144],[10,21,64,116,136,128],[15,47,94,127,146,137]]
const progress=[0,.08,.32,.7,.96,1]
function phase(t){
 // Hold the transfer of weight longer on the way up.
 if(t<.75)return 0
 if(t<1.9)return [1,2,3,4,5][[.96,1.19,1.4,1.65,1.9].findIndex(x=>x>t)]
 if(t<4)return 5
 if(t<5.1)return [4,3,2,1,0][[4.27,4.51,4.69,4.91,5.1].findIndex(x=>x>t)]
 return 0
}
const names=['Алиса','Лена','Славя','Мику','Ульяна','Женя','Юля','Электроник','Шурик','Пионер','Семён','Ольга Дмитриевна','Виола']
const sizes=[1,.975,1.01,.965,.85,.94,.925,1,1.035,1.045,1.04,1.043,1.063]
const looks=[6,7,9,10,8,11,14,15,16,17,18,12,13]
export {names,sizes,looks,progress,phase,heights}
export function seatMask(body){
  // Below the seat only the calves should project through the gap.
  // The locks and tail on the outside of the seated cel end behind the planks.
  const occlusion=new T.Vector4()
  body.material.onBeforeCompile=shader=>{
   shader.uniforms.uSeat={value:occlusion}
   shader.vertexShader='varying vec2 vCard;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvCard=position.xy;')
   shader.fragmentShader='uniform vec4 uSeat; varying vec2 vCard;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',
    '#include <alphatest_fragment>\nif(vCard.y<uSeat.x && abs(vCard.x-uSeat.y)>uSeat.z) discard;')
  }
  return occlusion
}
export function aliceCast(urls,cast=[]){
 let person=cast.length?11:0
 const textures=[]
 let maps,camera,elapsed=0,last=null,manual=null,pose=0,angle=-1,panel,update
 async function init(env){
  camera=env.camera
  textures.push(await Promise.all(urls.map(url=>env.loader.loadAsync(url))))
  for(const pair of cast)textures.push(await Promise.all(pair.map(sheet=>env.loader.loadAsync(sheet.src))))
  maps=textures[person]
  for(const map of textures.flat()){
   map.repeat.set(1/6,1/5);map.generateMipmaps=false;map.minFilter=T.LinearFilter
  }
 }
 function company(parent,people){
  const body=new T.Mesh(new T.PlaneGeometry(1,1,1,24),new T.MeshBasicMaterial({map:maps[0],alphaTest:.48,side:T.DoubleSide}))
  const occlusion=seatMask(body)
  const shade=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x23182c,opacity:.23,transparent:true,depthWrite:false}))
  for(const o of [body,shade]){o.layers.set(1);o.frustumCulled=false;parent.add(o)}
  const p=people[2],q=people[3]
  let walking,frame,yaw,baseX,baseZ,ground
  function sample(t,ball){
   if(last!==null&&t>=last&&t-last<20)elapsed=(elapsed+t-last)%9
   last=t
   if(stopAt===10.9&&elapsed<5.7)stopAt=1.9
   if(stopAt!==null&&elapsed>=stopAt){manual=stopAt===1.9?5:0;stopAt=null}
   for(const a of people){a.active=a===p;a.seated=false;a.speech='';a.next=Infinity}
   ball.active=false
   const c=(q.x-p.x)/.87,s=(p.z-q.z)/.87
   yaw=atan2(s,c)
   // Anchor the hips just behind the middle plank, feet on the curb.
   baseX=(q.x+p.x)/2-.17*s;baseZ=(q.z+p.z)/2-.17*c
   ground=.145
   const u=manual===null?elapsed:0
   pose=manual===null?phase(u):manual
   const f=progress[pose]
   walking=u>=5.7&&u<8.7
   const travel=walking?min(u-5.7,8.7-u)*.91:0
   const turn=walking?unit((u-5.7)/.19)-2*unit((u-7.1)/.2)+unit((u-8.51)/.19):0
   frame=walking?Math.floor((u-5.7)*6)%6:pose
   const forward=.44*(1-f)
   Object.assign(p,{x:baseX+travel*c+forward*s,z:baseZ-travel*s+forward*c,y:ground,yaw:yaw+turn*PI/2,
    action:walking?'walk':pose===5?'sit':pose===0?'stand':u<4?'lower':'rise',frame,name:names[person],lookId:looks[person],scale:sizes[person],sitBlend:f,rise:false})
   update?.()
  }
  function actor(a){
   if(a!==p)return
   const view=atan2(camera.position.x-p.x,camera.position.z-p.z)
   const rel=atan2(sin(p.yaw-view),cos(p.yaw-view))
   const d=round(abs(rel)*4/PI),sign=rel<0?-1:1
   const map=maps[walking?1:0]
   map.offset.set(frame/6,(4-d)/5)
   body.material.map=map
   const cell=person?cast[person-1][walking?1:0].frames[d*6+frame]:null
   const w=cell?224:walking?450:341,h=cell?384:walking?800:768
   const bottom=cell?380:walking?777:floor[d][pose>2?1:0]
   const height=walking?1.69+[0,.018,.009][frame%3]:heights[pose]
   const scale=cell?(height*sizes[person]+.4*(1-sizes[person])*progress[pose])/cell[1]:
    walking?1.69/747:heights[pose]/(bottom-top[d][pose])
   const foot=cell?cell[0]:walking?225:ankles[d][pose]
   const dist=.44*progress[pose]
   const drape=!walking&&pose>=3&&(person===3||person===6)
   occlusion.set(drape?.355:-1,dist*sin(rel),pose===3?.208:.155,0)
   // The lower part of the card extends towards the knees. This lets the
   // real seat and backrest occlude the sprite at the correct depth.
   const pos=body.geometry.attributes.position
   for(let n=0;n<pos.count;n++){
    const raw=(bottom-h*Math.floor(n/2)/24)*scale
    const y=raw-.065*progress[pose]*unit(raw/.39)
    const depth=dist*cos(rel)*unit((.59-y)/.19)
    pos.setXYZ(n,sign*((n%2*w-foot)*scale)+dist*sin(rel),y,depth)
   }
   pos.needsUpdate=true
   body.position.set(p.x,ground,p.z);body.rotation.y=view
   shade.position.set(p.x+dist*sin(p.yaw),ground+.009,p.z+dist*cos(p.yaw))
   shade.rotation.set(-PI/2,0,view);shade.scale.set(walking?.36:.22,.13,1)
   body.visible=shade.visible=true
  }
  return {sample,actor,begin(){body.visible=shade.visible=false},finish(){},volley(){}}
 }
 function controls({hud,visit,showHelp,resetInput}){
  panel=document.createElement('div')
  panel.id='alice-seat'
  panel.innerHTML='<button aria-label="Предыдущий ракурс">‹</button><button>Алиса</button><button aria-label="Следующий ракурс">›</button><button>Сесть</button><button>Авто</button>'
  const css=document.createElement('style')
  css.textContent='#alice-seat{display:flex;position:fixed;bottom:max(20px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#11343aee;border:1px solid #fff5;border-radius:26px;padding:5px;gap:3px;pointer-events:auto}#alice-seat button{position:static;background:transparent;color:white;border:none;border-radius:21px;font:600 14px system-ui;min-height:38px;padding:5px 13px;cursor:pointer;white-space:nowrap}#alice-seat button:hover{background:#fff2}#alice-seat button.active{background:#ffdc91;color:#12383b}.locked #alice-seat{visibility:hidden}@media(max-width:700px){#alice-seat{bottom:120px}#alice-seat button{padding:5px 8px;font-size:12px}}'
  css.textContent+='@media(max-width:1350px){.key-hint{display:none!important}}'
  document.head.append(css);hud.append(panel)
  const [prev,who,next,toggle,auto]=panel.children
  if(cast.length){
   const choice=document.createElement('select')
   choice.setAttribute('aria-label','Персонаж')
   names.forEach((name,i)=>choice.add(new Option(name,i)))
   choice.selectedIndex=person
   const swap=()=>{
    if(person===choice.selectedIndex)return
    for(const texture of maps)texture.dispose()
    person=choice.selectedIndex
    maps=textures[person]
    choice.blur()
   }
   choice.onchange=swap
   choice.onkeydown=e=>e.stopPropagation()
   panel.prepend(choice)
   who.textContent='К лавочке'
   const another=document.createElement('button')
   another.textContent='Дальше'
   another.title='Следующий персонаж'
   another.onclick=()=>{choice.selectedIndex=(person+1)%names.length;swap()}
   choice.after(another)
   css.textContent+='#alice-seat select{pointer-events:auto;cursor:pointer;appearance:auto;border:0;border-radius:20px;background:#fff4d6;color:#11343a;font:600 14px system-ui;padding:0 10px;min-height:38px}#alice-seat{bottom:max(60px,env(safe-area-inset-bottom))}@media(max-width:640px){#alice-seat{width:300px;flex-wrap:wrap;justify-content:center;bottom:110px}#alice-seat select{width:60%}}'
  }
  function cycle(delta){
   angle=((angle+delta+4+8)%8)-4
   resetInput();showHelp(false);visit(2,angle*PI/4)
  }
  update=()=>{
   const label=pose>=3?'Встать':'Сесть'
   if(toggle.textContent!==label)toggle.textContent=label
   auto.classList.toggle('active',manual===null&&stopAt===null)
  }
  toggle.onclick=()=>{
   if(manual===null&&elapsed>=5.7&&elapsed<8.7){
    // Walk back before sitting, without jumping to the bench.
    stopAt=10.9;return
   }
   elapsed=pose>=3?4:.75;manual=null;last=null;stopAt=elapsed===4?5.1:1.9
  }
  auto.onclick=()=>{stopAt=null;manual=null;elapsed=0;last=null;update()}
  prev.onclick=()=>cycle(-1);next.onclick=()=>cycle(1);who.onclick=()=>cycle(0)
  return {preview:()=>cycle(0),open:()=>cycle(0),cycle}
 }
 let stopAt=null
 return {init,controls,company,autoPreview:true}
}
