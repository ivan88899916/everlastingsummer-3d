// Only a one-use ticket travels in the fragment. Never include it in invitations.
const ownerActivation=(()=>{
 if(!location.hash.startsWith('#owner='))return null
 const ticket=location.hash.slice(7)
 history.replaceState(null,'',location.pathname+location.search)
 if(!/^[a-f0-9-]{36}$/.test(ticket))return Promise.resolve(false)
 return fetch('/sync?owner=activate',{method:'POST',headers:{'X-Camp-Ticket':ticket},
  redirect:'error',signal:AbortSignal.timeout(12000)}).then(r=>r.status===204).catch(()=>false)
})()
const campers=new Map()
function nearCompanion(h){
 for(const {p} of campers.values())
  if(p&&p.layer===layer&&hypot(p.x-h.x,p.z-h.z)<(h.radius||doorRadius))return true
 return false
}

function mountSession({feet,toast,resetInput,place,applySeason}){
 const el=id=>document.getElementById('net-'+id)
 const room=el('room'),form=el('form'),nick=el('name'),status=el('status'),list=el('list')
 const board=document.getElementById('map-board')
 let crowd=null,solo=false
 const cam=camera.position,rot=camera.rotation,base=location.origin+location.pathname
 const angle=a=>atan2(sin(a),cos(a)),r=n=>round(n*1000)/1000
 const tint=i=>'hsl('+round(i*137.508%360)+',74%,46%)'
 const times=['День','Закат','Ночь','Дискотека','Город за площадью']
 let socket,id=0,host=0,skyTime=period,first=true,epoch=0,last='',since=0,retry,attempt=0,capacity=20
 let resume=crypto.randomUUID()
 let received=0
 let owner=false
 const confirmKick=el('confirm'),reclaim=el('reclaim')
 const chat=mountCampChat({
  resetInput,tint,
  sendMessage(message){
   // Flush a just-completed move before the server checks nearby recipients.
   if(message.channel==='near')send(true)
   if(!id||socket?.readyState!==WebSocket.OPEN||socket.bufferedAmount>4096)return false
   socket.send(JSON.stringify(message))
   return true
  },
  speak(message){
   const p=campers.get(message.id)
   if(p&&p.ref===message.ref)crowd.say(p,message.text)
  },
  silence(person){crowd.silence(person)}
 })
 if(ownerActivation){
  const notice=el('owner')
  notice.hidden=false;notice.textContent='Привязываем браузер владельца…'
  el('enter').disabled=true
  ownerActivation.then(ok=>{
   notice.textContent=ok?'Браузер привязан на 90 дней. Войдите онлайн со свободным ником, чтобы стать ведущим.':'Не удалось привязать браузер. Получите новую ссылку через Owner-Summer.cmd.'
   if(!socket)el('enter').disabled=false
  })
 }
 const pauseKey='camp.quota.v1'
 let interval=250,pausedUntil=0,confirmed=false,previousTick=''
 function clock(){
  if(!pausedUntil)return
  const left=Math.ceil((pausedUntil-Date.now())/1000)
  if(left<=0){
   pausedUntil=0;previousTick='';confirmed=false
   try{localStorage.removeItem(pauseKey)}catch{}
   el('pause').hidden=true;form.hidden=false;el('enter').disabled=false
   el('open').removeAttribute('data-paused')
   el('heading').textContent='Прогулка по лагерю'
   el('count').textContent='Онлайн';el('enter').textContent='Играть онлайн'
   status.textContent='Новый день. Можно снова войти в лагерь.'
   return
  }
  const text=[floor(left/3600),floor(left/60)%60,left%60].map(n=>String(n).padStart(2,'0')).join(':')
  if(text===previousTick)return
  previousTick=text
  el('clock').textContent=text
  el('count').textContent='До онлайна · '+text
 }
 function fallback(detail,known,possible=false){
  clearTimeout(retry)
  const ws=socket;socket=null;ws?.close();reset()
  solo=true;first=true;attempt=0;confirmed=known
  stage(false);form.hidden=known
  el('heading').textContent='Одиночная прогулка'
  el('enter').disabled=false;el('enter').textContent='Проверить подключение'
  el('solo').textContent='Продолжить одному'
  if(!known&&!possible){
   el('count').textContent='Нет связи'
   status.textContent='Лагерь недоступен. Можно продолжить одному и подключиться позже.'
   if(!room.open)toast('Нет связи с лагерем. Вы продолжаете прогулку одни.')
   return
  }
  const now=Date.now()
  const delay=detail?.resetAt-detail?.now
  pausedUntil=now+(delay>0&&delay<=86400000?delay:86400000-now%86400000)
  if(known)try{localStorage.setItem(pauseKey,String(pausedUntil))}catch{}
  el('pause').hidden=false;el('open').setAttribute('data-paused','')
  el('reason').textContent=known?'Дневной лимит онлайна исчерпан.':'Сервер недоступен. Возможно, исчерпана квота.'
  status.textContent='Вы остаётесь на том же месте. Сброс квоты в 03:00 по Москве.'
  previousTick='';clock()
  if(!room.open)toast(known?'Дневной лимит исчерпан. Вы продолжаете прогулку одни.':'Нет связи с лагерем. Можно продолжить одному.')
 }
 function rate(msg){
  if(interval!==msg.interval&&msg.mode==='minimum')toast('Мало квоты. При её исчерпании прогулка продолжится в одиночку.')
  interval=msg.interval||250
  el('rate').textContent=({eco:'Экономия трафика',low:'Мало дневной квоты',minimum:'Остаток квоты меньше 10%'}[msg.mode]||'')
 }
 function show(){
  resetInput()
  if(document.pointerLockElement)document.exitPointerLock()
  if(!room.open)room.showModal()
 }
 el('open').onclick=show
 el('close').onclick=()=>room.close()
 room.onkeydown=e=>e.stopPropagation()
 room.oncancel=e=>{if(!id&&!solo)e.preventDefault()}
 el('solo').onclick=()=>{
  clearTimeout(retry)
  const ws=socket;socket=null;ws?.close();reset()
  solo=true;first=true;attempt=0
  if(pausedUntil){room.close();return}
  el('enter').disabled=false;stage(false)
  el('count').textContent='Онлайн';el('close').hidden=false
  status.textContent='20 мест и одно для владельца. Выберите ник.'
  room.close()
 }
 el('invite').onclick=async()=>{
  try{await navigator.clipboard.writeText(base);el('invite').textContent='Ссылка скопирована'}
  catch{prompt('Ссылка для друзей',base)}
 }
 room.onclose=()=>{cancelKick();el('invite').textContent='Скопировать приглашение'}
 function stage(connected){
  form.hidden=connected;el('close').hidden=!connected&&!solo;el('members').hidden=!connected
  el('heading').textContent=connected?'Кто в лагере':'Прогулка по лагерю'
  el('solo').textContent=connected?'Перейти в одиночный режим':'Гулять одному'
 }
 function send(flush=false){
  if(!id)return
  if(performance.now()-received>55000){
   const stale=socket
   socket=null;stale.close();reset(true);connect()
   return
  }
  if(socket.readyState!==WebSocket.OPEN||socket.bufferedAmount>4096)return
  const now=performance.now()
  if(!flush&&now-since<interval&&last)return
  if(!document.hidden&&(flush||campers.size||!last)){
   let nearest=Infinity
   for(const {p} of campers.values()){
    if(!p){nearest=0;break}
    if(p.layer===layer)nearest=min(nearest,hypot(cam.x-p.x,cam.z-p.z))
   }
   const wait=max(interval,nearest>100?2000:nearest>40?800:nearest>15?450:0)
   const msg=JSON.stringify([r(cam.x),r(ride?0:feet()),r(cam.z),round(angle(rot.y)*50)/50,layer,epoch,!!ride])
   if(msg!==last&&(flush||!last||now-since>=wait)){
    socket.send(msg);last=msg;since=now;return
   }
  }
  if(now-since>=30000){socket.send('ping');since=now}
 }
 function arrive(p,distance){
  if(!p||p.boat)return false
  const previous=layer
  layer=p.layer
  for(const d of [distance,2.2,1.25])for(const offset of [0,.55,-.55,H,-H,PI]){
   const a=p.yaw+offset,x=p.x-sin(a)*d,z=p.z-cos(a)*d
   const probe={x:p.x,z:p.z},y=step(probe,x-p.x,z-p.z,p.y)
   if(hypot(probe.x-x,probe.z-z)>.04||abs(y-p.y)>.65||blocked(x,z,y))continue
   place(x,y,z,angle(a+PI));epoch++;send()
   return true
  }
  layer=previous
  return false
 }
 function spawn(i){
  go(2)
  // The two rings hold ten players each. Leave their centre for player 21.
  if(i===20){place(cam.x,cam.y-walkEyeHeight,cam.z,rot.y);return}
  const start={x:cam.x,z:cam.z,y:cam.y-walkEyeHeight,yaw:rot.y+PI+(i%10)*TAU/10,layer}
  if(!arrive(start,i<10?2.6:4.7))place(cam.x,cam.y-walkEyeHeight,cam.z,rot.y)
  // Face the gathering, including visitors spawned on the near side of the ring.
  rot.y=Math.atan2(cam.x-plaza.m*S-9*plaza.s,cam.z-plaza.n*S-9*plaza.c)
 }
 function remove(person){
  crowd.silence(person)
  person.tag.removeFromParent();person.tag.material.map.dispose();person.tag.material.dispose()
  person.pin.remove();campers.delete(person.id)
 }
 function setSky(t,winter){
  // The player may have changed the local time just before joining.
  if(t!==(party?3:epilogue?4:period)){forceShadow=true;toast(times[t])}
  skyTime=t;variations.delete(5);variations.delete(4);window.summer.time=t
  if(typeof winter==='boolean')applySeason(winter)
  status.textContent=times[t]+' · '+(host===id?(owner?'Вы владелец и ведущий. ':'Вы ведущий. ')+'Сезон — Z, время — T, дискотека — P.':owner?'Вы владелец. Ведение передано.':'Сезон и время меняет ведущий.')
 }
 function moderate(action,target){
  if(!owner||!id||!target||socket?.readyState!==WebSocket.OPEN)return
  socket.send(JSON.stringify({type:'moderate',action,target}))
 }
 function cancelKick(){
  confirmKick.hidden=true;list.hidden=false;el('invite').hidden=false
  reclaim.hidden=!owner||host===id
  el('kick').onclick=null
 }
 el('cancel').onclick=cancelKick
 function askKick(name,ref){
  el('question').textContent='Выгнать игрока «'+name+'» из лагеря?'
  list.hidden=reclaim.hidden=el('invite').hidden=true
  confirmKick.hidden=false
  el('kick').onclick=()=>{cancelKick();moderate('kick',ref)}
  el('cancel').focus()
 }
 function kicked(revoked=false){
  clearTimeout(retry)
  resume=crypto.randomUUID()
  const ws=socket;socket=null;ws?.close();reset()
  first=solo=true;attempt=0;stage(false)
  el('count').textContent='Онлайн'
  el('enter').disabled=false;el('enter').textContent='Играть онлайн'
  el('solo').textContent='Продолжить одному'
  const reason=revoked?'Привязка отозвана. Все обычные места заняты.':'Владелец отключил вас от лагеря.'
  status.textContent=reason+' Вы можете продолжить прогулку в одиночку.'
  if(!room.open)toast(reason+' Вы продолжаете прогулку одни.')
 }
 function roster(msg){
  const {people}=msg
  rate(msg)
  const wasHost=host
  const owners=msg.owners||[msg.owner]
  owner=owners.includes(id)
  host=people[0][0]
  cancelKick()
  const self=people.find(([key])=>key===id)
  reclaim.onclick=()=>moderate('lead',self?.[3])
  setSky(msg.time,msg.winter)
  if(!wasHost&&owner&&host===id)toast('Вы вошли как владелец и стали ведущим')
  else if(wasHost===id&&host!==id)toast('Теперь ведёт '+people[0][1])
  else if(wasHost&&wasHost!==id&&host===id)toast('Теперь вы ведущий')
  for(const person of campers.values())if(!people.some(([key])=>key===person.id))remove(person)
  list.replaceChildren()
  capacity=msg.capacity||capacity
  el('count').textContent=people.length+' / '+capacity
  for(const [key,name,n,ref] of people){
   const row=document.createElement('div'),dot=document.createElement('i'),label=document.createElement('span')
   dot.style.background=tint(n)
   label.textContent=name+(key===id?' (вы)':'')+(key===host?' ★':'')+(owners.includes(key)?' Владелец':key===host?' Ведущий':'')
   if(owner)row.className='net-managed'
   row.append(dot,label);list.append(row)
   if(key===id){row.id='net-self';continue}
   if(!campers.has(key)){
    if(!campers.size)last=''
    const pin=document.createElement('i')
    pin.className='net-pin';pin.dataset.nick=name;pin.style.background=tint(n);pin.hidden=true
    board.append(pin)
    campers.set(key,{id:key,ref,name,color:tint(n),pin,tag:crowd.nametag(name,tint(n)),
     pos:new T.Vector3(),phase:0,amp:0,remaining:0})
   }
   const player=campers.get(key),button=document.createElement('button')
   button.type='button';button.textContent='К игроку'
   button.onclick=()=>{
    room.close()
    if(!arrive(player.p,3.5))toast('Нужна свободная площадка рядом с игроком')
   }
   row.append(button)
   if(ref&&!document.getElementById('chat-open').hidden)row.append(chat.muteButton(player))
   if(owner&&ref){
    const actions=document.createElement('div')
    actions.className='net-actions'
    function add(cls,text,fn){
     const b=document.createElement('button')
     b.type='button';b.className=cls;b.textContent=text;b.onclick=fn
     b.setAttribute('aria-label',text+' · '+name);actions.append(b)
    }
    if(key!==host)add('net-lead','Передать ведение',()=>moderate('lead',ref))
    if(!owners.includes(key))add('net-remove','Выгнать',()=>askKick(name,ref))
    if(actions.childElementCount)row.append(actions)
   }
  }
 }
 function receive([key,x,y,z,yaw,zone,jump,boat]){
  const person=campers.get(key)
  if(!person)return
  const old=person.p
  if(old&&old.x===x&&old.y===y&&old.z===z&&old.yaw===yaw&&old.jump===jump&&old.layer===zone&&old.boat===boat)return
  if(!old||old.layer!==zone||old.jump!==jump||hypot(x-old.x,z-old.z)>5){
   person.pos.set(x,y,z);person.yaw=yaw
  }
  person.p={x,y,z,yaw,layer:zone,jump,boat}
  person.remaining=min(.65,interval*.001)
 }
 function mapPins(){
  for(const {p,pin} of campers.values()){
   pin.hidden=!p||p.layer!==Number(board.dataset.layer)
   if(pin.hidden)continue
   const [u,v]=sheetPoint(p.layer,p.x,p.z,p.y)
   pin.style.left=clamp(u/11,1,99)+'%';pin.style.top=clamp(v/6.19,1,99)+'%'
  }
 }
 new MutationObserver(mapPins).observe(board,{attributes:true,attributeFilter:['data-layer']})
 function reset(reconnecting=false){
  chat.disconnect(reconnecting)
  id=host=0;owner=false;cancelKick()
  for(const person of campers.values())remove(person)
  crowd?.draw(campers,0)
 }
 function connect(){
  clearTimeout(retry)
  if(confirmed&&pausedUntil>Date.now())return
  pausedUntil=0;el('pause').hidden=true;el('open').removeAttribute('data-paused')
  solo=false;el('close').hidden=true
  el('enter').disabled=true
  el('count').textContent='Входим…';status.textContent='Соединяемся с лагерем…'
  const ws=socket=new WebSocket(new URL('sync',base.replace(/^http/,'ws')))
  const timer=setTimeout(()=>{if(ws===socket&&!id)ws.close()},14000)
  ws.onopen=()=>{if(ws===socket)ws.send(JSON.stringify({name:nick.value.trim(),resume}))}
  ws.onmessage=e=>{
   if(ws!==socket)return
   received=performance.now()
   if(e.data==='pong')return
   const msg=JSON.parse(e.data)
   if(msg.type==='chat'||msg.type==='chatError')return chat.receive(msg,msg.id===id)
   if(msg.type==='kicked')return kicked(msg.reason==='revoked')
   if(msg.type==='gone'){status.textContent='Этот игрок уже вышел из лагеря.';return}
   if(msg.type==='quota')return fallback(msg,true)
   if(msg.type==='rate')return rate(msg)
   if(msg.type==='hello'){
    clearTimeout(timer);attempt=0;id=msg.id;last='';capacity=msg.capacity
    crowd??=makeCrowd()
    chat.enable(msg.chat===true)
    if(first)spawn(msg.color)
    first=false;stage(true);room.close();send()
   }else if(msg.type==='roster')roster(msg)
   else if(msg.type==='poses'){msg.players.forEach(receive);mapPins()}
   else if(msg.type==='sky')setSky(msg.time,msg.winter)
  }
  ws.onclose=async e=>{
   clearTimeout(timer)
   if(socket!==ws)return
   if(e.code===4008||e.code===4009)return kicked(e.code===4009)
   if(e.code===4007)return fallback(null,true)
   reset(true);stage(false)
   const error={4002:'Все 20 обычных мест заняты. Попробуйте позже.',4010:'Все места заняты. Владелец уже в лагере с другого устройства или вкладки.',4003:'Ник до 16 символов. Допустимы буквы, цифры, пробел, дефис и подчёркивание.',4004:'Ник занят. Выберите другой.'}[e.code]
   el('enter').disabled=false;el('count').textContent=error?'Войти':'Нет связи'
   if(error){chat.disconnect();status.textContent=error;show();nick.focus();return}
   el('enter').disabled=true
   if(attempt===0||attempt>=3){
    try{
     const res=await fetch(new URL('sync?status',base),{cache:'no-store',signal:AbortSignal.timeout(5000)})
     const data=await res.json().catch(()=>null)
     if(socket!==ws)return
     if(data?.paused||data?.limited)return fallback(data,true)
     if(res.status===429)return fallback(null,false,true)
     if(res.status===503)return fallback(null,false)
    }catch{}
    if(socket!==ws)return
   }
   if(attempt>=3)return fallback(null,false)
   status.textContent='Нет связи. Пробуем подключиться снова…'
   if(!first)toast('Восстанавливаем связь…')
   retry=setTimeout(connect,min(15000,1500*2**attempt++)+Math.random()*600)
  }
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(ownerActivation)await ownerActivation
  if(!el('enter').disabled){el('owner').hidden=true;connect()}
 }
 const update=()=>{if(id)send()}
 setInterval(update,50)
 setInterval(clock,1000)
 addEventListener('pagehide',()=>{
  clearTimeout(retry);const ws=socket;socket=null;ws?.close();reset()
 })
 addEventListener('pageshow',e=>{if(e.persisted&&!solo&&!first)connect()})
 window.summer.online={get id(){return id},get host(){return host},get time(){return skyTime},campers}
 go(2);place(cam.x,cam.y-walkEyeHeight,cam.z,rot.y);show()
 try{
  const left=Number(localStorage.getItem(pauseKey))-Date.now()
  if(left>0&&left<=86400000)fallback({now:0,resetAt:left},true)
 }catch{}
 return {
  jump(){epoch++;last=''},
  get online(){return !!id},
  season(winter){
   if(!id||host!==id){toast('Сезон меняет ведущий');return}
   if(socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'season',winter}))
  },
  sky(code){
   if(code==='KeyB'){toast('Варианты сцены отключены в общей игре');return}
   if(!id||host!==id){toast('Время суток меняет ведущий');return}
   const time=code==='KeyP'?(skyTime===3?2:3):code==='KeyY'?(skyTime===4?0:4):(period+1)%3
   if(socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'sky',time}))
  },
  frame(now,dt){if(id)crowd.draw(campers,dt)}
 }
}
