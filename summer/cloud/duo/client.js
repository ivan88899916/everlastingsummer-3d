let companionPose=null
function nearCompanion(h){
 const p=companionPose
 return p&&p.layer===layer&&hypot(p.x-h.x,p.z-h.z)<(h.radius||doorRadius)
}

function mountSession({feet,toast,resetInput,place}){
 const el=id=>document.getElementById('duo-'+id)
 const player=makeCompanion(),body=player.root,cam=camera.position,rot=camera.rotation
 const panel=el('panel'),label=el('label'),status=el('status'),dir=el('dir'),url=el('url')
 let socket,retry,slot=0,firstJoin=true,epoch=0,last='',lastSent=0,lastUI=0
 let spawnByPeer=false,remaining=0
 const angle=a=>atan2(sin(a),cos(a))
 const round3=n=>round(n*1000)/1000
 url.value=location.origin+location.pathname
 url.onclick=()=>url.select()
 el('copy').onclick=async()=>{
  let copied=false
  try{await navigator.clipboard.writeText(url.value);copied=true}
  catch{
   url.select()
   try{copied=document.execCommand('copy')}catch{}
  }
  el('copy').textContent=copied?'Ссылка скопирована':'Скопируйте выделенный адрес'
 }
 function openPanel(){
  resetInput()
  if(document.pointerLockElement)document.exitPointerLock()
  el('copy').textContent='Скопировать ссылку'
  if(!panel.open)panel.showModal()
 }
 el('button').onclick=openPanel
 el('close').onclick=()=>panel.close()
 panel.onkeydown=e=>e.stopPropagation()
 panel.addEventListener('click',e=>{
  if(e.target===panel){
   const b=panel.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()
  }
 })
 function state(text,detail,full=false){
  label.textContent=text;status.textContent=detail
  dir.hidden=true
  el('share').hidden=full||!!companionPose
  el('meet').hidden=!companionPose||companionPose.boat
  el('retry').hidden=!full
 }
 function send(){
  if(!slot||socket?.readyState!==WebSocket.OPEN||socket.bufferedAmount>4096)return
  const msg=JSON.stringify({x:round3(cam.x),y:round3(ride?0:feet()),z:round3(cam.z),
   yaw:round3(angle(rot.y)),layer,jump:epoch,boat:!!ride})
  const now=performance.now()
  if(msg!==last||now-lastSent>3000){socket.send(msg);last=msg;lastSent=now}
 }
 // Find a walkable spot facing the other player, without moving through walls.
 function meet(p){
  if(p.boat)return false
  const previous=layer
  layer=p.layer
  for(const distance of [3.6,2.3,1.25])for(const offset of [0,.55,-.55,H,-H,PI]){
   const a=p.yaw+offset,x=p.x-sin(a)*distance,z=p.z-cos(a)*distance
   const probe={x:p.x,z:p.z},y=step(probe,x-p.x,z-p.z,p.y)
   if(hypot(probe.x-x,probe.z-z)>.04||abs(y-p.y)>.65||blocked(x,z,y))continue
   place(x,y,z,angle(a+PI));epoch++;send()
   return true
  }
  layer=previous
  return false
 }
 el('meet').onclick=()=>{
  panel.close()
  if(companionPose&&!meet(companionPose))toast('Попросите друга выйти на открытое место')
 }
 function receive(p){
  const prev=companionPose
  companionPose=p
  if(spawnByPeer){spawnByPeer=false;meet(p)}
  remaining=.09
  if(!prev||prev.layer!==p.layer||prev.jump!==p.jump||hypot(p.x-body.position.x,p.z-body.position.z)>5){
   body.position.set(p.x,p.y,p.z);body.rotation.y=p.yaw
  }
  if(!prev){
   state('Вдвоём','Оба игрока в лагере')
   if(panel.open)panel.close()
   toast('Друг в лагере')
  }
 }
 function clearPeer(){
  companionPose=null;body.visible=false;spawnByPeer=false
  state('Пригласить','В комнате одно свободное место')
 }
 function connect(){
  clearTimeout(retry)
  state('Подключение…','Входим в лагерь…')
  const ws=socket=new WebSocket(new URL('sync',url.value.replace(/^http/,'ws')))
  ws.onmessage=e=>{
   const msg=JSON.parse(e.data)
   if(msg.type==='hello'){
    slot=msg.slot;last=''
    player.color(3-slot)
    spawnByPeer=firstJoin&&msg.joining
    if(msg.other)receive(msg.other)
    else if(!msg.joining)clearPeer()
    firstJoin=false;send()
   }else if(msg.type==='pose')receive(msg.pose)
   else if(msg.type==='left'){clearPeer();toast('Друг вышел из лагеря')}
  }
  ws.onclose=e=>{
   slot=0;clearPeer()
   if(e.code===4002){
    state('Мест нет','В комнате уже двое. Попробуйте снова, когда освободится место.',true)
    openPanel()
   }else{
    state('Нет связи','Восстанавливаем соединение…')
    retry=setTimeout(connect,2000)
   }
  }
 }
 el('retry').onclick=()=>{panel.close();connect()}
 if(!new URLSearchParams(location.hash.slice(1)).has('view')){
  go(2);place(cam.x,cam.y-walkEyeHeight,cam.z,rot.y)
 }
 connect()
 setInterval(send,83)
 addEventListener('pagehide',()=>{clearTimeout(retry);socket.onclose=null;socket.close();slot=0;clearPeer()})
 addEventListener('pageshow',e=>{if(e.persisted)connect()})
 window.summer.duo={get slot(){return slot},get peer(){return companionPose},body}
 return {
  jump(){epoch++;send()},
  frame(now,dt){
   const p=companionPose
   if(!p)return
   const k=remaining>0?min(1,dt/remaining):1,pos=body.position
   remaining=max(0,remaining-dt)
   const speed=hypot(pos.x-p.x,pos.z-p.z)*k/max(dt,.001)
   pos.set(mix(pos.x,p.x,k),mix(pos.y,p.y,k),mix(pos.z,p.z,k))
   body.rotation.y+=angle(p.yaw-body.rotation.y)*k
   const dx=cam.x-pos.x,dz=cam.z-pos.z,d=hypot(dx,dz)
   body.visible=layer===p.layer&&d<140&&(d>.48||abs(cam.y-walkEyeHeight-pos.y)>2)
   if(body.visible)player.stride(p.boat?0:speed,dt)
   if(now-lastUI<100)return
   lastUI=now
   dir.hidden=p.layer!==layer||d<1
   dir.style.transform='rotate('+angle(rot.y-atan2(dx,dz))+'rad)'
   label.textContent=p.layer===layer?'Друг · '+round(d)+' м':['В лагере','В шахте','В городе'][p.layer]
   el('meet').hidden=p.boat
   status.textContent='Вдвоём · '+label.textContent.toLowerCase()
  }
 }
}
