// Coordinates are in the library's entrance frame or the square's promenade
// frame. A shot includes a camera (x, z, eye, pitch) and any number of actors.
// Actor rows are [sheet, x, z, facing, original expression]; yaw 0 faces +Z.
function winterShot(f){
 const n=f.count,a=f.actor
 if(f.bg.startsWith('library_')){
  if(a.startsWith('us ')){
   if(n<153)return ['catalogue',[-5.935,-.58,1.31,-.245],['us_seated',-5.935,-1.89,0,a]]
   return ['exit',[3.85,-2.78,1.49,-.19],['us_normal',4.91,-1.31,null,a]]
  }
  if(a.startsWith('dv ')){
   if(n>=262)return ['extension',[3.92,-2.69,1.57,-.18],['dv_normal',5.21,-1.83,null,a]]
   return ['lamp',[2.38,-3.61,n>=258?1.57:1.28,n>=258?-.16:-.016],['dv_normal',2.34,-4.98,null,a]]
  }
  if(a.startsWith('mz ')){
   if(n<43)return ['morning',[-5.722,-3.342,1.205,.04],['mz_normal',-6.24,-4.513,null,a]]
   if(a==='mz love_angry')return ['shelves',[-.10,-4.70,1.38,-.048],['mz_love',-.72,-7.15,null,a]]
   if(a==='mz love')return ['return',[-.49,-4.26,1.42,-.105],['mz_love',-1.25,-5.73,null,a]]
   return ['confession',[-.49,-4.26,1.23,.018],[a==='mz shocked'?'mz_love':'mz_normal',-.96,-5.56,null,a]]
  }
  if(n===7||n===8)return ['book',[-5.722,-3.342,1.205,-.37,1.53]]
  if(n===161||n>=221&&n<231)return ['door',[3.83,-3.21,1.45,-.05,-2.62]]
  if(n===218||n>=271)return ['window',[-5.722,-3.342,1.24,.032,1.385]]
  if(n>=231&&n<=233)return ['desk',[2.38,-3.61,1.28,-.28,-1.52]]
 }
 if(f.bg==='square_day'){
  if(a)return ['day',[-2.44,18.37,1.51,-.119],['mz_out_normal',-2.13,16.9,null,a]]
  if(n>=47&&n<81)return ['bench',[-9.97,6.38,1.20,.105,-1.022]]
 }
 if(f.bg!=='square_night'&&f.bg!=='final')return null
 if(f.bg==='final'){
  // Keep the six marks fixed as the two in the middle turn to each other.
  const pair=n>=383&&n<=398||n>=409&&n<=413
  const span=camera.aspect*Math.tan(camera.fov*PI/360)
  const distance=pair?max(1.04,.54/span):max(2.45,1.70/span)
  const facing=pair?1.12:.27
  const shot=pair?[-1.6,8.76+distance,1.61,-atan2(.20,distance),0]:
   [-1.6,8.76+distance,1.83,-atan2(.73,distance),0]
  return ['midnight',shot,
    ['sl_coat',-2.92,8.40,.67],['un_normal',-2.4,8.59,.46,'un smile'],
    ['mz_out_normal',-1.84,8.76,facing],['me_coat',-1.36,8.76,-facing],
    ['dv_normal',-.80,8.59,-.46,'dv smile'],['us_coat',-.28,8.4,-.67]]
 }
 const friends=[['sl_coat',-5.44,2.65,.45],['us_coat',1.81,4.02,-1.13],['dv_normal',2.036,3.271,-.82]]
 if(!f.nearTree){
  if(n===283)return ['invitation',[-2.44,18.37,1.50,-.13],['un_normal',-2.04,16.91,null,'un smush'],...friends]
  if(a)return ['invitation',[-2.44,18.37,1.50,-.13],['un_normal',-2.04,16.91,null,a],...friends]
  return ['arrival',[-2.44,18.37,1.63,.09,-.15],...friends]
 }
 friends.push(['un_normal',-4.81,2.93,-.58])
 if(a)return ['countdown',[-2.655,6.83,1.46,-.153],['mz_out_normal',-2.28,n>=367?5.83:5.56,null,a],...friends]
 return ['garlands',[-2.655,6.93,1.66,.246,-.045],...friends]
}

// Split the visual novel sprite at the skirt hem. Use the original expression
// and clothing from the front, extending it with the registered full figure.
// [source width, source x pivot, crown row, source pixels per height, join]
const winterFront={
 mz_normal:[381,193,312,1255,.565],mz_love:[381,193,312,1255,.565],
 mz_out_normal:[381,193,289,1231,.579],dv_normal:[416,210,214,1264,.552],
 un_normal:[322,160,295,1256,.573],us_normal:[489,234,387,1250,.535],
 us_seated:[489,235,387,1065,.197]
}
const winterStature={mz_normal:1.595,mz_love:1.595,mz_out_normal:1.63,us_normal:1.46,us_seated:1.239,
 dv_normal:1.683,un_normal:1.614,sl_coat:1.698,us_coat:1.49,me_coat:1.80}

function winterActors(turns,images,media){
 const room=rooms.find(r=>r.label==='Библиотека'),cam=camera.position
 const actors=[],textures=new Map()
 const gait=winterGait()
 let route=null,state=null,departed=false
 function texture(file){
  if(file==='us smile')file='ulyanaSmile'
  if(!textures.has(file)){
   const map=loader.load(turns[file]?.url||media[images[file]])
   map.anisotropy=4
   textures.set(file,map)
  }
  return textures.get(file)
 }
 const uniform=value=>({value})
 const vertexShader=`
 ${winterPoseGLSL}
 varying vec2 coord;
 uniform vec4 stride;
 uniform vec3 neck;
 void main(){
  coord=vec2((uv.x-.5)*.68,1.-uv.y);
  vec3 p=pose(position,coord.y,1.,.84);
  if(stride.x>0.&&stride.x<.3){
   p+=neck;
  }else{
   p.y+=stride.y;
   p.x+=max(0.,p.y-.47)*stride.z+.012*stride.w*smoothstep(.5,.78,p.y);
   p.x*=1.+.06*abs(stride.w)*smoothstep(.36,.52,coord.y);
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
 const fragmentShader=`
 ${winterFaceGLSL}
 uniform sampler2D sheet;
 uniform vec4 cell,front,stride;
 uniform vec2 limits;
 uniform float mirror,joinAt,seated;
 uniform vec3 tint,bodyLight;
 varying vec2 coord;
 void main(){
  if(stride.x>0.&&coord.y>stride.x)discard;
  vec2 uv=cell.xy+coord*cell.zw*vec2(mirror,-1.);
  vec2 crop=limits;
  if(seated>0.&&coord.y>.53){
   if(abs(crop.y-.60)<.01)crop.y=.619;
   if(abs(crop.x-.60)<.01)crop.x=.619;
  }
  vec4 body=texture2D(sheet,uv);
  if(uv.x<crop.x||uv.x>crop.y)body.a=0.;
  if(joinAt==0.)body.rgb=eyelids(body.rgb,vec2(uv.x,1.-uv.y)*vec2(1536.,1024.));
  body.rgb*=bodyLight;
  if(joinAt>0.){
   vec2 faceUV=vec2((front.y+front.w*coord.x)/front.x,1.-(front.z+front.w*coord.y)/1080.);
   vec4 color=expression(faceUV);
   color.rgb=eyelids(color.rgb,vec2(faceUV.x,1.-faceUV.y)*vec2(front.x,1080.));
   if(faceUV.x<0.||faceUV.x>1.||faceUV.y<0.)color.a=0.;
   float k=smoothstep(joinAt-.012,joinAt+.01,coord.y);
   float a=mix(color.a,body.a,k);
   body=vec4(mix(color.rgb*color.a,body.rgb*body.a,k)/max(.001,a),a);
  }
  if(body.a<.18)discard;
  gl_FragColor=vec4(body.rgb*tint*(.98+.02*coord.y),smoothstep(.18,.83,body.a));
 }`
 const plane=new T.PlaneGeometry(.68,1,1,48)
 plane.translate(0,.5,0)
 const shade=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 st;void main(){
   vec2 p=st*2.-1.;
   float shadow=.29*exp(-3.*dot(p,p));
   p.x=abs(p.x)-.18;
   gl_FragColor=vec4(.04,.04,.12,shadow+.37*exp(-32.*dot(p,p)));
  }`
 })
 function create(){
  const life=winterPerformance(actors.length,texture)
  const uniforms={
   ...life.u,stride:uniform(new T.Vector4(0,0,0,0)),neck:uniform(new T.Vector3()),sheet:uniform(null),cell:uniform(new T.Vector4()),limits:uniform(new T.Vector2()),
   front:uniform(new T.Vector4()),mirror:uniform(1),joinAt:uniform(0),seated:uniform(0),
   tint:uniform(new T.Vector3()),bodyLight:uniform(new T.Vector3())
  }
  const mesh=new T.Mesh(plane,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:true}))
  const shadow=new T.Mesh(new T.PlaneGeometry(.98,.579),shade)
  shadow.rotation.x=-H
  shadow.renderOrder=-2
  for(const item of [mesh,shadow]){item.layers.set(1);world.add(item)}
  return {mesh,shadow,uniforms,life}
 }
 const wrap=a=>atan2(sin(a),cos(a))
 function visibleFrom(pos,dx,dz){
  // Ignore low furniture but stop a greeting through a wall or bookcase.
  const y=pos.y+1.22
  for(let i=1;i<16;i++){
   const x=pos.x+dx*i/16,z=pos.z+dz*i/16
   for(const a of sector(x,z).solid)
    if(a.layer===layer&&a.h>y&&a.b<y&&inside(a,x,z,.04))return false
  }
  return true
 }
 function directions(dt=0){
  for(const p of actors){
   if(!p.mesh.visible)continue
   const {mesh,uniforms:u,yaw,model,original}=p
   const dx=cam.x-mesh.position.x,dz=cam.z-mesh.position.z,azimuth=atan2(dx,dz)
   if(dt){
    const inRange=hypot(dx,dz)<(p.attentive?2.04:1.65)&&visibleFrom(mesh.position,dx,dz)
    p.near=inRange?p.near+dt:0
    p.attentive=p.near>.18
    const relative=wrap(azimuth-yaw)
    // The seated reader can twist in the chair, but cannot spin it around.
    const target=!p.attentive?0:model==='us_seated'?clamp(relative,-.82,.82):relative
    const speed=p.attentive?3.8:2.4
    p.turn=wrap(p.turn+clamp(wrap(target-p.turn),-speed*dt,speed*dt))
   }
   const angle=wrap(yaw+p.turn-azimuth)
   const view=round(abs(angle)*4/PI)
   mesh.rotation.y=azimuth
   const [x,y,w,h,l,r]=turns[model].bounds[view]
   u.cell.value.set(x,y,w,h)
   u.limits.value.set(l,r)
   u.mirror.value=angle<0?-1:1
   u.joinAt.value=original&&view===0?winterFront[model][4]:0
   const actor=model.split('_')[0]
   if(u.joinAt.value){
    p.life.eyes(original==='mz night'?null:winterPortraitEyes[actor],original.includes('night')||actor==='un')
   }else p.life.eyes(winterEyes[model][view],actor==='un')
   p.view=view===0||view===4?view*45:Math.sign(angle)*view*45
  }
 }
 function arrange(f,shot,reset,animate=true){
  route=state=winterVisitor=null
  departed=false
  gait.hide()
  const coord=shot?.[1],rows=shot?.slice(2)||[]
  const insideRoom=f.place==='Читальный зал'
  const {c,s}=insideRoom?room:plaza
  const point=(x,z,h)=>{
   const [u,v]=insideRoom?[room.x+x*c+(z+room.d)*s,room.z+(z+room.d)*c-x*s]:
    [plaza.m*S+x*c+z*s,plaza.n*S+z*c-x*s]
   const floor=height(u,v)
   return new T.Vector3(u,(insideRoom?floor:max(.064,floor))+h,v)
  }
  actors.forEach(p=>{p.mesh.visible=p.shadow.visible=false})
  if(!shot)return
  const [cx,cz,eye,pitch,look]=coord
  const viewer=point(cx,cz,eye)
  if(reset){
   cam.copy(viewer)
   const target=rows[0]&&point(rows[0][1],rows[0][2],0)
   const yaw=look==null?atan2(cam.x-target.x,cam.z-target.z):atan2(s,c)+look
   camera.rotation.set(pitch,yaw,0,'YXZ')
  }
  rows.forEach(([model,x,z,face,original],i)=>{
   const p=actors[i]??=create(),u=p.uniforms
   u.stride.value.set(0,0,0,0)
   const cut=reset||p.model!==model||!!original!==!!p.original
   p.mesh.visible=p.shadow.visible=true
   p.model=model;p.original=original
   const feet=point(x,z,0)
   p.mesh.position.copy(feet)
   p.shadow.position.copy(feet)
   p.shadow.position.y+=.004
   p.mesh.scale.setScalar(winterStature[model])
   p.yaw=face==null?atan2(viewer.x-p.mesh.position.x,viewer.z-p.mesh.position.z):atan2(s,c)+face
   u.sheet.value=texture(model)
   p.turn=p.near=0
   p.attentive=false
   p.life.line(f,original,cut,model.split('_')[0])
   if(original)u.front.value.fromArray(winterFront[model])
   u.seated.value=model==='us_seated'?1:0
   u.tint.value.set(.91,.90,.91)
   u.bodyLight.value.set(1,1,1)
   if(f.night){
    const nightPaint=original?.includes('night')||model==='un_normal'
    if(nightPaint)u.tint.value.set(1.08,1.09,1.11)
    if(f.bg==='final'){
     u.tint.value.set(.87,.9,.99)
     if(model==='dv_normal')u.tint.value.set(.76,.82,.99)
     if(model==='un_normal')u.tint.value.set(1.37,1.25,1.27)
     if(model==='mz_out_normal')u.tint.value.set(.83,.86,1.01)
    }else if(model==='mz_out_normal'||model==='dv_normal'){
     const light=f.bg==='library_full_light'
     if(!light)u.bodyLight.value.set(.62,.71,1.02)
    }
    if(model==='un_normal')u.bodyLight.value.set(.96,.98,1)
   }
  })
  if(rows.length&&f.text&&winterMoves[f.count]){
   const p=actors[0]
   if(animate){
    route=winterRoute(f.count,point,atan2(s,c),p.yaw)
    if(f.count===153)texture('us_seated')
   }else if(winterMoves[f.count].leave){
    p.mesh.visible=p.shadow.visible=false
   }
  }
  directions()
 }
 function tick(dt,walking,reduced,manual){
  if(route){
   const p=actors[0],u=p.uniforms
   state=route.sample(dt)
   p.mesh.position.copy(state.pos)
   p.shadow.position.copy(state.pos)
   p.shadow.position.y+=.004
   p.yaw=state.yaw
   winterVisitor=state.pos
   if(state.stand<1||p.model==='us_seated'){
    p.model=state.stand<.22?'us_seated':'us_normal'
    p.mesh.scale.setScalar(winterStature[p.model])
    u.sheet.value=texture(p.model)
    u.front.value.fromArray(winterFront[p.model])
    u.seated.value=p.model==='us_seated'?1:0
   }
   if(!walking&&!manual)route.track(state)
   directions()
   gait.step(p,state)
   if(p.model==='us_seated')u.stride.value.y=state.stand*.09
   if(state.done){
    departed=route.leave
    if(departed)p.mesh.visible=p.shadow.visible=false
    route=winterVisitor=null
    gait.hide()
    u.stride.value.set(0,0,0,0)
   }
  }else if(walking)directions(dt)
  for(const p of actors)if(p.mesh.visible)p.life.tick(dt,reduced)
 }
 function move(dx,dz,feet){
  // Resolve just the inward component, so sliding around a character works.
  for(const p of actors){
   if(!p.mesh.visible)continue
   const x=cam.x-p.mesh.position.x,z=cam.z-p.mesh.position.z,d=hypot(x,z)
   if(d>.96||d<.01)continue
   const inward=(x*dx+z*dz)/d
   const push=max(0,min(.54,d)-d-inward)
   dx+=x*push/d;dz+=z*push/d
  }
  return step(cam,dx,dz,feet)
 }
 function snapshot(){
  return actors.filter(p=>p.mesh.visible).map(({mesh,model,view,original,life,attentive})=>({
   model,view,original,position:mesh.position.toArray(),attentive,...life.snapshot()
  }))
 }
 return {arrange,tick,move,snapshot,
  get running(){return !!route},
  get departed(){return departed},
  get travel(){return route?{...state,end:route.end}:null}
 }
}
