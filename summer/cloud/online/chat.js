// A single tab owns its drafts and the last 50 delivered messages across both channels.
function mountCampChat({resetInput,tint,sendMessage,speak,silence}){
 const el=id=>document.getElementById('chat-'+id)
 const panel=el('panel'),button=el('open'),input=el('input'),log=el('log'),preview=el('preview')
 const tabs={camp:el('camp'),near:el('near')},drafts={camp:'',near:''}
 const muted=new Set(),history=[]
 const clock=new Intl.DateTimeFormat('ru',{hour:'2-digit',minute:'2-digit'})
 let channel='camp',pending=null,previewTimer,cooldown
 function updateInput(){
  el('length').textContent=input.value.length+' / '+input.maxLength
  el('send').disabled=!!pending||!!cooldown||!input.value.trim()
 }
 function hint(message=''){
  el('hint').textContent=message||(channel==='near'?'В пределах 15 м, даже через стены':'Видят все в лагере')
  el('hint').classList.toggle('warning',!!message)
 }
 function badge(node,count){
  node.hidden=!count
  node.textContent=count||''
 }
 function unread(){
  let total=0
  for(const [key,tab] of Object.entries(tabs)){
   const n=history.filter(m=>m.unread&&m.channel===key).length
   badge(tab.querySelector('b'),n)
   total+=n
  }
  badge(el('unread'),total)
  button.setAttribute('aria-label',total?'Открыть чат, новых сообщений '+total:'Открыть чат')
 }
 function line(m){
  const row=document.createElement('div'),name=document.createElement('strong'),time=document.createElement('time')
  name.textContent=m.mine?'Вы':m.name
  name.style.setProperty('--player',tint(m.color))
  time.textContent=m.time
  const body=document.createElement('span')
  body.dir='auto';body.textContent=m.text
  row.append(time,name,body)
  return row
 }
 function render(){
  log.replaceChildren()
  for(const m of history)if(m.channel===channel){
   m.unread=false
   log.append(line(m))
  }
  el('empty').hidden=!!log.children.length
  log.scrollTop=log.scrollHeight
  unread()
 }
 function select(key){
  channel=key
  for(const [k,tab] of Object.entries(tabs))tab.setAttribute('aria-pressed',String(k===key))
  el('empty').textContent=key==='camp'?'Позовите друзей на прогулку':'Здесь можно поговорить с теми, кто рядом'
  input.placeholder=key==='camp'?'Написать в лагерь…':'Сказать тем, кто рядом…'
  input.value=drafts[key]
  hint();updateInput();render()
  input.focus({preventScroll:true})
 }
 // The on-screen keyboard resizes the visual viewport without resizing the game.
 function fitPanel(){
  if(!panel.open)return
  const v=window.visualViewport
  panel.classList.toggle('compact',(v?.height||innerHeight)<235)
  panel.style.setProperty('--view-height',(v?.height||innerHeight)+'px')
  panel.style.setProperty('--view-top',(v?.offsetTop||0)+'px')
  log.scrollTop=log.scrollHeight
 }
 window.visualViewport?.addEventListener('resize',fitPanel)
 window.visualViewport?.addEventListener('scroll',fitPanel)
 function open(){
  if(button.hidden||panel.open||document.querySelector('dialog[open],#map-overlay.is-open'))return
  resetInput()
  if(document.pointerLockElement)document.exitPointerLock()
  document.querySelector('.hud').classList.remove('hidden')
  document.getElementById('btn-close-help').click()
  preview.hidden=true
  panel.showModal();fitPanel()
  select(channel)
 }
 button.onclick=open
 document.addEventListener('keydown',e=>{
  if(button.hidden||e.code!=='KeyC'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
  if(e.target.closest?.('input,textarea,dialog,[contenteditable]')||document.querySelector('#map-overlay.is-open'))return
  e.preventDefault();e.stopPropagation();open()
 })
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();panel.close()}
 }
 panel.onclick=e=>{
  if(e.target!==panel)return
  const b=panel.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()
 }
 el('close').onclick=()=>panel.close()
 for(const [k,tab] of Object.entries(tabs))tab.onclick=()=>select(k)
 input.oninput=()=>{drafts[channel]=input.value;hint();updateInput()}
 el('form').onsubmit=e=>{
  e.preventDefault()
  if(el('send').disabled)return
  const text=input.value.trim()
  if(!sendMessage({type:'chat',channel,text})){hint('Нет связи. Повторите отправку.');return}
  pending={channel,value:input.value}
  updateInput()
  input.focus({preventScroll:true})
 }
 function receive(m,mine){
  if(m.type==='chatError'){
   pending=null
   hint(({slow:'Слишком часто. Попробуйте через секунду.',position:'Подождите, пока определится место.'})[m.reason]||'Введите текст сообщения.')
   updateInput();return
  }
  if(muted.has(m.ref))return
  if(mine&&pending){
   if(drafts[pending.channel]===pending.value){
    drafts[pending.channel]=''
    if(pending.channel===channel)input.value=''
   }
   pending=null
   cooldown=setTimeout(()=>{cooldown=null;updateInput()},1200)
   hint();updateInput()
  }
  const reading=panel.open&&channel===m.channel
  const entry={...m,mine,time:clock.format(new Date()),unread:!mine&&!reading}
  history.push(entry)
  if(history.length>50){
   const first=history.shift()
   if(panel.open&&first.channel===channel){
    log.firstElementChild?.remove()
    el('empty').hidden=!!log.children.length
   }
  }
  if(reading){
   const bottom=mine||log.scrollHeight-log.scrollTop-log.clientHeight<32
   el('empty').hidden=true
   log.append(line(entry))
   if(bottom)log.scrollTop=log.scrollHeight
  }
  unread()
  if(mine)return
  if(m.channel==='near')speak(m)
  if(!panel.open){
   const who=document.createElement('strong')
   who.textContent=(m.channel==='near'?'Рядом':'Лагерь')+' · '+m.name
   preview.replaceChildren(who,' '+m.text)
   preview.hidden=false
   clearTimeout(previewTimer)
   previewTimer=setTimeout(()=>preview.hidden=true,4500)
  }
 }
 function muteButton(player){
  const b=document.createElement('button')
  b.type='button';b.className='net-mute'
  function label(){
   const hidden=muted.has(player.ref)
   b.setAttribute('aria-pressed',String(hidden))
   b.title=(hidden?'Показывать сообщения':'Скрыть сообщения')+' · '+player.name
   b.setAttribute('aria-label',b.title)
   b.textContent=hidden?'Вернуть чат':'Скрыть чат'
  }
  b.onclick=()=>{
   if(!muted.delete(player.ref)){
    muted.add(player.ref);silence(player)
    for(let i=history.length-1;i>=0;i--)if(history[i].ref===player.ref)history.splice(i,1)
    preview.hidden=true;log.replaceChildren();unread()
   }
   label()
  }
  label()
  return b
 }
 function disconnect(keep=false){
  if(panel.open)panel.close()
  clearTimeout(previewTimer);clearTimeout(cooldown)
  pending=cooldown=null
  button.hidden=preview.hidden=true;preview.replaceChildren();log.replaceChildren()
  if(keep)return
  history.length=0;muted.clear()
  input.value=drafts.camp=drafts.near=''
  channel='camp';unread()
 }
 return {receive,disconnect,muteButton,enable(active){button.hidden=!active}}
}
