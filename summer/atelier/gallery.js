import {presets,roster,swap} from './roster.js'
import {portrait} from './cast.js'

const css=`
#casting{box-sizing:border-box;position:fixed;inset:0;max-width:none;width:min(94vw,820px);max-height:93dvh;margin:auto;overflow:auto;overscroll-behavior:contain;padding:clamp(14px,2.5vw,28px);border:1px solid #fffcde55;background:#102f3c;color:#fff6e1;border-radius:24px;box-shadow:0 20px 80px #091b2b70;font:500 15px/1.35 Onest,system-ui,sans-serif;user-select:none}
#casting::backdrop{background:#06182598;backdrop-filter:blur(5px)}
#casting *{box-sizing:border-box}
#casting button,#actor-skip button{position:static;display:flex;align-items:center;justify-content:center;gap:4px;border:0;border-radius:13px;background:#214553;font:inherit;color:inherit;pointer-events:auto;cursor:pointer;height:auto;width:auto;min-height:36px;padding:6px;white-space:normal;touch-action:manipulation}
#casting button:hover,#actor-skip button:hover{background:#386175}
#casting button[aria-pressed=true],#casting .accept,#actor-skip .who{background:#ffe286;color:#163441}
#casting button:focus-visible,#actor-skip button:focus-visible{outline:2px solid white;outline-offset:1px}
#casting .castline{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#casting strong{font-size:clamp(19px,3vw,26px);font-weight:670;margin-right:auto}
#casting .quit{font-size:22px;width:38px;border-radius:50%}
#casting .caststep{margin:15px 0 9px;color:#bad7d9;font-size:14px}
#casting .roles,#casting .choices-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px}
#casting .roles button,#casting .choices-grid button{flex-direction:column;font-size:13px;text-align:center;line-height:1.15}
#casting .roles small{opacity:.76;font-size:11px}
#casting .choices-grid{grid-template-columns:repeat(7,minmax(0,1fr));margin-bottom:18px}
#casting canvas{position:static;display:block;pointer-events:none;width:min(100%,10.2vh,78px);height:auto;aspect-ratio:1}
#casting .castline button:not(.quit){padding:8px 14px;border-radius:24px}
#casting .accept{margin-left:auto;font-weight:660}
#actor-skip{position:fixed;bottom:max(24px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:4px;align-items:center;pointer-events:auto;background:#102f3ce8;border-radius:40px;padding:5px;color:#fff6e1;font:600 15px/1.23 system-ui,sans-serif;z-index:6}
#actor-skip[hidden],.hud.hidden #actor-skip,.hud.locked #actor-skip{display:none}
#actor-skip button{border-radius:28px;font-size:23px;min-width:40px;height:40px;line-height:1}
#actor-skip .who{font-size:14px;min-width:100px;max-width:165px;padding:0 12px}
#actor-skip .pose{font-size:14px;padding:0 10px}
#actor-skip button[hidden]{display:none}
@media(max-width:400px){#actor-skip .who{width:98px;padding:0 3px;font-size:12px}#actor-skip button{min-width:32px}}
@media(max-width:640px){
 #casting .choices-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
 #casting .roles{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
 #casting .choices-grid button,#casting .roles button{font-size:12px;padding:5px 2px;overflow-wrap:anywhere}
 #casting .castline button:not(.quit){padding:8px 11px;font-size:13px}
 #casting .accept{width:100%}#casting .caststep{font-size:13px}
 #actor-skip{bottom:max(74px,env(safe-area-inset-bottom))}
}
`
export function gallery(models,read,apply,studio=false){
 const style=document.createElement('style')
 style.textContent=css;document.head.append(style)
 const dialog=document.createElement('dialog')
 dialog.id='casting';dialog.setAttribute('aria-label','Персонажи')
 dialog.innerHTML=`<div class="castline"><strong>Персонажи</strong><button class="quit" aria-label="Закрыть">×</button></div>
 <div class="caststep">1 · Выберите место в отряде</div>
 <div class="roles"></div>
 <div class="caststep">2 · Нажмите на портрет, чтобы сменить героя</div>
 <div class="choices-grid"></div>
 <div class="castline sets"><button class="accept">${studio?'Показать':'К героям на площадь'}</button></div>`
 document.body.append(dialog)
 const find=s=>dialog.querySelector(s)
 const btn=()=>document.createElement('button')
 let slot=0
 function select(ids,group=false){
  dialog.close()
  apply(ids,slot,group)
 }
 const roles=Array.from({length:6},(_,i)=>{
  const b=btn()
  b.onclick=()=>show(i)
  find('.roles').append(b)
  return b
 })
 let cards
 function makeCard({name,id}){
  const b=btn()
  b.dataset.actor=id
  b.innerHTML='<canvas width="160" height="160"></canvas><span>'+name+'</span>'
  portrait(b.firstChild,models,id)
  b.onclick=()=>select(swap(read(),slot,id))
  find('.choices-grid').append(b)
  return b
 }
 for(const [title,ids] of presets){
  const b=btn()
  b.textContent=title;b.title=ids.map(k=>roster[k].name).join(', ')
  b.onclick=()=>select(ids.slice(),true)
  find('.accept').before(b)
 }
 find('.accept').onclick=()=>select(read())
 find('.quit').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{e.stopPropagation();if(e.code==='KeyJ')dialog.close()}
 function show(index=slot){
  cards??=roster.map(makeCard)
  slot=index
  const ids=read()
  roles.forEach((b,i)=>{
   const label=studio?'Место '+(i+1):['Прогулка','Прогулка','Альбом','Лавочка','Мяч','Мяч'][i]
   b.innerHTML='<small>'+label+'</small>'+roster[ids[i]].name
   b.setAttribute('aria-pressed',String(slot===i))
  })
  cards.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===ids[slot])))
  if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
 }
 function cycle(delta,index=slot){
  const ids=read()
  slot=index
  const id=(ids[slot]+delta+roster.length)%roster.length
  apply(swap(ids,slot,id),slot,false,true)
 }
 return {show,cycle,dialog}
}
