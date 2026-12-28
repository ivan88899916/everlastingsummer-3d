import {scene} from '../summer/locations/scene.mjs'
import {withFoliage} from '../summer/trees/foliage.mjs'
import assert from 'node:assert/strict'

// Exercise the packed geometry used by the game, including location-specific edits.
function generate(code){
 const builder=code.split("const canvas=document.querySelector('canvas')")[0]
 return Function('authoring',builder+`
 build()
 return {seed,trees,collisions,places,rooms,chunks,snowBranches,inside,plazaFrame}
 `)()
}
const source=scene()
const original=generate(source)
const next=generate(withFoliage(source))
for(const key of ['seed','trees','collisions','places','snowBranches'])assert.deepEqual(next[key],original[key],key)
const indoor=next.rooms.filter(r=>!r.layer&&!['forest_day','lake_shore_day','camp_center_day'].includes(r.sound))
const tiles=Array(11).fill(0),hits={}
for(const g of next.chunks.values()){
 if(g.layer)continue
 for(let i=0;i<g.vertices;i++){
  if(g.m[i]<65)continue
  const k=3*i
  const x=g.p[k],y=g.p[k+1],z=g.p[k+2]
  assert.ok(Number.isFinite(x+y+z)&&g.n[k]!==0&&g.n[k+1]>0)
  tiles[g.m[i]-65]++
  const [u,v]=next.plazaFrame(x,z)
  if(Math.abs(u)<10.17&&v>-3.5&&v<32.178&&y>.11&&y<1.78)hits.plaza=(hits.plaza||0)+1
  for(const room of indoor){
   if(!next.inside(room,x,z,-.03))continue
   const top=room.label==='Старый корпус'?9.875:room.label.startsWith('Домик')?(room.w>3?6.01:4.035):4.223
   if(y>room.base+(room.label.startsWith('Домик')?.567:.08)&&y<room.base+top)hits[room.label]=(hits[room.label]||0)+1
  }
 }
}
console.log(next.trees.length,'trees,',next.collisions.length,'obstacles, sprites per tile',tiles.map(n=>n/4),hits)
assert.ok(tiles.every(n=>n>0&&n%4===0))
assert.deepEqual(hits,{})
