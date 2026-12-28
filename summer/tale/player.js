// Both Winter Tale editions use the same player and story format.
function playWinterTale(){
 const $=id=>document.getElementById(id)
 const {frames,images,media,count,turns}=JSON.parse($('story').textContent)
 $('story').remove()
 const art=$('art'),hud=document.querySelector('.hud'),menu=$('options')
 // Keep the long panorama and title outside CSS's custom property size limit.
 const urls=new Map()
 function picture(name){
  if(!urls.has(name)){
   let url=media[images[name]]
   if(url.startsWith('data:')){
    const [header,data]=url.split(',')
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0))
    url=URL.createObjectURL(new Blob([bytes],{type:header.slice(5,-7)}))
   }
   urls.set(name,url)
  }
  return 'url("'+urls.get(name)+'")'
 }
 const speakers={me:['Семён','#ffe1a7'],mz:['Женя','#ffb0c1'],us:['Ульяна','#ff987f'],sl:['Славя','#ffda8e'],dv:['Алиса','#ffa575'],un:['Лена','#cdb0ff'],mt:['Ольга Дмитриевна','#96e5bf']}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let index=-1,mode='title',auto=false,timer=0,tour=null,stored={},song='',gain=1,fade=null
 const storageKey='sovyonok.wintertale.ru.v1'
 try{stored=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
 const write=()=>{
  try{localStorage.setItem(storageKey,JSON.stringify(stored));return true}catch{return false}
 }
 const hasSave=()=>Number.isInteger(stored.index)&&!!frames[stored.index]?.text
 $('volume').value=stored.volume??65
 $('artwork').checked=!!stored.artwork
 $('direct').checked=!!stored.direct
 $('quality').selectedIndex=stored.quality??quality
 if(quality!==$('quality').selectedIndex){quality=$('quality').selectedIndex;fit()}
 snowSeason=true
 party=epilogue=torch=false
 const music=new Audio(),effect=new Audio(),boot=new Audio()
 music.loop=true
 function levels(){
  const v=Number($('volume').value)/100
  music.volume=v*.65*gain
  effect.volume=v
  boot.volume=v*.29
 }
 function sound(player,path){
  player.src=media[path]||SOUNDS[path]
  player.play().catch(e=>{if(e.name!=='AbortError')console.warn('Аудио',path,e.message)})
 }
 function score(f){
  if(song===f.music)return
  song=f.music
  const from=song?0:gain,to=song?f.volume:0,seconds=song?f.fadeIn:f.fadeOut
  gain=seconds?from:to
  levels()
  if(song)sound(music,song)
  else if(!seconds)music.pause()
  fade=seconds?{start:performance.now(),seconds,from,to}:null
 }
 levels()
 function artwork(key){
  if(art.dataset.key===key)return
  art.dataset.key=key
  art.className=key?'black':''
  art.style.backgroundImage=key&&key!=='black'?picture(key):'none'
  art.style.backgroundSize=key==='long'?'cover':'contain'
  art.style.backgroundPosition='center'
 }
 function actor(key){
  const file=images[key]
  if(($('cast').dataset.file||'')===(file||''))return
  $('cast').dataset.file=file||''
  const img=$('cast').firstChild
  if(img){
   if(reduced)img.remove()
   else img.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=()=>img.remove()
  }
  if(!file)return
  const next=new Image()
  next.src=media[file];next.alt=speakers[key.split(' ')[0]][0]
  $('cast').prepend(next)
  if(!reduced)next.animate([{opacity:0},{opacity:1}],220)
 }
 function curtain(){
  if(!reduced)$('curtain').animate([{opacity:.95},{opacity:0}],470)
 }
 const lunch=seatedLunch(images,media)
 const cast=winterActors(turns,images,media)
 Object.defineProperty(window.summer,'taleCast',{get:cast.snapshot})
 Object.defineProperty(window.summer,'taleTravel',{get:()=>cast.travel})
 Object.defineProperty(window.summer,'taleLunch',{get:lunch.snapshot})
 const seated=f=>f?.bg.startsWith('sl_')
 const atTable=f=>seated(f)||f?.actor==='sl normal'
 const isWorld=f=>f?.place&&(/^(library_|dining_hall|square_)/.test(f.bg)||seated(f)||f.bg==='final')
 let baseYaw=0,basePitch=0,feet=0
 const cam=camera.position,rot=camera.rotation
 function stage(f){
  period=f.night?2:0
  if(!f.place)return
  go(f.place)
  feet=cam.y-walkEyeHeight
  // The reading room and the dining hall open from the seated narrator's viewpoint.
  if(f.place==='Читальный зал'){
   const id=nearestCircuit()
   if(id&&f.bg!=='black'){
    lightingRow.image.data[id]=f.bg==='library_full_light'?255:f.bg==='library_medium_light'?88:0
    lightingRow.needsUpdate=true
   }
   cam.y-=.3
   rot.x=.015
  }else if(f.place==='Обеденный зал'){
   lunch.sit(f.actor==='sl normal'||f.count===118&&reduced)
  }
 }
 function locationName(f){
  return f.bg==='black'?'Зимняя сказка':f.bg.startsWith('final')?'Новый год':
   ({'Читальный зал':'Библиотека','Обеденный зал':'Столовая','Площадь':'Площадь'})[f.place]+' · '+(f.night?'Ночь':'День')
 }
 let currentShot='',manualShot=false
 function present(f,reset,animate=false){
  const live=isWorld(f)&&!$('artwork').checked
  if(!live)releaseMouse()
  const shot=live?winterShot(f):null
  const shotKey=JSON.stringify(shot?.slice(0,2))
  reset||=shotKey!==currentShot
  currentShot=shotKey
  if(reset)stage(f)
  cast.arrange(f,shot,reset,animate&&!reduced)
  manualShot=false
  if(reset){baseYaw=rot.y;basePitch=rot.x}
  artwork(live?'':f.bg)
  const tableSprite=atTable(f)&&live
  lunch.expression(tableSprite?f.actor||f.bg:null,f,animate&&!reduced)
  actor(live?'':f.actor)
  $('place').textContent=locationName(f)
  $('roam').hidden=!isWorld(f)||$('artwork').checked||!!f.hold
  $('dialog').hidden=!!f.hold
  if(!f.text)return
  const [name,color]=speakers[f.speaker]||['','']
  $('speaker').textContent=name
  $('speaker').style.color=color
  $('words').textContent=f.text
  $('words').scrollTop=0
  $('progress').textContent=f.count+' / '+count
  $('back').disabled=!index
  $('forward').textContent=f.count===count?'Завершить  ❯':'Далее  ❯'
 }
 function schedule(){
  clearTimeout(timer)
  if(menu.open||mode!=='read')return
  const f=frames[index]
  if(f.hold||auto)timer=setTimeout(next,f.hold?f.hold*1000:max(1500+f.text.length*60,(cast.travel?.end||0)*1000+350))
 }
 function setAuto(value){
  auto=value
  $('auto').setAttribute('aria-pressed',String(auto))
  schedule()
 }
 function cancel(){
  clearTimeout(timer)
  tour?.cancel()
  tour=null
  guide.cancel()
  $('pad').hidden=false
  $('walk').hidden=$('intro').hidden=$('end').hidden=$('dialog').hidden=true
  resetInput()
 }
 function title(){
  releaseMouse()
  cancel()
  mode='title';index=-1
  auto=false
  score({music:''});effect.pause()
  actor('');artwork('')
  hud.hidden=true
  $('title').hidden=false
  $('start').disabled=false
  $('start').textContent=hasSave()?'С начала':'Начать игру'
  $('start').classList.toggle('primary',!hasSave())
  $('resume').hidden=!hasSave()
  $('contents').hidden=false
 }
 function intro(){
  cancel()
  mode='intro'
  $('title').hidden=true
  $('intro').hidden=false
  artwork('long')
  sound(effect,'music/cold_wind01.ogg')
  score({music:'music/tried_to_bring_it_back_(gameplay_theme_1).ogg',volume:.8,fadeIn:2})
  tour=art.animate([{backgroundPosition:'50% 100%',offset:0},{backgroundPosition:'50% 0%',offset:.75},{backgroundPosition:'50% 13.88%',offset:.9},{backgroundPosition:'50% 13.88%'}],{duration:20000,fill:'forwards'})
  timer=setTimeout(()=>{
   tour.cancel()
   artwork('pre_menu')
   score({music:'',fadeOut:5})
   timer=setTimeout(()=>{
    artwork('menu2')
    timer=setTimeout(()=>show(0),5000)
   },1000)
  },20000)
 }
 function show(n){
  const old=frames[index],f=frames[n],was=mode
  cancel()
  $('title').hidden=true
  hud.hidden=false
  if(!f){
   releaseMouse()
   mode='end'
   hud.hidden=true
   $('end').hidden=false
   return
  }
  if(was!=='read'||n!==index+1)effect.pause()
  const reset=was!=='read'||f.bg!==old?.bg||f.transition||n!==index+1||(!old.actor&&f.actor)||!!winterMoves[old?.count]
  mode='read';index=n
  present(f,reset,was!=='walk'||!!goal)
  if((f.transition||was!=='read')&&!(seated(f)&&seated(old)&&was==='read'))curtain()
  if(f.punch&&!reduced)canvas.animate([{transform:'translateY(-1%)'},{transform:'translateY(1%)'},{transform:'none'}],200)
  score(f)
  if(f.effect)sound(effect,f.effect)
  if(f.text){stored.index=n;write()}
  schedule()
 }
 function next(){
  if(menu.open)return
  if(mode==='intro'){show(0);return}
  if(mode==='walk'){arrive();return}
  if(mode==='end'){title();return}
  if(mode!=='read')return
  const f=frames[index],dest=frames[index+1]
  if(f.place&&dest?.place&&dest.place!==f.place&&!$('direct').checked&&!$('artwork').checked&&!auto){
   walk(dest)
  }else show(index+1)
 }
 function back(){
  if(mode!=='read'||index<1)return
  setAuto(false)
  let n=index-1
  while(n>0&&frames[n].hold)n--
  show(n)
 }
 function settings(){
  releaseMouse()
  clearTimeout(timer)
  resetInput()
  $('saved').textContent=!write()?'Браузер не разрешает сохранять прогресс.':hasSave()?
    'Сохранено · '+locationName(frames[stored.index])+' · '+frames[stored.index].count+' / '+count:'Прогресс сохраняется в этом браузере.'
  $('home').hidden=mode==='title'
  menu.showModal()
 }
 function jump(n){
  if(menu.open)menu.close()
  setAuto(false)
  show(n)
 }
 const chapters=['Пролог','Библиотека','На площади','Обед','Ульяна','Снова Женя','После заката','На празднике','У ёлки','Полночь']
 const beginnings=frames.filter(f=>f.text&&[1,7,43,82,123,163,231,281,318,371].includes(f.count))
 beginnings.forEach((f,i)=>{
  const button=document.createElement('button')
  button.textContent=String(i+1).padStart(2,'0')+'   '+chapters[i]
  button.onclick=()=>jump(frames.indexOf(f))
  $('chapters').append(button)
 })
 $('close').onclick=()=>menu.close()
 menu.onclose=schedule
 $('pause').onclick=$('contents').onclick=settings
 $('home').onclick=()=>{menu.close();title()}
 $('start').onclick=intro
 $('resume').onclick=()=>jump(stored.index)
 $('skip').onclick=$('forward').onclick=$('page').onclick=next
 $('auto').onclick=()=>setAuto(!auto)
 $('back').onclick=back
 $('finish').onclick=title
 $('volume').oninput=()=>{stored.volume=Number($('volume').value);levels();write()}
 $('quality').onchange=()=>{stored.quality=quality=$('quality').selectedIndex;fit();write()}
 $('artwork').onchange=()=>{
  stored.artwork=$('artwork').checked;write()
  if(mode==='walk')arrive()
  else if(mode==='read')present(frames[index],true)
 }
 $('direct').onchange=()=>{stored.direct=$('direct').checked;write()}
 $('roam').onclick=()=>walk(null)
 $('arrive').onclick=arrive

 // The existing camp's guide follows the collision grid through the real doors.
 const guide=walkingGuide({getFeet:()=>feet,closeMap(){},toast:msg=>{$('hint').textContent=msg}})
 const down=new Set()
 let goal=null,drag=null,stick=null,side=0,forward=0,stride=0
 function resetInput(){
  down.clear();drag=stick=null
  side=forward=0
  $('pad').firstChild.style.transform=''
 }
 function walk(destination){
  setAuto(false)
  cancel()
  mode='walk';goal=destination
  actor('');artwork('')
  $('roam').hidden=true
  $('walk').hidden=false
  $('arrive').textContent=goal?'Сразу к сцене':'К диалогу'
  $('place').textContent=goal?'Идти · '+goal.place:'Свободная прогулка'
  updateHint()
  // Stand in the aisle before walking, clear of the chair's collision box.
  const current=frames[index]
  if(current.place==='Обеденный зал'){
   if(!goal&&atTable(frames[index])){
    $('place').textContent='За столом'
    $('pad').hidden=true
    return
   }
  }
  feet=height(cam.x,cam.z)
  if(goal||current.place==='Обеденный зал'||blocked(cam.x,cam.z,feet,.265)){
   const subject=cast.snapshot()[0]
   go(current.place)
   feet=cam.y-walkEyeHeight
   if(!goal&&subject){
    const [x,y,z]=subject.position
    camera.lookAt(x,y+1.2,z)
   }
  }
  if(goal)cast.arrange(current,null,false)
  cam.y=feet+walkEyeHeight
  if(goal)guide.select(places.findIndex(p=>p.name===goal.place))
 }
 function arrive(){
  if(mode==='walk')show(index+Number(!!goal))
 }
 function move(dt,now){
  const key=k=>Number(down.has(k))
  rot.y+=dt*1.9*(key('ArrowLeft')-key('ArrowRight'))
  if(!goal&&atTable(frames[index]))return
  const f=forward+key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown'),s=side+key('KeyD')-key('KeyA')
  const speed=key('ShiftLeft')||key('ShiftRight')||hypot(side,forward)>.96?5.7:3
  if(f||s){
   const d=speed*dt/max(1,hypot(f,s)),x=cam.x,z=cam.z
   const dx=(s*cos(rot.y)-f*sin(rot.y))*d,dz=(-s*sin(rot.y)-f*cos(rot.y))*d
   feet=cast.move(clamp(x+dx,-36,487)-x,clamp(z+dz,-9,292)-z,feet)
   stride+=hypot(cam.x-x,cam.z-z)
   cam.y=mix(cam.y,feet+walkEyeHeight,1-Math.exp(-16*dt))
   if(stride>1.34){
    const room=lightingRoomAt(cam)
    sound(boot,room?.label==='Библиотека'?'step_wood':room?.label==='Столовая'?'step_path':'step_snow')
    stride=0
   }
  }
  if(goal){
   guide.update(now)
   const p=places.find(p=>p.name===goal.place)
   if(hypot(cam.x-p.x,cam.z-p.z)<.96)arrive()
  }
 }
 $('pad').onpointerdown=e=>{
  stick=e.pointerId
  $('pad').setPointerCapture(stick)
  $('pad').onpointermove(e)
 }
 $('pad').onpointermove=e=>{
  if(stick!==e.pointerId)return
  const b=$('pad').getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
  const length=max(hypot(x,y),36)
  side=x/length;forward=-y/length
  $('pad').firstChild.style.transform='translate('+side*34+'px,'+(-forward*34)+'px)'
 }
 $('pad').onlostpointercapture=()=>{stick=null;side=forward=0;$('pad').firstChild.style.transform=''}
 const locked=()=>document.pointerLockElement===canvas
 const canLook=()=>!menu.open&&(mode==='walk'||mode==='read'&&!art.dataset.key)
 function releaseMouse(){
  if(locked())document.exitPointerLock()
 }
 function updateHint(fallback=false){
  const seated=!goal&&atTable(frames[index])
  const tip=locked()?'Esc — вернуть курсор':fallback||!canvas.requestPointerLock?'Потяните для обзора':'Клик по сцене — обзор мышью'
  $('hint').textContent=(seated?'':'WASD · Shift — бег · ')+tip
 }
 document.addEventListener('pointerlockchange',()=>{
  if(locked()&&!canLook()){releaseMouse();return}
  resetInput()
  updateHint()
 })
 document.addEventListener('pointerlockerror',()=>updateHint(true))
 document.addEventListener('mousemove',e=>{
  if(!locked()||!canLook())return
  if(e.movementX||e.movementY)manualShot=true
  rot.y-=e.movementX*.00233
  rot.x=clamp(rot.x-e.movementY*.00233,-1.49,1.49)
 })
 canvas.onpointerdown=e=>{
  if(locked()){
   if(e.button===2)releaseMouse()
   else if(e.button===0&&mode==='read')next()
   return
  }
  if(drag||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:rot.y,pitch:rot.x,moved:false}
 }
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(hypot(x,y)<5&&!drag.moved)return
  drag.moved=true
  if(mode!=='walk'&&art.dataset.key)return
  const range=mode==='walk'?Infinity:.4
  rot.y=clamp(drag.yaw-x*.005,baseYaw-range,baseYaw+range)
  rot.x=clamp(drag.pitch-y*.004,max(-1.39,basePitch-range),min(1.39,basePitch+range))
 }
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const click=!drag.moved
  drag=null
  if(!click)return
  if(e.pointerType==='mouse'&&canLook()&&canvas.requestPointerLock){
   canvas.requestPointerLock()?.catch(()=>updateHint(true))
  }else if(mode==='read')next()
 }
 canvas.onlostpointercapture=()=>{drag=null}
 addEventListener('blur',()=>{releaseMouse();resetInput()})
 addEventListener('resize',()=>{
  fit()
  if(mode==='read'&&frames[index]?.bg==='final')present(frames[index],true)
 })
 addEventListener('keyup',e=>down.delete(e.code))
 addEventListener('keydown',e=>{
  if(menu.open||e.ctrlKey||e.altKey||e.metaKey)return
  if(mode==='title')return
  if(e.code==='Escape'){
   if(locked()){releaseMouse();return}
   if(mode==='intro'||mode==='end')next()
   else if(mode==='walk'&&!goal)arrive()
   else settings()
   return
  }
  if(mode==='walk')down.add(e.code)
  if(['Space','Enter','ArrowRight','ArrowLeft','Backspace'].includes(e.code)){
   e.preventDefault()
   if(e.repeat||mode==='walk'&&e.code.startsWith('Arrow'))return
   if(e.code==='ArrowLeft'||e.code==='Backspace')back()
   else next()
  }
 })
 let previous=0
 function tick(now){
  requestAnimationFrame(tick)
  if(fade){
   const t=clamp((now-fade.start)/(fade.seconds*1000))
   gain=mix(fade.from,fade.to,t);levels()
   if(t===1){fade=null;if(!song)music.pause()}
  }
  if(menu.open||mode!=='walk'&&(mode!=='read'||art.dataset.key))return
  const delta=now-previous
  if(delta<1000/frameLimit()-.5)return
  previous=now
  if(mode==='walk')move(min(.08,delta*.001),now)
  else if(!drag&&!locked()){
   const blend=1-Math.exp(-delta*.005)
   rot.y+=atan2(sin(baseYaw-rot.y),cos(baseYaw-rot.y))*blend
   rot.x=mix(rot.x,basePitch,blend)
  }
  const dt=min(.08,delta*.001)
  const manual=locked()&&manualShot||!!drag
  const tracking=cast.running&&mode==='read'&&!manual
  cast.tick(dt,mode==='walk',reduced,manual)
  if(tracking){baseYaw=rot.y;basePitch=rot.x}
  const seatPitch=lunch.tick(dt,reduced)
  if(seatPitch!==null&&mode==='read'&&!manual)basePitch=rot.x=seatPitch
  draw(now*.001)
 }
 $('title').style.setProperty('--menu',picture('menu2'))
 title()
 requestAnimationFrame(tick)
}
