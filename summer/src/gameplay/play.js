function play(){
 const $=id=>document.getElementById(id),hud=document.querySelector('.hud'),overlay=$('map-overlay'),help=$('controls-popover'),filter=$('filter'),marker=$('map-player-marker'),list=$('map-sidebar')
 const stick=$('stick'),thumb=$('thumb'),runButton=$('btn-run')
 let sensitivity=100,runShortcut
 if(touchScreen){
 let helpText=help.querySelectorAll('li')
 helpText[0].innerHTML='<span>Обзор</span><span>Справа</span>'
 helpText[1].innerHTML='<span>Движение</span><span>Левый стик</span>'
 helpText[2].innerHTML='<span>Шаг вбок</span><span>Стик ← / →</span>'
 helpText[3].hidden=true
 const row=document.createElement('li')
 row.innerHTML='<label for="sensitivity">Обзор · <output></output></label><input id="sensitivity" type="range" min="50" max="200" step="10">'
 helpText[1].after(row)
 const slider=$('sensitivity')
 try{sensitivity=Number(localStorage.getItem('sovyonok.lookSpeed'))||100}catch{}
 slider.value=sensitivity
 function updateSpeed(){
 sensitivity=slider.valueAsNumber
 row.querySelector('output').textContent=sensitivity+'%'
 }
 updateSpeed()
 slider.oninput=updateSpeed
 slider.onchange=()=>{try{localStorage.setItem('sovyonok.lookSpeed',String(sensitivity))}catch{}}
 }
 const down=new Set(),cam=camera.position,rot=camera.rotation
 let touchRun=false,map=false,active=null,feet=cam.y-walkEyeHeight,announce=0,side=0,fwd=0,prev=0,toastTimer,drag=null,pad=null,started=false,muted=false,blend='',lastName='',lastSong='',lastPlace=0,dt=0
 const soundButton=$('btn-sound')
 const sounds=new Map(),cues=new Set(),cards=[],pins=[]
 let overlaySound='',overlayVolume=0,lastDoor=null
 let stepAudio=null,stepGain=null,walkDistance=.496,stepIndex=0,lastStep=0
 const footsteps={}
 function prepareSteps(){
 if(!window.AudioContext||!SOUNDS.step_path)return
 try{
 stepAudio=new AudioContext({latencyHint:'interactive'})
 stepGain=stepAudio.createGain();stepGain.connect(stepAudio.destination)
 for(const surface of ['wood','grass','snow','path']){
 fetch(SOUNDS['step_'+surface]).then(response=>{
   if(!response.ok)throw Error('Step sound '+response.status)
   return response.arrayBuffer()
 }).then(bytes=>stepAudio.decodeAudioData(bytes)).then(sample=>footsteps[surface]=sample).catch(()=>{})
 }
 }catch{stepAudio=null}
 }
 function footstep(distance,run,now){
 if(!stepAudio||muted||!started||distance<.001)return
 walkDistance+=distance
 if(walkDistance<(run?1.638:1.124)||now-lastStep<206)return
 walkDistance=0;lastStep=now
 const x=cam.x,z=cam.z
 let indoor=rooms.find(r=>r.layer===layer&&inside(r,x,z)&&(layer!==2||abs(r.base-feet)<2.7))
 let surface=layer===1?(z<27?'wood':'path'):layer===2?(indoor?'wood':'snow'):
 indoor&&!['forest_day','camp_center_day','lake_shore_day'].includes(indoor.sound)?(indoor.sound==='dining_hall_empty'?'path':'wood'):
 snowSeason?'snow':feet>.097&&sector(x,z).floor.some(f=>inside(f,x,z))?'wood':
 onFootpath(x,z)||hypot(x-225,z-110)<18?'path':'grass'
 const buf=footsteps[surface]
 if(!buf||stepAudio.state!=='running')return
 const node=stepAudio.createBufferSource()
 node.buffer=buf
 node.playbackRate.value=(run?1.113:.971)+Math.random()*.134
 let gain=stepAudio.createGain()
 gain.gain.value=(run?.238:.178)*(surface==='snow'?.721:surface==='wood'?.73:1)
 node.connect(gain);gain.connect(stepGain)
 node.start(0,.36*(stepIndex%3),.353)
 stepIndex+=1+Number(Math.random()>.61)
 }
 const gates=Array.from(chunks.values()).filter(g=>g.hinge&&g.hinge.angle<0)
 function cue(name,gain=.26){
 if(!started||muted||!SOUNDS[name]||cues.size>3)return
 const a=new Audio(SOUNDS[name])
 a.volume=gain;cues.add(a)
 a.onended=()=>cues.delete(a)
 a.play().catch(()=>cues.delete(a))
 }
 function effectsAt(x,z){
 overlaySound='';overlayVolume=0
 const tap=places[29],d=hypot(x-tap.x,z-tap.z)
 if(ride){overlaySound='rowboat_loop';overlayVolume=.29}
 else if(snowSeason&&!layer)return
 else if(layer===0&&d<14){overlaySound='water_sink_stream';overlayVolume=.26*clamp((14-d)/9)}
 else if(layer===0&&inPoolArea(x,z)&&poolRadius(x,z)<1.72){
 overlaySound=['lake_shore_day','lake_shore_evening','lake_shore_night'][period]
 overlayVolume=.18*easeBank((1.72-poolRadius(x,z))/.607)
 }
 else if(layer===0&&x>275&&x<359&&z>150&&z<198){
 // The shore becomes audible on the lake side of the saddle.
 const [u,v]=coveUV(x,z)
 if(abs(u)<32&&v> -16.7&&v< -5.9){
 overlaySound=['lake_shore_day','lake_shore_evening','lake_shore_night'][period]
 overlayVolume=.363*easeBank((v+16.7)/10.42)
 }
 }
 if(overlaySound)loop(overlaySound)
 const door=ride?null:gates.find(g=>g.layer===layer&&(!g.variant||variations.has(abs(g.variant))===(g.variant>0))&&hypot(x-g.hinge.x,z-g.hinge.z)<(g.hinge.radius||doorRadius))
 if(door&&door!==lastDoor&&lastDoor!==undefined)cue(door.hinge.radius?'menu_gate':layer===1?'open_door_mines':'open_door_1',door.hinge.radius?.33:.141)
 lastDoor=door
 }
 document.body.classList.add('ready')
 const sheetImages=[ART.map,drawSheet(1),drawSheet(2)],sheetButtons=Array.from(document.querySelectorAll('.sheets button'))
 pondOnMap()
 let sheet=0
 function showSheet(id){
 sheet=id
 const board=$('map-board'),img=board.querySelector('img')
 board.dataset.layer=String(id);img.src=sheetImages[id]
 img.alt=['Карта лагеря из Бесконечного лета','Схема катакомб и шахты','Схема улицы и квартиры Семёна'][id]
 $('map-heading').innerHTML=['Карта лагеря <span class="map-title-accent">«Совёнок»</span>','Подземные ходы','Зимний город'][id]
 for(let i=0;i<3;i++)sheetButtons[i].setAttribute('aria-pressed',String(i===id))
 marker.hidden=id!==layer
 let [u,v]=sheetPoint(layer,cam.x,cam.z,feet)
 marker.style.left=clamp(u/11,1,99)+'%';marker.style.top=clamp(v/6.19,1,99)+'%'
 $('guide-line').style.display=layer===id?'':'none'
 if(!filter.value.trim())cards.forEach((el,i)=>el.hidden=places[i].layer!==id)
 for(let [c,i] of pins)c.hidden=places[i].layer!==id||cards[i].hidden
 }
 sheetButtons.forEach((b,i)=>b.onclick=()=>{
 filter.value='';search();showSheet(i)
 cards[places.findIndex(p=>p.layer===i)]?.scrollIntoView({block:'start'})
 })
 function toast(text){
 $('toast').textContent=text;$('toast').hidden=false
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,text.length>60?4200:1700)
 }
 function setSound(){
 soundButton.setAttribute('aria-pressed',!muted)
 if(stepGain)stepGain.gain.value=muted?0:1
 for(let i of [1,2])$('sound-wave-'+i).style.opacity=muted?.2:1
 }
 function audio(name){
 if(!started)return
 blend=muted?'':name
 loop(name)
 }
 function loop(name){
 if(!started||muted||!name||!SOUNDS[name]||sounds.has(name))return
 let a=new Audio(SOUNDS[name]);a.loop=true;a.volume=0;sounds.set(name,a)
 a.play().catch(()=>sounds.delete(name))
 }
 function tickAudio(settle=false){
 if(!soundButton)return
 for(let [name,a] of sounds){
 let dest=muted?0:name===blend?(name==='cold_wind_loop'&&!layer?.19:.46):name===overlaySound?overlayVolume:0
 a.volume=settle?dest:clamp(a.volume+clamp(dest-a.volume,-dt*.51,dt*.36),0,.46)
 if(!dest&&a.volume<=.001){a.pause();sounds.delete(name)}
 }
 }
 function start(){
 if(!soundButton)return
 if(started){if(stepAudio?.state==='suspended')stepAudio.resume().catch(()=>{});return}
 started=true;prepareSteps();setSound();audio(lastSong||'camp_entrance_day')
 }
 // The illustrated map puts several courtyards in the same neighbourhood.
 // Name the actual clearing and its porch, then let the room label take over.
 const yards=[[0,3.7],[1,3.7],[5,2.7],[7,3.2],[9,3.2],[11,3.2],[13,2.1],[15,5.7,'Клубы'],
 [18,5.8],[19,4.1,'Столовая'],[21,6.8],[23,6.1],[25,8.6],[28,4.5],[29,4.9,'Умывальники'],
 [31,6.8],[32,5.7],[34,5.1],[35,4.2],[36,3.9],[37,4.47],[38,6.3],[49,5.3],[52,7.9],[80,4.2]]
 function yardAt(x,z){
 let label='',best=Infinity
 for(const [id,radius,name] of yards){
 const p=places[id],d=(x-p.x)**2+(z-p.z)**2
 if(d<radius*radius&&d<best){best=d;label=name||p.name}
 }
 return label
 }
 function ambient(){
 let x=cam.x,z=cam.z,u=x/S,v=z/S
 if(tour&&!ride){
   const message=tour.visit(x,z,layer)
   if(message){
     journal.textContent=tour.label
     journal.disabled=tour.target===undefined
     toast(message)
   }
 }
 if(soundButton)effectsAt(x,z)
 $('time-label').textContent=layer?'Зона':'Время суток'
 $('time-pill').textContent=layer===2?'Зима':layer===1?'Под землёй':['День','Закат','Ночь'][period]
 if(ride){
 lastSong='boat_station_day';audio(period===2?'boat_station_night':lastSong)
 $('current-loc-name').textContent=ride.to
 $('action').hidden=false;$('action').textContent=(touchScreen?'':'E  ·  ')+'Завершить переправу'
 return
 }
 let area=rooms.find(r=>r.layer===layer&&inside(r,x,z)&&(layer!==2||abs(r.base-feet)<2.7))
 let song='camp_center_day',name='Лагерь «Совёнок»'
 if(layer===2){name=area?.label||'Зимняя остановка';song='cold_wind_loop'}
 else if(layer===1){name=z>71?'Катакомбы':z>58?'Бомбоубежище':z>28?'Катакомбы':x>33&&z<-37?'Вентильная':'Шахта';song=z>28?'catacombs':'catacombs_stones'}
 else if(area){name=area.label;song=area.sound}
 else if(inPoolArea(x,z)&&poolRadius(x,z)<1.849){name='Лесное озеро';song='forest_day'}
 else if(z<106&&x<129&&z>50&&x>74){name='Тропа к озеру';song='forest_day'}
 else if(u>739&&u<771&&v>351&&v<380){
 name='Тропа к пляжу';song=v>371?'forest_day':'camp_center_day'
 }
 else if(u>667&&u<872&&v>357&&coveUV(x,z)[1]>-29.42&&coveUV(x,z)[1]<-6.17){
 name='Тропа к пляжу';song='forest_day'
 }
 else if(u>475&&u<570&&v>319&&v<405&&inWharfWood(x,z)){
 name='Пролесок у пристани';song='forest_day'
 }
 else if(v>405&&u>293){
 let near=hypot(514-u,456-v)<51
 name=near?'Лодочная станция':v>510?(u<496?'Остров Ближний':'Остров Длинный'):'Берег'
 song=near?'boat_station_day':'lake_shore_day'
 }else if(u<293&&v>330||v<54||u<271&&v<198){
 song='forest_day'
 name=v>578&&u<228?'Старый лагерь':hypot(x-60.444,z-177.606)<9.31?'Поляна':v>482&&u<289?'Сосновый бор':'Лес'
 }
 else if(u<279){name=u<26?'Огни за полем':u<166?'Дорога':u<219?'Стоянка':'Ворота «Совёнка»';song=u<166?'ext_road_day':'camp_entrance_day'}
 else if(hypot(x-541*S,z-269*S)<25)name='Площадь'
 else if(v<211&&u>422&&u<613||u<460&&v>314)name='Аллея домиков'
 else if(v<114&&u>617&&u<699)name='Эстрада'
 else if(u>725&&v<370)name='Спортгородок'
 if(!layer&&!area)name=yardAt(x,z)||name
 if(snowSeason&&!layer&&(!area||['camp_center_day','forest_day','lake_shore_day'].includes(song)))song='cold_wind_loop'
 if(period!==0&&song.endsWith('_day')){
 let alt=song.replace('_day',period===1?'_evening':'_night')
 if(SOUNDS[alt])song=alt
 else if(period===2)song=area?'int_cabin_night':'camp_center_night'
 }
 if(snowSeason&&!layer&&name==='Футбольное поле')name='Каток'
 if(name!==lastName){
 lastName=name;$('current-loc-name').textContent=name;announce=1.6;hud.classList.add('announce')
 }
 lastSong=song;audio(song)
 active=links.find(k=>k.layer===layer&&hypot(k.x-x,k.z-z)<k.r&&(layer!==2||abs(k.base-feet)<2.46))
 $('action').hidden=!active
 if(active)$('action').textContent=(touchScreen?'':'E  ·  ')+active.text
 }
 function releaseStick(){
 fwd=side=0;pad=null
 stick.classList.remove('held')
 stick.style.left=stick.style.top=thumb.style.transform=''
 }
 function resetInput(){down.clear();releaseStick();drag=null}
 function toggleMap(on=!map){
 map=on;resetInput();overlay.classList.toggle('is-open',on);$('btn-map').classList.toggle('is-active',on)
 if(on){
 if(document.pointerLockElement)document.exitPointerLock()
 showHelp(false);filter.value='';search()
 showSheet(layer)
 let nearest=places.map((p,i)=>[i,p.layer===layer?hypot(p.x-cam.x,p.z-cam.z,(p.feet||0)-feet):Infinity]).sort((a,b)=>a[1]-b[1])[0][0]
 cards.forEach((c,i)=>c.classList.toggle('is-current',i===nearest))
 pins.forEach(([c,i])=>c.classList.toggle('is-current',i===nearest))
 if(tour)list.scrollTop=0
 else cards[nearest].scrollIntoView({block:'nearest'})
 }else filter.blur()
 syncFrames()
 }
 function travel(id,through=false){
 if(!through)guide.cancel()
 ride=null;start();toggleMap(false);go(id);feet=cam.y-walkEyeHeight;lastDoor=undefined;lastName='';ambient();guide.solve()
 session?.jump()
 let f=$('teleport-flash');f.classList.add('is-active');setTimeout(()=>f.classList.remove('is-active'),116)
 }
 window.summer.travel=travel
 window.summer.walk=(dx,dz)=>{feet=step(cam,dx,dz,feet);cam.y=feet+walkEyeHeight;ambient()}
 function action(){
 if(map)return
 if(ride){travel(ride.to,true);return}
 if(!active)return
 let to=active.to
 if(!/^(Лодки на|Остров )/.test(to)){
 cue(to.includes('Зимняя')||to.includes('Икарус')?'ikarus_open_doors':to.includes('этаж')||to.includes('подъезд')?'open_door_1':'open_metal_hatch',.22)
 travel(to,true);return
 }
 let far=to.includes('Длинный'),reverse=to.startsWith('Лодки')
 let start=far?[231,195.5]:[195,195.5],end=far?[252,235]:[169,226]
 if(reverse)[start,end]=[end,start]
 let yaw=atan2(start[0]-end[0],start[1]-end[1])
 ride={start,end,yaw,to,t:0}
 resetInput()
 rot.set(-.214,yaw,0,'YXZ')
 sail(0);ambient()
 }
 function sail(now){
 const {start:a,end:b,yaw,to}=ride
 let f=clamp(ride.t+=dt/10.3),k=f-sin(TAU*f)*.097
 let x=mix(a[0],b[0],k),z=mix(a[1],b[1],k),y=.037*sin(now*2.48)
 launch.position.set(x,y,z)
 launch.rotation.set(.025*sin(now*1.43),yaw,.027*sin(now*2.23),'YXZ')
 cam.set(x+.67*sin(yaw),.51+y,z+.67*cos(yaw))
 if(f>=1)travel(to,true)
 }
 const normalizeName=s=>s.toLocaleLowerCase().replaceAll('ё','е').replace(/№\s*(?=\d)/,' ').replace(/\s+/g,' ').trim()
 const residents={12:'Славя Женя',13:'Лена Мику',17:'Ольга Дмитриевна',23:'Алиса Ульяна'}
 const searchNames=places.map(p=>normalizeName(p.name+' '+p.group+(p.cabinNumber?' Домик '+p.cabinNumber+' '+residents[p.cabinNumber]:'')))
 function search(){
 const q=normalizeName(filter.value)
 cards.forEach((el,i)=>el.hidden=q?!searchNames[i].includes(q):places[i].layer!==sheet)
 if(q&&!places.some((p,i)=>p.layer===sheet&&!cards[i].hidden)){
 let first=cards.findIndex(c=>!c.hidden)
 if(first!==-1)showSheet(places[first].layer)
 }
 pins.forEach(([c,i])=>c.hidden=places[i].layer!==sheet||cards[i].hidden)
 list.scrollTop=0
 $('empty-results').hidden=cards.some(el=>!el.hidden)
 }
 const guide=walkingGuide({getFeet:()=>feet,toast,closeMap:()=>{start();toggleMap(false)}})
 let walkMode=false
 function mode(walk){
 walkMode=walk
 $('btn-jump').setAttribute('aria-pressed',!walk)
 $('btn-walk').setAttribute('aria-pressed',walk)
 for(let c of cards)c.querySelector('.loc-card-badge').textContent=walk?'Проложить путь':'Перейти →'
 }
 $('btn-walk').onclick=()=>mode(true)
 $('btn-jump').onclick=()=>mode(false)
 const choose=i=>walkMode?guide.select(i):travel(i)
 const journal=document.createElement('button')
 if(tour){
   journal.type='button'
   journal.id='tour-goal'
   journal.className='loc-card is-current'
   journal.textContent=tour.label
   journal.onclick=()=>choose(tour.target)
   list.append(journal)
   toast(tour.label+' · Откройте карту')
 }
 const emptyResults=document.createElement('div');emptyResults.id='empty-results';emptyResults.hidden=true;emptyResults.textContent='Совпадений нет. Попробуйте другое название.';list.append(emptyResults)
 const stations=[0,2,5,7,9,11,15,16,18,21,23,25,26,28,30,31,32,33,34,35,36,37,38,39,43,44,45,47,48,49,50,51,52,56,57,58,59,61,62,63,64,65,66,67,68,69,70,71,72,73,78,79,80,81,82]
 places.forEach((p,i)=>{
 const number=p.cabinNumber?'№ '+p.cabinNumber:''
 let b=document.createElement('button')
 b.className='loc-card';b.type='button'
 b.innerHTML='<div class="loc-card-top"><span class="loc-card-num">'+p.group+(number?' · '+number:'')+'</span><span class="loc-card-badge">Перейти →</span></div><div class="loc-card-title">'+p.name+'</div>'
 b.onclick=()=>choose(i);cards.push(b);list.append(b)
 if(!stations.includes(i))return
 let el=document.createElement('button')
 el.className='map-pin';el.type='button';el.setAttribute('aria-label',p.name)
 el.innerHTML='<span class="map-pin-dot"></span><span>'+(number?number+' · ':'')+p.name+'</span>'
 // Pin the roof. The actual walk and arrival still lead to the front path.
 const pin=p.cabinNumber?rooms.find(r=>r.cabinNumber===p.cabinNumber):p
 const [u,v]=sheetPoint(p.layer,pin.x,pin.z,p.feet||0)
 el.style.left=clamp(u/11,3,97)+'%';el.style.top=clamp(v/6.19,5,94)+'%'
 if(u<325||u>775)el.dataset.side=u<325?'start':'end'
 if(v<94)el.classList.add('near-top')
 el.onclick=()=>choose(i);pins.push([el,i]);$('map-pins').append(el)
 })
 filter.oninput=search
 $('btn-map').onclick=$('location-pill').onclick=()=>toggleMap(true)
 $('btn-close-map').onclick=()=>toggleMap(false)
 $('action').onclick=action
 function showHelp(on){
 if(on===help.classList.contains('is-open'))return
 help.classList.toggle('is-open',on)
 $('btn-help').setAttribute('aria-expanded',String(on))
 if(on){
  if(document.pointerLockElement)document.exitPointerLock()
  resetInput();help.querySelector('ul').scrollTop=0
 }
 syncFrames()
 }
 $('btn-help').onclick=()=>showHelp(!help.classList.contains('is-open'))
 $('btn-close-help').onclick=()=>showHelp(false)
 if(soundButton)soundButton.onclick=()=>{if(started)muted=!muted;if(muted){for(let a of cues)a.pause();cues.clear()}start();setSound();ambient();if(still())tickAudio(true);toast(muted?'Звук выключен':'Звук включён')}
 function chooseQuality(value){
  if(quality!==value){
   quality=value;fit();syncFrames(true)
  }
  try{localStorage.setItem(qualityKey,String(quality))}catch{}
  if(!room?.open)toast(['Экономное качество','Обычное качество','Высокое качество'][quality]+' · до '+frameLimit()+' кадров/с')
 }
 const room=$('net-room')||$('duo-panel')
 const graphics=help.querySelector('.graphics')
 $('net-graphics')?.replaceWith(graphics.cloneNode(true))
 for(const button of document.querySelectorAll('[data-quality]')){
  button.onclick=()=>chooseQuality(Number(button.dataset.quality))
 }
 updateGraphics()
 $('btn-quality').onclick=()=>touchScreen?chooseQuality((quality+1)%3):$('btn-help').click()
 const field=places.findIndex(p=>p.name==='Футбольное поле')
 function seasonUI(){
  if(field>=0){
   const label=snowSeason?'Каток · футбольное поле':places[field].name
   searchNames[field]=normalizeName(label+' '+places[field].group)
   cards[field].querySelector('.loc-card-title').textContent=label
   for(const [pin,i] of pins)if(i===field){
    pin.lastElementChild.textContent=snowSeason?'Каток':label
    pin.setAttribute('aria-label',label)
   }
  }
  for(const b of document.querySelectorAll('[data-season]'))b.setAttribute('aria-pressed',String(snowSeason===(b.dataset.season==='winter')))
 }
 function chooseSeason(on){
  if(layer!==0){toast('Сезон меняется в лагере');return}
  if(on===snowSeason)return
  if(session?.season&&session.online)return session.season(on)
  applySeason(on)
 }
 function applySeason(on){
  if(snowSeason===on)return
  snowSeason=on;forceShadow=true
  seasonUI();ambient();refreshStill()
 }
 seasonUI()
 for(const b of document.querySelectorAll('[data-season]'))b.onclick=()=>chooseSeason(b.dataset.season==='winter')
 // Touch screens have no shortcut strip. Keep the same control beside sound.
 if(touchScreen){
  const sky=$('btn-sky')
  sky.className='ctrl-btn'
  document.querySelector('.hud-top-right').append(sky)
 }
 $('btn-sky').onclick=()=>{
 if(layer!==0){toast('Время суток меняется в лагере');return}
 if(session?.online)return session.sky('time')
 party=epilogue=false;period=(period+1)%3;ambient();refreshStill();toast(['День','Закат','Ночь'][period])
 }
 function look(dx,dy){
 rot.y-=dx*.00233;rot.x=clamp(rot.x-dy*.00233,-1.49,1.49)
 }
 canvas.onpointerdown=e=>{
 if(map)return
 start();showHelp(false)
 if(e.pointerType==='touch'){
 canvas.setPointerCapture(e.pointerId)
 if(e.clientX<innerWidth*.46){
 if(pad)return
 pad=[e.pointerId,e.clientX,e.clientY]
 stick.classList.add('held')
 stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px'
 }else if(!drag)drag=[e.pointerId,e.clientX,e.clientY]
 }else if(!document.pointerLockElement){
 drag=[e.pointerId,e.clientX,e.clientY]
 if(e.button===0&&canvas.requestPointerLock)canvas.requestPointerLock()?.catch(()=>{})
 }
 }
 document.addEventListener('pointerlockchange',()=>{
 hud.classList.toggle('locked',!!document.pointerLockElement);drag=null
 if(!document.pointerLockElement)resetInput()
 })
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!map&&!still())look(e.movementX,e.movementY)})
 canvas.onpointermove=e=>{
 if(map||document.pointerLockElement)return
 if(pad?.[0]===e.pointerId){
 const dx=e.clientX-pad[1],dy=e.clientY-pad[2],r=hypot(dx,dy)
 // A small rest zone, then analog speed independent of direction.
 const scale=clamp((r-6)/36,0,1)/max(1,r)
 side=dx*scale;fwd=-dy*scale
 thumb.style.transform='translate('+side*36+'px,'+(-fwd*36)+'px)'
 }
 if(drag?.[0]===e.pointerId){
 const touch=e.pointerType==='touch'
 const speed=touch?2.7*sensitivity/100:1.85
 if(touch)$('look-hint').hidden=true
 look((e.clientX-drag[1])*speed,(e.clientY-drag[2])*speed*(touch?.8:1))
 drag=[e.pointerId,e.clientX,e.clientY]
 }
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 function releasePointer(e){
 if(pad?.[0]===e.pointerId)releaseStick()
 if(drag?.[0]===e.pointerId)drag=null
 }
 document.addEventListener('pointerup',releasePointer)
 document.addEventListener('pointercancel',releasePointer)
 canvas.addEventListener('lostpointercapture',releasePointer)
 addEventListener('blur',resetInput)
 addEventListener('resize',()=>{if(pad||drag)resetInput();fit();syncFrames(true)})
 addEventListener('keyup',e=>down.delete(e.code))
 addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'){if(map)toggleMap(false);showHelp(false);hud.classList.remove('hidden');return}
 if(e.target.id==='sensitivity')return
 if(e.target===filter){if(e.key==='Enter'){let b=cards.find(el=>!el.hidden);b?.click()}return}
 if(e.repeat)return
 if(e.code==='KeyM'){toggleMap();return}
 if(map)return
 if(still()&&['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return
 down.add(e.code)
 if(e.code==='KeyV'){soundButton?.click();return}
 if(e.code==='Enter'&&e.target.tagName==='BUTTON')return
 command(e.code)
 })
 function command(code){
 // Q always steps down one preset on PC. A touch on the small HUD button
 // retains the familiar Eco -> Medium -> HD sequence.
 if(code==='KeyQ'){chooseQuality((quality+2)%3);return}
 start()
 if(session?.online&&layer===0&&['KeyP','KeyY','KeyB'].includes(code))return session.sky(code)
 switch(code){
 case 'KeyK':hud.classList.remove('hidden');$('btn-help').click();break
 case 'KeyR':guide.cancel();break
 case 'KeyH':showHelp(false);hud.classList.toggle('hidden');break
 case 'KeyY':if(layer===0){epilogue=!epilogue;party=false;period=0;toast(epilogue?'Город за площадью':'Обычный горизонт')}break
 case 'KeyB':toast(toggleSceneObject());break
 case 'KeyP':if(layer===0){epilogue=false;party=variations.has(5)||!party;variations.delete(5);period=2;toast(party?'Гирлянды на площади':'Гирлянды выключены')}break
 case 'KeyZ':chooseSeason(!snowSeason);break
 case 'KeyT':$('btn-sky').click();break
 case 'KeyL':{
 let result=switchCircuit()
 toast(result?result.label+' · '+(result.on?'свет включён':'свет выключен'):layer===2?'В городе уличное освещение':'Подойдите к зданию ближе')
 break
 }
 case 'KeyF':torch=!torch;toast(torch?'Фонарь включён':'Фонарь выключен');break
 case 'KeyE':action();break
 case 'Enter':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});break
 case 'KeyV':soundButton?.click();break
 case 'KeyM':toggleMap(true);break
 }
 if(['KeyY','KeyB','KeyP','KeyL','KeyF','KeyE'].includes(code))refreshStill()
 }
 function toggleRun(){
 touchRun=!touchRun
 for(const b of [runButton,runShortcut])if(b)b.setAttribute('aria-pressed',String(touchRun))
 if(runShortcut)runShortcut.lastElementChild.textContent=touchRun?'Вкл.':'Выкл.'
 }
 runButton.onclick=toggleRun
 // Each single-action shortcut is also usable on a touch screen.
 for(const li of help.querySelectorAll('li')){
 const hotkey=li.lastElementChild.textContent.trim()
 if(touchScreen&&(hotkey==='H'||hotkey==='K')){li.hidden=true;continue}
 if(!['M','T','Z','P','Y','K','R','E','F','L','V','Enter','B'].includes(hotkey)&&!(hotkey==='Shift'&&matchMedia('(pointer:coarse)').matches))continue
 const button=document.createElement('button')
 button.type='button';button.className='shortcut'
 while(li.firstChild)button.append(li.firstChild)
 li.append(button)
 if(hotkey==='Shift'){
 button.lastElementChild.textContent='Выкл.'
 runShortcut=button;button.setAttribute('aria-pressed','false');button.onclick=toggleRun
 }else button.onclick=()=>{command(hotkey==='Enter'?hotkey:'Key'+hotkey);button.blur()}
 }
 let previousParty=false,previousSnow=false
 const session=typeof mountSession==='function'?mountSession({
   feet:()=>feet,toast,resetInput,applySeason,
   place(x,y,z,yaw){
     resetInput();guide.cancel();ride=null
     cam.set(x,y+walkEyeHeight,z);rot.set(-.12,yaw,0,'YXZ')
     feet=y;forceShadow=true;lastDoor=undefined;ambient()
   }
 }):null
 // Only the active walk needs a recurring callback. The network connection
 // and chat keep their own clocks while the room or controls are open.
 const still=()=>help.classList.contains('is-open')||room?.open
 let pending=null,away=false,lastTick=0,nextDraw=0
 function syncFrames(refresh=false){
  if(pending!==null)cancelAnimationFrame(pending)
  pending=null;prev=lastTick=nextDraw=0
  if(away||document.hidden)return
  if(map||still())tickAudio(true)
  if(!map&&(!still()||refresh))pending=requestAnimationFrame(frame)
 }
 function refreshStill(){if(still())syncFrames(true)}
 function visibility(){
  if(away||document.hidden){
   resetInput()
   for(const a of cues)a.pause()
   cues.clear()
   for(const a of sounds.values())a.pause()
   if(stepAudio?.state==='running')stepAudio.suspend().catch(()=>{})
  }else{
   for(const a of sounds.values())if(!muted)a.play().catch(()=>{})
   if(stepAudio?.state==='suspended')stepAudio.resume().catch(()=>{})
  }
  syncFrames(true)
 }
 document.addEventListener('visibilitychange',visibility)
 addEventListener('pagehide',()=>{away=true;visibility()})
 addEventListener('pageshow',e=>{if(e.persisted){away=false;visibility()}})
 if(room)new MutationObserver(()=>{
  if(room.open)showHelp(false)
  syncFrames()
 }).observe(room,{attributes:true,attributeFilter:['open']})
 function frame(now){
 pending=null
 if(away||document.hidden||map)return
 if(still()){draw(now*.001);return}
 pending=requestAnimationFrame(frame)
 tuneResolution(lastTick?now-lastTick:0)
 lastTick=now
 if(now+.5<nextDraw)return
 const interval=1000/frameLimit()
 // Carry the fractional remainder across refreshes (e.g. 144 Hz displays).
 nextDraw=(nextDraw&&now-nextDraw<interval?nextDraw:now)+interval
 dt=prev?min(.083,(now-prev)*.001):0;prev=now
 if(party!==previousParty||snowSeason!==previousSnow){
 previousSnow=snowSeason
 previousParty=party
 if(layer===0){
 if(party&&danceSolids.some(r=>inside(r,cam.x,cam.z,.24))||snowSeason&&snowSolids.some(r=>inside(r,cam.x,cam.z,.24))){
 // If seasonal props or tables appear around the viewer, step to the nearest free edge.
 find:for(let i=1;i<=16;i++)for(let j=0;j<16;j++){
 let t=j*TAU/16,x=cam.x+.105*i*sin(t),z=cam.z+.105*i*cos(t),h=height(x,z)
 if(!blocked(x,z,h,.271)){cam.x=x;cam.z=z;feet=h;break find}
 }
 }
 guide.solve()
 }
 }
 const k=code=>down.has(code)?1:0
 rot.y+=dt*1.79*(k('ArrowLeft')-k('ArrowRight'))
 let f=k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')+fwd,s=k('KeyD')-k('KeyA')+side
 let d=dt*((k('ShiftLeft')||k('ShiftRight')||(touchRun&&pad))?5.79:2.759)/max(1,hypot(f,s))
 if(ride)sail(now*.001)
 else if(f||s){
 let x=cam.x,z=cam.z
 feet=step(cam,(s*cos(rot.y)-f*sin(rot.y))*d,(-s*sin(rot.y)-f*cos(rot.y))*d,feet)
 footstep(hypot(cam.x-x,cam.z-z),k('ShiftLeft')||k('ShiftRight')||(touchRun&&pad),now)
 }
 if(!ride)cam.y=mix(cam.y,feet+walkEyeHeight,1-Math.exp(-19*dt))
 $('compass-needle').style.transform='rotate('+rot.y+'rad)'
 if(now>lastPlace+133){ambient();lastPlace=now}
 if((announce-=dt)<0)hud.classList.remove('announce')
 tickAudio();guide.update(now)
 session?.frame(now,dt)
 draw(now*.001)
 }
 ambient()
 if(!document.hidden)draw(0)
 syncFrames()
}

