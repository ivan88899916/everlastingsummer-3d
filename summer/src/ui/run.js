const walkEyeHeight=1.66;let period=0,torch=false,party=false,epilogue=false
const variations=new Set()
const sceneObjects=[
 null,[22,9,'Яблоко на столе','Яблоко убрано'],[6,5.52,'Тумбочка закрыта','Ключи на тумбочке'],
 [56,11,'Дверь на полу','Дверь убрана'],[52,28,'Туман у корпуса','Лунный свет'],[2,28,'Танцплощадка без гирлянд','Гирлянды на деревьях']
]
function setSceneOption(code,on){
 if(!sceneObjects[code])return false
 if(on)variations.add(code);else variations.delete(code)
 forceShadow=true
 return true
}
function toggleSceneObject(){
 let p=camera.position,best=Infinity,code=0
 for(let i=1;i<sceneObjects.length;i++){
 let [view,r]=sceneObjects[i],a=places[view]
 const d=hypot(p.x-a.x,p.z-a.z)
 if(layer===a.layer&&d<r&&d<best){code=i;best=d}
 }
 if(!code)return 'Варианты есть у вожатой, в медпункте, убежище, у старого корпуса и на площади'
 const enabled=!variations.has(code)
 setSceneOption(code,enabled)
 if(code===4||code===5){epilogue=false;period=2;party=code===5}
 return sceneObjects[code][enabled?2:3]
}
function go(id){
 let p=typeof id==='number'?places[id]:places.find(p=>p.name===id)
 if(!p)return
 layer=p.layer;camera.position.set(p.x,height(p.x,p.z,p.feet||0)+walkEyeHeight,p.z);camera.rotation.set(p.pitch,p.yaw,0,'YXZ');forceShadow=true
}
let tour
async function main(){
 build()
 const start=new URLSearchParams(location.hash.slice(1))
 const slug=start.get('tour')
 if(slug && Object.hasOwn(tours,slug)){
   tour=startTour(tours[slug],{places,addItem({name,x,z,boxes}){
     named(name,()=>local(x,z,0,()=>{
       for(const [dx,y,dz,w,h,d,color] of boxes)box(dx,y,dz,w,h,d,parseInt(color.slice(1),16))
     },height(x,z)))
   }})
 }
 if(typeof loadWebArtwork==='function')await loadWebArtwork(ART)
 await initRender()
 await campCast.init({loader,camera,uni})
 snowSeason=start.get('season')!=='summer'
 const view=Number(start.get('view')),atTime=Number(start.get('time')??(snowSeason?1:0))
 period=[1,2,3].includes(atTime)?min(atTime,2):0;party=atTime===3;epilogue=atTime===4
 go(start.has('view')&&places[view]?view:defaultView)
 if(typeof restoreWalkView==='function')restoreWalkView(start)
 setSceneOption(Number(start.get('variant')),true)
 if(start.has('lights'))switchCircuit(start.get('lights')==='1')
 torch=start.get('torch')==='1'
 window.summer={get season(){return snowSeason?'winter':'summer'},walkEyeHeight,places,go,draw,switchCircuit,setSceneOption,get variations(){return [...variations]},set torch(v){torch=v},get torch(){return torch},camera,blocked,height,collisions,links,rooms,get stats(){return stats},set time(x){period=x===4?0:Math.min(x,2);party=x===3;epilogue=x===4},set quality(x){quality=x;fit()},get layer(){return layer}}
 Object.defineProperty(window.summer,'plaza',{get:()=>plazaLife?.snapshot()??null})
 if(typeof restoreWalkView==='function'||!location.search.includes('test'))play()
 else {draw(0);document.body.classList.add('ready');document.querySelector('.hud').hidden=true;document.querySelector('.walk-haze').hidden=true}
}
main().catch(e=>{
 console.error(e)
 if(typeof showWalkError==='function'){showWalkError();return}
 document.body.classList.add('ready')
 document.querySelector('main').textContent='Ошибка запуска 3D. '+e.message
})
