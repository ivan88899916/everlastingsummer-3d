import fs from 'node:fs'

const read=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8')
export const foliageFiles={sprays:'assets/textures/sprays.webp',understory:'assets/textures/understory.webp'}
export function inlineFoliage(){
 return Object.fromEntries(Object.entries(foliageFiles).map(([key,path])=>
  [key,'data:image/webp;base64,'+fs.readFileSync(path).toString('base64')]))
}

// Apply after the location pass has assembled its local tree species and lighting.
export function withFoliage(source){
 function replace(key,value){
  if(!source.includes(key))throw Error('Missing foliage hook: '+key)
  source=source.replace(key,()=>value)
 }
 replace('function bough(',read('branches.js')+'\nfunction originalBough(')
 replace('function crownVolume(', 'function originalVolume(')
 const detail='board(0,p[1],0,u*1.13,u,tone(white,gain*R(1.13,1.56)),pick([2,3,6]))'
 replace('()=>'+detail,'()=>{rand();rand()}')
 replace('if(cell==-10.)',read('spray.vert')+'\n if(cell==-10.)')
 replace('uniform sampler2D atlas,sprig;', 'uniform sampler2D atlas,sprig,sprays,understory;')
 replace("set('sprig',sprig)",`set('sprig',sprig)
 const [leaves,bushes]=await Promise.all([ART.sprays,ART.understory].map(url=>url&&loader.loadAsync(url)))
 set('sprays',leaves);set('understory',bushes)`)
 replace('vec4 samplePaint(float cell,vec2 coord){',`
 vec4 paintedLeaf(sampler2D sheet,float tile,vec2 coord){
  vec2 base=vec2(mod(tile,3.),1.-floor(tile/3.));
  vec4 leaf=texture2D(sheet,(base+mix(vec2(.006),vec2(.994),coord))/vec2(3.,2.));
  // Leave a little premultiplication at the fringe to avoid pale outlines.
  return vec4(leaf.rgb/mix(.47,1.,leaf.a),leaf.a);
 }
 vec4 samplePaint(float cell,vec2 coord){
  if(cell>=74.)cell-=66.;
  else if(cell>=71.)return paintedLeaf(understory,cell-71.,coord);
  else if(cell>=65.)return paintedLeaf(sprays,cell-65.,coord);`)
 replace('bool leaf=(id>=1.&&id<=15.)||id==64.;','bool leaf=(id>=1.&&id<=15.)||id>=64.;')
 replace('leaf&&abs(dot(normalize(V),n))','leaf&&id<65.&&abs(dot(normalize(V),n))')
 // Reduce the two sources of backlighting before the painted detail clips.
 // Tiles 65–73 are summer crowns and shrubs. Lilac blossoms start at 74.
 const side='float side=dot(n,sun);'
 replace(side,side+`
 bool summerCanopy=id>=65.&&id<74.&&!campSnow&&!winter&&!below&&night+evening<.01;`)
 const transmission='float translucent=pow(max(0.,dot(-V/dist,sun)),2.);'
 replace(transmission,transmission+'\n if(summerCanopy)translucent*=.27;')
 const tips='float litLeaf=smoothstep(.25,.53,col.g)*smoothstep(.17,.72,vT.y);'
 replace(tips,tips+'\n if(summerCanopy)litLeaf*=.39;')
 const output='gl_FragColor=vec4(result,1.);'
 replace(output,read('daylight.glsl')+'\n '+output)
 // Keep lilac blossoms, autumn leaves and snowy city foliage on their own atlas.
 replace('leafyEdges(r,depth,h,phase,tint,tex)','hedgeEdges(r,depth,h,phase,tint)')
 replace("if(typeof snowBranch==='function')snowBranch(x,y,z,w,h)\n let a=rand()*PI",`
 snowBranch(x,y,z,w,h)
 if(!layer&&(tex<=6||tex===8||tex===9||tex===12||tex===13))return plantedSpray(x,y,z,w,h,tex,tint)
 let a=rand()*PI`)
 replace("if(typeof snowBranch==='function')snowBranch(...p,w,w*.64)",`
 snowBranch(...p,w,w*.64)
 if(!layer){
  rand();rand()
  if(skipCrown)return
  const center=xyz(p)
  return dress(leafSeed(center),()=>{
   spray(center,w*1.14,w*.76,gain,true)
   spray(add(center,[cos(a)*w*.21,w*.14,sin(a)*w*.21]),w*.72,w*.51,gain*1.08,true)
  },lod)
 }`)
 replace('if(m<=0||(m>15&&m!==64))continue','if(m<=0||(m>15&&m<64))continue')
 // Keep the foot of the meadow cards on the slope. Mark ferns with a
 // distinct tint, retaining the eight original sets of random samples.
 replace('let a=i*TAU/8,d=size*R(.45,.8),h=size*R(.178,.406)',`
 if(!layer){
  rand();rand();rand()
  if(i<3)local(0,0,i*PI/3,()=>board(0,size*.19,0,size*1.03,size*.58,0xb6dad2,7))
  continue
 }
 let a=i*TAU/8,d=size*R(.45,.8),h=size*R(.178,.406)`)
 replace('size*1.45,size*.66,0xffffff,flower?15:7','size*1.02,size*.72,0xffffff,flower?15:7')
 replace('size*1.2,size*.62,0xffffff,7','size*.92,size*.67,0xffffff,7')
 replace('if(cell==64.)return texture2D(sprig,coord);',`
 if(cell==7.||cell==15.){
  float tile=cell==15.?5.:(vC.r<.8?4.:3.);
  return paintedLeaf(understory,tile,coord);
 }
 if(cell==1.||cell==2.||cell==3.||cell==6.){
  return paintedLeaf(understory,mod(cell,3.),coord)*vec4(.57,.67,.69,1.);
 }
 if(cell==64.)return texture2D(sprig,coord);`)
 replace('vec3 foliage=samplePaint(2.,frond).rgb*.512+samplePaint(3.,tip).rgb*.583;',`
 vec3 foliage=paintedLeaf(understory,0.,frond).rgb*.366+paintedLeaf(understory,0.,tip).rgb*.414;`)
 replace('if(id==64.&&treeLight>.33)cap*=.32;', 'if((id==64.||(id>=68.&&id<71.))&&treeLight>.33)cap*=.32;')
 replace('if(id==64.&&treeLight>.33)needles=', 'if((id==64.||(id>=68.&&id<71.))&&treeLight>.33)needles=')
 return source
}
