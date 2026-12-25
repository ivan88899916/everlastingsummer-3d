function build(){
 named('Рельеф',land);named('Дорожки',roads);named('Ворота',gateway);named('Площадь',square)
 if(typeof homes==='function')named('Домики',homes)
 if(typeof campus==='function')named('Территория',campus)
 if(typeof shoreSide==='function')named('Берег',shoreSide)
 if(typeof outskirts==='function')named('За оградой',outskirts)
 if(typeof underground==='function')named('Подземелье',underground)
 if(typeof prologue==='function')named('Город',prologue)
 layer=0
 // Extra views are appended so saved links to the main locations stay stable.
 at(636,68,.38,()=>spot('Зрительный ряд',.041,12.412,0,.204,.249,'Лагерь','ext_stage_big_night'))
 at(246,283,-1.69,()=>spot('Вид на шоссе',-2.951,17.298,-6.734,39.192,.048,'Лагерь','ext_no_bus'))
 at(166,606,-.204,()=>{spot('Галерея старого корпуса',12.219,-3.18,12.386,-9.944,-.072,'Лес');places.at(-1).feet=3.465})
 coachPlace(()=>spot('Передние места Икаруса',1.196,0,5.957,0,-.207,'Комнаты','int_bus'))
 named('Шоссе',westRoad)
 inCove(()=>spot('Тропа к пляжу',-8.93,-34.41,-5.148,-27.6,.02,'Берег'))
 named('Лесное озеро',forestPool)
 boundaries()
 named('Дорожки',prepareGardens)
 if(!globalThis.skipTrees)named('Растительность',()=>{vegetation();forestEdges();gardenDetail();inletWood()})
 named('Территория',()=>dress(21148,()=>at(416,270,-.176,()=>local(-1.341,3.415,0,showers)),0))
 named('Парк',campGardens)
 onPlaza(()=>spot('Пролесок у пристани',wharfTrail(52.1),52.1,-1.02,58.4,-.084,'Берег'))
 spot('Лесное озеро',...lakeTrail.at(-1),poolX-6.12,poolZ-2.112,-.024,'Лес')
 keepFoliageOutside()
 for(let r of [...floors,...collisions]){
 const d=hypot(r.w,r.d)+.5
 for(let i=floor((r.x-d)/4);i<=floor((r.x+d)/4);i++)
 for(let j=floor((r.z-d)/4);j<=floor((r.z+d)/4);j++){
 let k=r.layer*1e6+i*1000+j,a=sectors.get(k)
 if(!a)sectors.set(k,a={solid:[],floor:[]})
 a[r.end==null?'solid':'floor'].push(r)
 }
 }
}
const sectors=new Map(),emptySector={solid:[],floor:[]}
function sector(x,z){return sectors.get(layer*1e6+floor(x/4)*1000+floor(z/4))||emptySector}
function height(x,z,feet=0){
 let h=layer===0?max(-.98,ground(x,z)):0
 for(let f of sector(x,z).floor)if(f.layer===layer&&min(f.y,f.end)<feet+2.18&&inside(f,x,z,.025))h=max(h,mix(f.y,f.end,clamp(((x-f.x)*f.s+(z-f.z)*f.c)/f.d*.5+.5)))
 return h
}
function blocked(x,z,h=height(x,z),r=.238){
 if(!layer&&(x<-37||x>488||z<-10||z>293||h<-.81))return true
 if(!layer&&typeof snowSeason!=='undefined'&&snowSeason&&snowSolids.some(a=>inside(a,x,z,r)))return true
 if(!layer&&danceActive()&&danceSolids.some(a=>inside(a,x,z,r)))return true
 for(let a of sector(x,z).solid)if(layer===a.layer&&a.h>h+.26&&a.b<h+1.66&&inside(a,x,z,r))return true
 return false
}
function tryStep(x,z,feet){
 let y=height(x,z,feet)
 return y-feet>.318||blocked(x,z,y)?null:y
}
function step(p,dx,dz,y){
 let n=max(1,Math.ceil(hypot(dx,dz)/(layer?.089:walkingIncrement)))
 for(let i=0;i<n;i++){
 // At a bend in a boardwalk both endpoints may be on the planks while
 // the X-only probe lies over water. Try the real step before sliding.
 if(!layer&&dx&&dz){
 let u=p.x+dx/n,v=p.z+dz/n,h=tryStep(u,v,y)
 if(h!=null){p.x=u;p.z=v;y=h;continue}
 }
 let a=tryStep(p.x+dx/n,p.z,y)
 if(a!=null){p.x+=dx/n;y=a}
 let b=tryStep(p.x,p.z+dz/n,y)
 if(b!=null){p.z+=dz/n;y=b}
 }
 return y
}


// Each plant card has its own vertices. Move complete cards clear of walls and
// roofs, before the shared geometry is packed for the GPU or exported to GLB.
function keepFoliageOutside(){
 const grid=new Map()
 for(let r of rooms){
 if(['lake_shore_day','forest_day','camp_center_day'].includes(r.sound))continue
 let far=hypot(r.w,r.d)+9.6
 for(let x=floor((r.x-far)/16);x<=floor((r.x+far)/16);x++)
 for(let z=floor((r.z-far)/16);z<=floor((r.z+far)/16);z++){
 let k=r.layer*1e6+x*1000+z
 if(!grid.has(k))grid.set(k,[])
 grid.get(k).push(r)
 }
 }
 for(let g of chunks.values()){
 if(g.hinge||g.layer===1)continue
 let P=g.p,I=g.i,n=g.elements||I.length
 for(let i=0;i<n;){
 let j=I[i],four=i+3<n&&I[i+3]===j,m=g.m[j]
 i+=four?6:3
 if(m<=0||m>15)continue
 let v=j*3,end=v+(four?12:9)
 if(four&&g.layer===0){
 if(m!==7&&m!==15)trimWalk(P,v)
 clearPromenade(P,v)
 }
 let roomsHere=grid.get(g.layer*1e6+floor(P[v]/16)*1000+floor(P[v+2]/16))
 if(!roomsHere)continue
 let shifted=false,highest=0
 // Moving the card away from a later room may put it over an earlier one.
 for(let pass=0;pass===0||pass===1&&shifted&&roomsHere.length>1;pass++)
 for(let r of roomsHere){
 let top=r.base+(r.label==='Старый корпус'?9.875:r.label.startsWith('Домик')?r.w>3?6.01:4.035:r.layer===2?3.22:4.223)
 let bottom=r.base+(r.label.startsWith('Домик')?.567:r.layer===2?-.08:.041)
 let l=1e4,a=-1e4,b=1e4,f=-1e4,y=1e4,h=-1e4
 for(let k=v;k<end;k+=3){
 let x=P[k]-r.x,z=P[k+2]-r.z
 let u=x*r.c-z*r.s,t=x*r.s+z*r.c
 l=min(l,u);a=max(a,u);b=min(b,t);f=max(f,t)
 y=min(y,P[k+1]);h=max(h,P[k+1])
 }
 if(l>=r.w||a<=-r.w||b>=r.d||f<=-r.d||h<=bottom||y>=top)continue
 let u=a+l>0?r.w-l+.037:-r.w-a-.037
 let z=f+b>0?r.d-b+.037:-r.d-f-.037
 let lift=top-y+.081
 if(abs(u)>abs(z))u=0;else z=0
 // A crown spanning the gap between two cabins cannot be pushed back
 // through the first wall. Keep the whole card above both roofs instead.
 if(shifted&&m!==7&&m!==15){u=z=0;lift=max(top,highest)-y+.081}
 else if(abs(u)+abs(z)<lift||m===7||m===15)lift=0;else u=z=0
 shifted=true;highest=max(highest,top)
 let dx=u*r.c+z*r.s,dz=-u*r.s+z*r.c
 for(let k=v;k<end;k+=3){P[k]+=dx;P[k+1]+=lift;P[k+2]+=dz}
 }
 }
 }
}
