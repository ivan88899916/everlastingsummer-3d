// Apply location-specific changes after the environment pass.
export const trial=process.env.TRIAL || ''
if(trial&&!/^[a-z]+$/.test(trial))throw Error('Bad trial name')
delete process.env.TRIAL
const previous=await import('../environment/scene.mjs')
export const read=previous.read
const edits=[]
for(const key of ['arrival','sports','central','coast','deep','light']){
 if(trial&&trial!==key&&key!=='light')continue
 edits.push((await import('./'+key+'.mjs'))[key])
}
const release=[]
if(!trial)for(const key of ['plots','square','bronze','venues']){
 release.push((await import('./'+key+'.mjs'))[key])
}
export function scene(offline=false,preview=false){
 let src=previous.scene(offline)
 const change=(from,to)=>{
 if(!src.includes(from))throw Error('Missing '+from)
 src=src.replace(from,()=>to)
 }
 if(!offline)change('go(start.has("view")&&places[view]?view:13)','go(start.has("view")&&places[view]?view:0)')
 for(const edit of edits)edit(change,offline)
 if(!preview)for(const edit of release)edit(change,offline)
 return src
}
export function model(){
 return Function('authoring',scene(true)+'\nbuild();return {chunks,ground,places,rooms,trees,blocked,height,collisions,step,walkingRoute}')()
}
