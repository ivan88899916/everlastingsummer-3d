import {company} from './cast.js'
import {assign,presets,roster} from './roster.js'
import {gallery} from './gallery.js'

export function makeCast(sheets){
 let env,group,people,menu,ids=presets[0][1].slice(),slot=2
 async function init(context){
  const models=Object.fromEntries(await Promise.all(Object.entries(sheets).map(async ([key,url])=>
   [key,await context.loader.loadAsync(url)])))
  env={...context,models}
 }
 function dress(){
  if(!people)return
  for(const p of people)if(p.lookId!==ids[p.i])assign(p,ids[p.i])
  group.reset()
 }
 function create(parent,actors){
  people=actors;group=company(env,parent);dress()
  return group
 }
 function controls({hud,showHelp,resetInput,syncFrames,visit}){
  const panel=document.createElement('div')
  panel.id='actor-skip';panel.hidden=true
  panel.innerHTML=`<button title="Предыдущий персонаж ([)">‹</button><button class="who" title="Персонажи (J)"></button>
   <button title="Следующий персонаж (])">›</button><button title="Скрыть выбор персонажей">×</button>`
  hud.append(panel)
  const [prev,who,next,close]=panel.children
  const pose=document.createElement('button')
  pose.className='pose'
  close.before(pose)
  function label(){
   pose.hidden=slot!==2&&slot!==3
   pose.textContent=people?.[slot]?.rise?'Сесть':'Встать'
  }
  pose.onclick=()=>{
   if(!people)return
   people[slot].rise=!people[slot].rise
   label();syncFrames(true)
  }
  function apply(nextIds,i,all,cycle){
   ids=nextIds;slot=i;dress()
   who.textContent=roster[ids[slot]].name
   panel.hidden=false;label()
   if(!cycle)visit(slot)
   syncFrames(true)
  }
  menu=gallery(env.models,()=>ids,apply)
  menu.dialog.onclose=()=>syncFrames(true)
  function open(){
   showHelp(false);resetInput()
   if(document.pointerLockElement)document.exitPointerLock()
   hud.classList.remove('hidden')
   menu.show(slot);syncFrames()
  }
  prev.onclick=()=>menu.cycle(-1);next.onclick=()=>menu.cycle(1)
  who.onclick=open;close.onclick=()=>panel.hidden=true
  return {open,cycle:menu.cycle,preview(){apply(ids,slot)}}
 }
 return {init,company:create,controls,get open(){return !!menu?.dialog.open}}
}
