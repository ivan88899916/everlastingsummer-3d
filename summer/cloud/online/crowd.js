// Reuse one articulated hiker as a pose template for all visible players.
function makeCrowd(){
 const model=makeCompanion(),parts=[]
 model.root.traverse(o=>{if(o.isMesh&&o!==model.shade)parts.push(o)})
 const cloth=new T.MeshLambertMaterial({flatShading:true})
 function batch(geometry,material,count){
  // 20 other avatars when the owner uses the reserved seat.
  const mesh=new T.InstancedMesh(geometry,material,count*20)
  mesh.layers.set(1);mesh.count=0;mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  world.add(mesh)
  return mesh
 }
 const near=batch(model.ball,cloth,parts.length),shoes=batch(model.box,cloth,2)
 const medium=batch(new T.SphereGeometry(.5,7,5),cloth,parts.length)
 const far=batch(new T.BoxGeometry(),cloth,3)
 const shade=batch(model.shade.geometry,model.shade.material,1)
 const groups=[near,shoes,medium,far,shade]
 const matrix=new T.Matrix4(),color=new T.Color()
 const put=(mesh,mat,tint)=>{
  mesh.setMatrixAt(mesh.count,mat)
  if(tint)mesh.setColorAt(mesh.count,tint)
  mesh.count++
 }
 function nametag(name,tint){
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=64
  const ctx=canvas.getContext('2d')
  ctx.font='bold 32px "Segoe UI",sans-serif'
  const w=min(ctx.measureText(name).width+68,380)
  ctx.beginPath();ctx.roundRect(192-w/2,2,w,60,28);ctx.fillStyle='#102e3ff0';ctx.fill()
  ctx.beginPath();ctx.arc(218-w/2,32,10,0,TAU);ctx.fillStyle=tint;ctx.fill()
  ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText(name,204,43,w-60)
  const texture=new T.CanvasTexture(canvas)
  const tag=new T.Sprite(new T.SpriteMaterial({map:texture,depthWrite:false,transparent:true}))
  tag.visible=false;tag.layers.set(1);world.add(tag)
  return tag
 }
 function silence(person){
  const bubble=person.bubble
  if(!bubble)return
  clearTimeout(bubble.timer)
  bubble.removeFromParent()
  bubble.material.map.dispose()
  bubble.material.dispose()
  person.bubble=null
 }
 function say(person,text){
  silence(person)
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const font='600 30px "Segoe UI",sans-serif'
  ctx.font=font
  const width=s=>ctx.measureText(s).width
  const lines=[]
  let line=''
  for(const ch of text){
   if(width(line+ch)>420){
    const split=line.lastIndexOf(' ')+1||line.length
    lines.push(line.slice(0,split).trim())
    line=line.slice(split)
    if(lines.length===3){
     lines[2]=Array.from(lines[2]).slice(0,-2).join('')+'…'
     break
    }
   }
   line+=ch
  }
  if(lines.length<3)lines.push(line.trim())
  canvas.width=Math.ceil(max(42,...lines.map(width)))+48
  canvas.height=lines.length*38+40
  const w=canvas.width,h=canvas.height
  ctx.fillStyle='#fff9e9';ctx.beginPath()
  ctx.roundRect(0,0,w,h-14,22)
  ctx.moveTo(w/2+14,h-16);ctx.lineTo(w/2,h);ctx.lineTo(w/2-14,h-16)
  ctx.fill()
  ctx.font=font;ctx.textAlign='center';ctx.fillStyle='#102f40'
  lines.forEach((s,i)=>ctx.fillText(s,w/2,42+i*38,w-32))
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  // The outline pass reads scene depth. Occlude scenery only inside the bubble.
  const bubble=new T.Sprite(new T.SpriteMaterial({map:texture,alphaTest:.4,transparent:true}))
  bubble.layers.set(1);bubble.visible=false
  bubble.timer=setTimeout(()=>silence(person),5500)
  person.bubble=bubble;world.add(bubble)
 }
 function draw(people,dt){
  for(const group of groups)group.count=0
  for(const person of people.values()){
   const {pos,p,tag,bubble}=person
   tag.visible=false
   if(bubble)bubble.visible=false
   if(!p)continue
   const k=person.remaining>0?min(1,dt/person.remaining):1
   person.remaining=max(0,person.remaining-dt)
   const speed=min(6,hypot(pos.x-p.x,pos.z-p.z)*k/max(dt,.001))
   pos.set(mix(pos.x,p.x,k),mix(pos.y,p.y,k),mix(pos.z,p.z,k))
   person.yaw+=atan2(sin(p.yaw-person.yaw),cos(p.yaw-person.yaw))*k
   const d=pos.distanceTo(camera.position)
   if(layer!==p.layer||d>100||d<1.78&&hypot(pos.x-camera.position.x,pos.z-camera.position.z)<.46)continue
   const tint=color.set(person.color).convertLinearToSRGB()
   if(d>40){
    for(const [y,w,h,c] of [[.48,.34,.95,0x293958],[1.16,.48,.53,0xfff1ce],[1.59,.39,.4,null]]){
     matrix.makeScale(w,h,w).setPosition(pos.x,pos.y+y,pos.z)
     put(far,matrix,c?new T.Color(c):tint)
    }
    continue
   }
   if(d<23&&!document.querySelector('.hud').classList.contains('hidden')){
    const h=clamp(d*.034,.19,.52)
    tag.scale.set(h*6,h,1);tag.position.set(pos.x,pos.y+1.96+h/2,pos.z)
    tag.visible=true
    if(bubble&&d<15.5){
     const {width,height}=bubble.material.map.image
     const scale=max(.002,d*.00084)
     bubble.scale.set(width*scale,height*scale,1)
     bubble.position.set(pos.x,pos.y+1.96+h+height*scale/2+.025,pos.z)
     bubble.visible=true
    }
   }
   person.phase+=speed*dt*(speed>3.6?2.45:3.9)
   person.amp=mix(person.amp,p.boat?0:min(speed/2.4,1)*(speed>3.6?.83:.54),1-Math.exp(-16*dt))
   model.pose(person.phase,person.amp)
   model.root.position.copy(pos);model.root.rotation.y=person.yaw
   model.root.updateMatrixWorld(true)
   for(const part of parts){
    if(d>15&&part.scale.x<.12)continue
    const mesh=part.geometry===model.box?shoes:d>15?medium:near
    put(mesh,part.matrixWorld,part.material===model.cap?tint:part.material.color)
   }
   put(shade,model.shade.matrixWorld)
  }
  for(const g of groups){
   g.visible=g.count>0
   if(!g.visible)continue
   g.instanceMatrix.needsUpdate=true
   if(g.instanceColor)g.instanceColor.needsUpdate=true
  }
 }
 return {draw,nametag,say,silence}
}
