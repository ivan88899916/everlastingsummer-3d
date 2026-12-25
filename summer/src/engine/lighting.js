// Local circuits share a single 256-byte row. Geometry and shadow maps stay unchanged.
const circuits=[null]
const doorRadius=2.56
const litEntrances=[],roomWindows=new Map()
let lightingRow
const roomThemes={'Столовая':2,'Библиотека':3,'Медпункт':4,'Музкружок':5,'Клубы':6,'Подсобка кружков':6,'Икарус № 410':7,'Старый корпус':8}
function circuitAt(x,z,pad=.86){
 return circuits.findIndex(r=>r&&inside(r,x,z,pad))
}
function nearestCircuit(){
 if(layer===1)return 1
 if(layer!==0)return 0
 const p=camera.position
 let pick=0,best=9.3
 for(let i=2;i<circuits.length;i++){
 let r=circuits[i],x=p.x-r.x,z=p.z-r.z
 let d=hypot(max(0,abs(x*r.c-z*r.s)-r.w),max(0,abs(x*r.s+z*r.c)-r.d))
 if(d<best){best=d;pick=i}
 }
 return pick
}
function switchCircuit(enabled){
 const id=nearestCircuit()
 if(!id)return null
 const data=lightingRow.image.data
 data[id]=enabled==null?(data[id]?0:255):(enabled?255:0)
 lightingRow.needsUpdate=true
 return {label:id===1?'Подземелье':circuits[id].label,on:data[id]>0}
}
function prepareLights(){
 const data=new Uint8Array(256).fill(255)
 circuits.push(null) // The refuge and shaft are on a separate supply.
 for(const r of rooms){
 if(r.layer!==0||['forest_day','lake_shore_day'].includes(r.sound))continue
 if(!lights.some(l=>l[4]===0&&l[5]&&inside(r,l[0],l[2],.86)))continue
 let i=circuits.push(r)-1
 const dark=['Библиотека','Домик Лены и Мику','Икарус № 410','Эстрада','Старый корпус'].includes(r.label)
 if(dark||r.label.startsWith('Домик №')&&i%3===1&&r.label!=='Домик № 6')data[i]=0
 }
 lightingRow=new T.DataTexture(data,256,1,T.RedFormat)
 lightingRow.needsUpdate=true
 set('switches',lightingRow)
 set('roomKind',0);set('lightsOn',1)
 set('roomBounds',new T.Vector4());set('roomAxes',new T.Vector2());set('roomBlend',0)
 // Each double door contributes one centre, including side entries. Ignore
 // the camp gates, the underground doors and non-building sound zones.
 for(const g of chunks.values()){
 const h=g.hinge
 if(g.layer!==0||!h||h.radius||h.angle<=0)continue
 const room=rooms.find(r=>r.layer===0&&inside(r,h.x,h.z,.12)&&!inside(r,h.x,h.z,-.12))
 if(room)litEntrances.push({room,x:h.x,z:h.z})
 }
 for(const room of rooms)if(room.layer===0){
 roomWindows.set(room,panes.filter(o=>o.layer===0&&inside(room,o.p[0],o.p[2],.18)))
 }
 for(const source of lights){
 const [x,y,z,r,l,bulb]=source
 source.circuit=l===1?1:l===0&&bulb?max(0,circuitAt(x,z)):0
 }
 for(const g of chunks.values()){
 if(g.layer===2)continue
 for(let j=0;j<g.vertices;j++){
 if(g.m[j]!==-9&&g.m[j]!==-14)continue
 const id=g.layer===1?1:max(0,circuitAt(g.p[j*3],g.p[j*3+2]))
 if(g.m[j]===-9)g.uv[j*2]=round((id+.5)*65535/256)
 else g.c[j*3]=round((id+.5)*16383.75/256)
 }
 }
}
function lightLevel(i){return lightingRow.image.data[i]/255}
function lightingRoomAt(p){
 if(layer!==0)return null
 const here=rooms.find(r=>r.layer===0&&inside(r,p.x,p.z)&&(!snowSeason||r.sound!=='lake_shore_day')&&r.sound!=='forest_day'&&r.sound!=='camp_center_day')
 if(here){set('roomBlend',1);return here}
 // Reach full lighting before the first hinge movement. Distance rather
 // than elapsed time keeps fast runs, reversals and map jumps consistent.
 let nearest=null,best=doorRadius+1.8
 for(const entry of litEntrances){
 const d=hypot(p.x-entry.x,p.z-entry.z)
 if(d<best){best=d;nearest=entry.room}
 }
 set('roomBlend',easeBank((doorRadius+1.8-best)/1.6))
 return nearest
}
function roomTheme(room){
 let kind=room?(roomThemes[room.label]||1):0
 if(room){
 uni.roomAxes.value.set(room.c,room.s)
 uni.roomBounds.value.set(room.x,room.z,room.w,room.d)
 }
 set('roomKind',kind)
 set('lightsOn',layer===1?lightLevel(1):room?lightLevel(max(0,circuits.indexOf(room))):1)
}

