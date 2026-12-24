import * as T from 'three'
import {tailor} from './tailor.js'
import {outfit} from './roster.js'
import {locks} from './hair.js'

// Crop limits and horizontal neck pivots, in pixels. The profile pivot sits
// at the ear, not halfway between a projecting visor and the back of the hair.
export const faces=[
 ['boys',2,301,[5,330,657,982,1298,1619],[168,473,803,1153,1454]],
 ['girls',9,303,[8,326,654,969,1298,1619],[166,476,799,1156,1456]],
 ['girls',332,625,[9,323,645,967,1293,1619],[165,476,800,1152,1455]],
 ['boys',323,623,[8,323,647,963,1296,1619],[165,478,800,1153,1456]],
 ['boys',643,951,[9,324,651,967,1294,1619],[164,477,803,1155,1456]],
 ['girls',645,954,[9,311,644,976,1300,1619],[164,476,812,1147,1456]],
 // Optional last two values are skull height and chin line. Exclude hats,
 // projecting tufts and hanging hair from the head-to-body scale.
 ['friends',5,286,[4,345,656,945,1274,1619],[183,494,795,1132,1444],242,275],
 ['friends',292,597,[4,347,653,950,1273,1619],[182,486,794,1127,1442],234,582],
 ['friends',618,963,[0,356,656,949,1248,1619],[181,486,794,1126,1442],246,871],
 ['club',1,297,[7,356,678,980,1290,1619],[185,500,805,1129,1440],269,275],
 ['club',321,596,[2,361,675,966,1271,1619],[184,500,808,1122,1437],249,583],
 ['club',600,948,[5,346,660,963,1268,1619],[185,493,806,1122,1436],264,922],
 ['camp',0,287,[5,349,669,972,1279,1619],[192,507,810,1124,1436],231,254],
 ['camp',300,624,[6,341,651,969,1288,1619],[203,513,811,1123,1435],251,565],
 ['camp',628,967,[7,346,665,962,1277,1619],[200,504,811,1124,1436],236,895],
 ['guys',1,265,[3,292,579,849,1123,1402],[153,422,707,985,1261],251,253],
 ['guys',268,537,[4,284,569,855,1126,1402],[151,422,705,986,1256],257,530],
 ['guys',539,828,[3,281,566,848,1125,1402],[157,422,703,981,1254],263,818],
 ['guys',830,1117,[4,291,571,850,1123,1402],[156,423,706,982,1256],274,1105]
]
const shirt=['shirt',58,657,[14,447,858,1231,1650,2098],[225,625,1034,1452,1873]]
const dimensions=key=>key==='shirt'?[2098,749]:key==='guys'?[1402,1122]:[1619,971]
export function portrait(canvas,models,id){
 const [key,y,end,edges]=faces[id]
 const img=models[key].image,[w,h]=dimensions(key),cw=edges[1]-edges[0],ch=end-y
 const ctx=canvas.getContext('2d'),r=Math.min(canvas.width/cw,canvas.height/ch)
 ctx.imageSmoothingQuality='high'
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.drawImage(img,edges[0]*img.width/w,y*img.height/h,cw*img.width/w,ch*img.height/h,
  (canvas.width-cw*r)/2,(canvas.height-ch*r)/2,cw*r,ch*r)
}
const tau=Math.PI*2,spacing=tau/8
const {atan2,sin,cos,abs}=Math
const wrap=a=>atan2(sin(a),cos(a))
export function facing(yaw,last){
 // A narrow dead zone prevents a breathing or listening pose from switching
 // the drawing every frame either side of a diagonal.
 return last!=null&&abs(wrap(yaw-last*spacing))<spacing*.57?last:(Math.round(yaw/spacing)+8)%8
}

function cel(parent,env,isHead,hair){
 const {uni}=env
 const uniforms={art:{value:null},crop:{value:new T.Vector4()},bow:{value:0},probe:{value:new T.Vector3()},
  depthSun:uni.depthSun,sunMatrix:uni.sunMatrix,evening:uni.evening,night:uni.night,party:uni.party}
 uniforms.skin={value:new T.Color()}
 uniforms.cut={value:new T.Vector3()}
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,defines:isHead?{}:{SHIRT:1},
  vertexShader:`
   uniform vec4 crop;
   uniform vec3 cut;
   uniform mat4 sunMatrix;
   uniform vec3 probe;
   uniform sampler2D depthSun;
   uniform float bow,evening,night;
   uniform bool party;
   varying vec2 sampleAt;
   varying vec3 light;
   void main(){
    vec3 pt=position;
    pt.z+=bow*(1.-4.*pt.x*pt.x);
    #ifdef SHIRT
     float waist=1.-smoothstep(.0,.21,abs(uv.y-.29));
     float panel=1.-smoothstep(.0,.27,abs(uv.y-.59));
     pt.x*=1.-.061*cut.x*waist;
     pt.z+=cut.y*panel*.037*(1.-4.*pt.x*pt.x);
     pt.x+=cut.z*panel*.081*smoothstep(-.12,.31,pt.x*sign(cut.z));
    #endif
    vec3 q=(sunMatrix*vec4(probe,1.)).xyz*.5+.5;
    float sun=step(q.z-.0007,textureLod(depthSun,q.xy,0.).x);
    light=mix(vec3(.852,.876,.963),vec3(.99,.979,.968),sun);
    light*=mix(vec3(1.),vec3(1.,.823,.665),evening);
    light=mix(light,vec3(.408,.527,.75)+(party?.242:0.),night);
    sampleAt=crop.xy+uv*crop.zw;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
   }`,
  fragmentShader:`
   uniform sampler2D art;
   uniform vec3 skin,cut;
   varying vec2 sampleAt;
   varying vec3 light;
   void main(){
    vec2 tex=sampleAt;
    #ifdef SHIRT
     bool alisa=cut.x>1.5;
     vec2 px=vec2(tex.x,1.-tex.y)*vec2(2098.,749.);
     if(alisa && px.x<447. && px.y<440.){
      float band=1.-smoothstep(56.,113.,abs(px.x-225.));
      tex.x+=band*smoothstep(185.,389.,px.y)*19./2098.;
     }
    #endif
    vec4 pix=texture2D(art,tex);
    if(pix.a<.48)discard;
    #ifdef SHIRT
     // Continue the shaded neck down into the open front collar.
     vec2 at=vec2(sampleAt.x,1.-sampleAt.y)*vec2(2098.,749.);
     if(alisa){
      // Ivory cotton, a brick-red belt and two fine stitched edges.
      if(at.y>599.&&pix.r<.42&&pix.b>pix.r)pix.rgb*=vec3(2.55,.93,.72);
      if(pix.r>.54 && pix.g>.48)pix.rgb*=vec3(1.04,1.,.917);
      if(at.y>318.&&at.y<330.&&at.x>290.&&at.x<374.)pix.rgb*=vec3(.84,.36,.25);
      if(at.x<447.&&at.y>180.&&at.y<440.&&pix.r>pix.g*1.55)pix.rgb*=vec3(1.08,1.28,.8);
     }
     float w=min(55.,(151.-at.y)*.702);
     if(abs(at.x-225.)<w)pix.rgb=skin*(1.01+.07*smoothstep(79.,138.,at.y));
     if(at.x>594.&&at.x<712.&&at.y<148.-(at.x-598.)*.75&&at.y>1.)pix.rgb=skin;
    #endif
    gl_FragColor=vec4(pix.rgb*light,1.);
   }`})
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1,20,isHead?1:18),material)
 mesh.layers.set(1);mesh.frustumCulled=false;parent.add(mesh)
 let prev
 const pivot=new T.Vector3(),axis=new T.Vector3(),right=new T.Vector3(),vertical=new T.Vector3()
 const eye=new T.Vector3(),offset=new T.Vector3(),q=new T.Quaternion()
 function pose(p,version){
  const {torso,head}=p.model
  const bone=isHead?head:torso,scale=p.scale
  const look=outfit(p)
  const [key,top,end,edges,anchors,skull=end-top,chin=end]=isHead?faces[look.id]:shirt
  const headUnit=(version===1?.365:.302)/skull
  const localY=isHead?(version===1?.402:.467)-(end-chin)*headUnit:.018
  const height=isHead?(end-top)*headUnit:.469
  torso.getWorldQuaternion(q)
  pivot.set(0,localY,0).multiplyScalar(scale).applyQuaternion(q).add(torso.getWorldPosition(offset))
  const eyePos=env.camera.position
  eye.subVectors(eyePos,pivot)
  const az=atan2(eye.x,eye.z)
  bone.getWorldQuaternion(q)
  axis.set(0,0,1).applyQuaternion(q)
  const yaw=wrap(atan2(axis.x,axis.z)-az)
  const d=prev=facing(yaw,prev),view=Math.min(d,8-d)
  const texture=env.models[key],[iw,ih]=dimensions(key)
  const a=edges[view],b=edges[view+1],flip=(d>4?-1:1)*(!isHead&&view===1?-1:1)
  uniforms.art.value=texture
  if(!isHead){
   const adult=look.id===12||look.id===13
   uniforms.skin.value.set(look.shadow).convertLinearToSRGB()
   uniforms.cut.value.set(look.id===6?2:+look.skirt,adult&&view<2?1:0,adult&&view===2?flip:0)
  }
  uniforms.crop.value.set((flip===1?a:b)/iw,1-end/ih,(b-a)*flip/iw,(end-top)/ih)
  const narrow=look.skirt
  const unit=isHead?height/(end-top):[.00092,.000918,.00083,.00092,.00092][view]*(narrow?.803:.878)
  const width=unit*(b-a)
  const depth=isHead?.105:.099
  const pitch=atan2(eye.y-height*scale*.5,Math.hypot(eye.x,eye.z))
  right.set(cos(az),0,-sin(az))
  vertical.set(0,1,0).applyQuaternion(q)
  // A nod shifts the portrait about the base of the skull. A shallow curved
  // card leaves the sleeve behind the chest and hands in front of the shirt.
  const lean=isHead?1:.96
  const roll=-atan2(vertical.dot(right),vertical.y)*lean
  const turn=wrap(yaw-d*spacing)
  const bend=isHead?0:atan2(vertical.x*sin(az)+vertical.z*cos(az),vertical.y)
  mesh.rotation.set(bend-pitch*(isHead?.82:.16),az+turn*(isHead?.53:.25),roll,'YXZ')
  mesh.scale.set(width*scale,height*scale,scale)
  offset.set(((a+b)*.5-anchors[view])*unit*flip,0,0).applyQuaternion(mesh.quaternion)
  pivot.addScaledVector(vertical,height*scale*.5)
  uniforms.probe.value.copy(pivot)
  offset.x+=sin(az)*depth*.37
  offset.z+=cos(az)*depth*.37
  mesh.position.copy(pivot).addScaledVector(offset,scale)
  uniforms.bow.value=depth*.76
  mesh.visible=true
  if(isHead)hair.add(p,mesh,view,a,b,top,end,flip,uniforms.bow.value)
  return d
 }
 return {mesh,pose,reset(){prev=null}}
}

export function company(env,group){
 const base=env.residentBatches(group),outfits=tailor(group,env.uni)
 const hair=locks(group,env.uni)
 const slots=Array.from({length:6},()=>({face:cel(group,env,true,hair),shirt:cel(group,env,false)}))
 const cache=new WeakMap()
 function sort(model){
  const hair=new Set(),album=new Set()
  model.head.traverse(n=>hair.add(n));model.book.traverse(n=>album.add(n))
  // Nina wears the existing skirt when standing. The shorts underneath fit
  // a bent hip without the rigid bell intersecting the seat.
  const skirt=model.pieces.find(v=>v.shape==='taper'&&v.scale.x===.505)
  const neck=model.pieces.find(v=>v.shape==='taper'&&v.scale.x===.149)
  const narrow=neck.clone()
  narrow.scale.set(.108,.112,.105);narrow.position.y=.409
  narrow.shape=neck.shape;narrow.tint=neck.tint;narrow.detail=neck.detail
  narrow.updateMatrix()
  model.torso.add(narrow)
  narrow.updateWorldMatrix(true,false)
  const variants=[[],[],[]]
  for(const v of model.pieces)if(!album.has(v)){
   variants[0].push(v)
   if(!hair.has(v))variants[1].push(v===neck?narrow:v)
  }
  const pages=model.pieces.filter(v=>album.has(v))
  const parts=variants.map(v=>[v.filter(x=>x!==skirt),v,v.concat(pages).filter(x=>x!==skirt)])
  cache.set(model,parts)
  return parts
 }
 function actor(p,style=2,slot=p.i){
  const model=p.model,panels=slots[slot]
  const all=cache.get(model)||sort(model)
  // Keep the same 3D props, ground marks and original batching in all views.
  if(style===2)outfits.dress(p)
  const old=model.pieces
  model.pieces=all[style][p.carryBook||p.seated&&p.i===2?2:p.seated?0:1]
  base.actor(p)
  model.pieces=old
  p.frame=style?panels.face.pose(p,style):null
  if(style===2)panels.shirt.pose(p,style)
 }
 function begin(){
  base.begin();outfits.begin();hair.begin()
  for(const s of slots){s.face.mesh.visible=false;s.shirt.mesh.visible=false}
 }
 function finish(){outfits.finish();base.finish();hair.finish()}
 function reset(){for(const s of slots){s.face.reset();s.shirt.reset()}}
 return {actor,begin,finish,reset,volley:base.volley}
}
