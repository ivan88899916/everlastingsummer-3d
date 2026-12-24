import {sceneSource} from '../src/modules.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
export const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n')
export const zones=[[185,78,44],[265,34,42],[105,215,44],[63,174,40],[176,101,28],[101,167,34]]
const extensions=[]
for(const name of ['alley','stage','extra','wash']){
 if(process.env.TRIAL&&process.env.TRIAL!==name)continue
 extensions.push((await import('./'+name+'.mjs'))[name])
}
export function scene(offline=false){
 let src=sceneSource(offline)
 const change=(from,to)=>{if(!src.includes(from))throw Error('Missing '+from);src=src.replace(from,()=>to)}
 change('function face(A,B,C,D,col,mat=0,uv=null){','function face(A,B,C,D,col,mat=0,uv=null){if(skipCrown)return;')
 change('function tree(x,z,kind=',read('environment/pines.js')+'\nfunction tree(x,z,kind=')
 change('tube([0,-.25,0],[lean,high,0]',`const site=shoreTree?0:pineSite(p[0],p[2])
 if(site){pilotTree(site,p[0],p[2],r,simple);skipCrown=true}
 tube([0,-.25,0],[lean,high,0]`)
 change('},y)\n}\nconst seededTree','skipCrown=false\n },y)\n}\nconst seededTree')
 change('h*=shrubScale(u,v,h)',`h*=shrubScale(u,v,h)
 const open=clamp((10-hypot(u-98,v-223))*.23,0,1)
 h*=1-open*.74;w*=1-open*.38`)
 change('z=-j*1.219+R(-.532,.735)','z=-j*1.219+R(-.532,.735);if(id===50&&j===2){x=-2.86;z=-3.51}')
 change('tube(base,top,R(.178,.387),id===50?',`let trunkRadius=R(.178,.387)
 if(id===50){
 local(x,z,j*2.4,()=>pilotTree(3,u,v,trunkRadius),y)
 skipCrown=true
 }
 tube(base,top,trunkRadius,id===50?`)
 change('shrub(x,z,R(1.456,2.766),R(.661,1.756),3,y)','skipCrown=false;shrub(x,z,R(1.456,2.766)*(id===50?.66:1),R(.661,1.756)*(id===50?.32:1),3,y)')
 // Keep the planting pattern elsewhere stable when three hand-placed
 // pines move aside at the new fork. Spacing uses their initial positions.
 change('for(let j=0;j<12;j++)grass(R(-4.922',`if(i<2){
 const mark=(t,x,z)=>{const [u,,v]=xyz([x,0,z]);seededTree.set(t,[u,v])}
 mark(trees.at(-2),-4.545,-3.97)
 mark(trees.at(-1),i===0?-5.653:-3.778,4.357)
 }
 for(let j=0;j<12;j++)grass(R(-4.922`)
 change('const transplants=[]','const transplants=[];for(const t of trees){const p=seededTree.get(t);if(p){transplants.push([t,...t]);t[0]=p[0];t[1]=p[1]}}')
 change('if(m<=0||m>15)continue','if(m<=0||(m>15&&m!==64))continue')
 // Two low boughs at the outer margins close gaps where the new
 // residential layout changed the distribution of understory trees.
 change(' keepFoliageOutside()',` if(!globalThis.skipTrees)dress(12604,()=>{
 for(const [x,z,y,d] of [[133.7,104.7,2.32,.48],[164.7,81.,4.16,.9]]){
 tube([x,y+.16,z],[x-.13,y,z+d],.061,0x725738,.018,4,-5,false)
 crown(x-.13,y+.11,z+d,3.58,2.15,3,.887)
 }
 },0)
 keepFoliageOutside()`)
 if(offline){for(const edit of extensions)edit(change,true);return src}
 change('atlas.anisotropy=4',`atlas.anisotropy=4
 const [bakeMap,sprig]=await Promise.all([ART.baked,ART.sprig].map(url=>loader.loadAsync(url)))
 set('sprig',sprig)
 bakeMap.flipY=false; bakeMap.needsUpdate=true
 set('bakedLight',bakeMap)`)
 change('uniform sampler2D atlas;', 'uniform sampler2D atlas,sprig;')
 change('vec2 offset=vec2(mod(cell,8.)','if(cell==64.)return texture2D(sprig,coord);\n vec2 offset=vec2(mod(cell,8.)')
 change('if(cell>=1.&&cell<=15.)','if((cell>=1.&&cell<=15.)||cell==64.)')
 change('}else if(id==-2.||id==-5.||id==-12.){',`}else if(id==-23.){
 // Long warm fissures and silver lichen follow the height of the pine.
 vec2 g=vec2(uv.x*1.3+.03*sin(uv.y*2.)+brush*.081,uv.y*.091);
 float split=grit(g).r*.62+grit(g*2.83).g*.38;
 float silver=smoothstep(.58,.7,split)+smoothstep(.694,.787,.34*b.r+.66*c.r)*(1.-smoothstep(.44,3.,vP.y));
 col=mix(col,vec3(.776,.56,.34),.8*smoothstep(3.1,9.8,vP.y));
 col*=.73+.56*smoothstep(.33,.57,split)+brush*.66;
 col+=vec3(.32,.36,.295)*silver;
 }else if(id==-2.||id==-5.||id==-12.){`)
 change('bool leaf=id>=1.&&id<=15.;','bool leaf=(id>=1.&&id<=15.)||id==64.;')
 change('leaf&&abs(dot(normalize(V),n))<.132','leaf&&abs(dot(normalize(V),n))<(id==64.?.31:.132)')
 change('if(epilogue)c=distantCity(c,v);',`if(epilogue)c=distantCity(c,v);
 if(!winter){
 float lane=1.-smoothstep(5.,21.,length(cameraPosition.xz-vec2(193.,80.)));
 c=mix(c,vec3(.483,.825,1.),lane*.66);
 dusk=mix(dusk,vec3(.127,.148,.248),smoothstep(.213,.68,h)*lane*.82);
 float theatre=1.-smoothstep(6.,18.,length(cameraPosition.xz-vec2(266.,35.)));
 if(theatre>.0&&night>.0){
 moon+=vec3(.091,.201,.316)*theatre*(.27+.49*cloud);
 }
 }`)
 change('float w=abs(vT.y-.5);',`float w=abs(vT.y-.5);
 if(vP.x>85.&&vP.x<119.&&vP.z>199.&&vP.z<242.&&w>.42+.063*b.r+.035*c.g)discard;`)
 change('uniform sampler2D paint,depthSun,canopy,switches;','uniform sampler2D bakedLight;\nuniform sampler2D paint,depthSun,canopy,switches;')
 change('float key=sunlit*light;',read('environment/light.glsl').replace('/*ZONES*/',zones.map(([x,z,w],i)=>'vec2 zone'+i+'=(vP.xz-vec2('+x+'.,'+z+'.))/'+w+'.;').join('\n')))
 change('vec3 result=mix(mix(day,sunset,evening),nightCol,night);',`vec3 result=mix(mix(day,sunset,evening),nightCol,night);
 vec3 originalPaint=result;`)
 change('if(winter){\n if(leaf)result+=.312*col;',read('environment/tone.glsl')+'\n if(winter){\n if(leaf)result+=.312*col;')
 // Close views surrounded by woodland need less distant detail. Fade
 // the culling radius back to the camp defaults on the way out.
 change('let renew=layer!==1',`let grove=0
 if(touchScreen&&!layer){
 for(const [x,z,width] of ${JSON.stringify(zones)})
 grove=max(grove,clamp((.62-hypot(p.x-x,p.z-z)/width)*4))
 }
 const ranges=[quality===0?124-36*grove:203-48*grove,quality===0?24-4*grove:52-9*grove,quality===0?15:32-6*grove,quality===0?38-4*grove:72-11*grove]
 let renew=layer!==1`)
 change('[quality===0?124:203,quality===0?24:52,quality===0?15:32,quality===0?38:72][g.lod]','ranges[g.lod]')
 change('const distance=d*(quality===0?1.63:quality===2?.731:1)','const distance=d*(quality===0?1.63:quality===2?.731:1)*(1+.16*grove)')
 change('go(places[view]?view:0)','go(start.has("view")&&places[view]?view:13)')
 for(const edit of extensions)edit(change,false)
 return src
}
export function model(){
 return Function('authoring',scene(true)+'\nbuild();return {chunks,ground,places,rooms,trees,blocked,height,collisions,step,walkingRoute}')()
}
