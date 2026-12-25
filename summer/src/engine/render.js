const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:false})
const camera=new T.PerspectiveCamera(60,1,.045,1800),world=new T.Scene(),screen=new T.Scene()
camera.rotation.order='YXZ'
const sunCamera=new T.OrthographicCamera(-33,33,33,-33,1,147),lightDir=new T.Vector3(-.48,.89,.47).normalize()
const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
const lakeMirror=new T.WebGLRenderTarget(1,1,{depthBuffer:true}),lakeCamera=new T.PerspectiveCamera()
const shadow=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048)})
const ecoView=new T.Frustum(),viewProjection=new T.Matrix4(),hingeGroups=[]
const lampOrigin=new T.Vector3()
let lampLayer=-1,lampVersion=-1,lastEco=false
function noise(){
 let n=512,a=new Uint8Array(n*n*4)
 for(let channel=0;channel<3;channel++){
 let grid=new Float32Array(n*n)
 for(let k=4;k<=512;k*=2){
 const values=Float32Array.from({length:k*k},()=>rand()-.5),amp=1/(k**.128)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let u=i*k/n,v=j*k/n,x=floor(u),y=floor(v)
 const p=(dx,dy)=>values[((y+dy)%k)*k+(x+dx)%k]
 grid[j*n+i]+=mix(mix(p(0,0),p(1,0),u-x),mix(p(0,1),p(1,1),u-x),v-y)*amp
 }
 }
 for(let i=0;i<n*n;i++){a[4*i+channel]=clamp(128+grid[i]*99,0,255);a[4*i+3]=255}
 }
 let t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
const uni={}
function set(k,v){if(uni[k])uni[k].value=v;else uni[k]={value:v}}
const loader=new T.TextureLoader()
async function initRender(){
 let [atlas,clouds,sunsetArt,nightArt,roadSky,lakeSky]=await Promise.all([ART.atlas,ART.clouds,ART.sunset,ART.night,ART.road,ART.lakeSky].map(url=>loader.loadAsync(url)))
 atlas.anisotropy=4
 for(const [k,v] of Object.entries({atlas,clouds,sunsetArt,nightArt,roadSky,lakeSky,canopy:undergrowth(),paneCount:0,panePos:Array.from({length:12},()=>new T.Vector3()),paneDir:Array.from({length:12},()=>new T.Vector4()),paint:noise(),sun:lightDir,depthSun:shadow.depthTexture,sunMatrix:new T.Matrix4(),night:0,evening:0,clock:0,shadowSize:2048,lakeTex:null,lakeMatrix:new T.Matrix4(),reflecting:false,waterReflection:false,lamps:Array.from({length:10},()=>new T.Vector3()),radii:Array(10).fill(0),fogRange:112,below:false,winter:false,torch:false,party:false,garlands:false,mist:false,epilogue:false,colorTex:target.texture,zTex:target.depthTexture,pixel:new T.Vector2()}))set(k,v)
 set('windOffset',new T.Vector2())
 set('campSnow',false)
 buildSnow()
 prepareLights()
 function material(v,f){return new T.ShaderMaterial({uniforms:uni,side:T.DoubleSide,vertexShader:v,fragmentShader:f})}
 const mat=material(vertex,mainFrag),glazing=material(vertex,glassFrag)
 glazing.transparent=true;glazing.forceSinglePass=true;glazing.depthWrite=false
 depthMat=material(vertex,shadowFrag)
 const token={};hinge=token
 skiff(0,0,0)
 hinge=null
 for(let g of chunks.values()){
 const geo=unpackBatch(g)
 let mesh=new T.Mesh(geo,g.glass?glazing:mat);world.add(mesh);
 if(g.hinge===token){launch=mesh;continue}g.mesh=mesh;g.bound=geo.boundingSphere
 if(g.hinge)hingeGroups.push(g)
 else{
  mesh.matrixAutoUpdate=false
  if(g.lod===0&&g.layer===0&&g.variant!==snowVariant){
   g.views=[geo,remoteMesh(geo,.026),remoteMesh(geo,.129)]
  }
 }
 }
 chunks.delete(token)
 sky=new T.Mesh(new T.BoxGeometry(1,1,1),material(skyVert,skyFrag));sky.material.depthWrite=false;sky.frustumCulled=false;sky.renderOrder=1000;world.add(sky)
 effects=makeEffects();let plane=new T.Mesh(new T.PlaneGeometry(2,2),material(screenVert,screenFrag));plane.frustumCulled=false;screen.add(plane)
 fit()
}
// A CSS pixel can cover nine physical pixels on a phone.
const touchScreen=matchMedia('(pointer:coarse)').matches
let launch,ride=null,effects=[],sky,lastDraw=0,depthMat,shadowOrigin=new T.Vector3(1e4,0,0),quality=touchScreen?0:1,forceShadow=true,stats={}
const qualityKey=touchScreen?'sovyonok.touchQuality':'sovyonok.quality'
function frameLimit(){return quality===0?30:60}
// Defer extra bounds and far index lists until Eco is selected. Every level
// shares the original vertex buffers, also when returning from HD.
let ecoPrepared=false
function prepareEco(){
 if(ecoPrepared)return
 for(const g of chunks.values()){
  if(g.hinge)continue
  const geo=g.views?.[0]||g.mesh.geometry
  geo.computeBoundingBox()
  g.box=geo.boundingBox.expandByScalar(.15)
  if(g.lod===0&&g.variant!==snowVariant){
   g.views??=[geo,remoteMesh(geo,.026),remoteMesh(geo,.129)]
   g.views.push(remoteMesh(g.views[2],.46))
  }
 }
 ecoPrepared=true
}
let ecoScale=1,frameTime=0,frameCount=0,fastWindows=0
// Measure the browser's cadence BEFORE the FPS cap. The intentional wait
// between two draws must never make a fast GPU look overloaded.
function tuneResolution(ms){
 if(quality!==0||ms<=0||ms>250){frameCount=frameTime=fastWindows=0;return}
 frameTime+=ms;frameCount++
 if(frameTime<1500)return
 const average=frameTime/frameCount
 frameCount=frameTime=0
 fastWindows=average<21?fastWindows+1:0
 if(average>35&&ecoScale>.7)ecoScale=ecoScale===1?.85:.7
 else if(fastWindows>=4&&ecoScale<1)ecoScale=ecoScale===.7?.85:1
 else return
 fastWindows=0;fit(true)
}
// Honor explicit choices before allocating full-resolution render targets.
try{
 const saved=localStorage.getItem(qualityKey)
 if(saved!=null&&/^[0-2]$/.test(saved))quality=Number(saved)
}catch{}
function updateGraphics(){
 const label=document.getElementById('btn-quality')
 if(label){
  const name=['Эко','Среднее','HD'][quality]
  label.textContent=['Эко','Сред.','HD'][quality]
  label.title=label.ariaLabel='Графика · '+name+' · '+target.width+' × '+target.height+(touchScreen?' · Сменить качество':' · Открыть настройки (K)')
 }
 for(const button of document.querySelectorAll('[data-quality]')){
  button.setAttribute('aria-pressed',String(Number(button.dataset.quality)===quality))
 }
 for(const cap of document.querySelectorAll('.graphics-title small'))cap.textContent='до '+frameLimit()+' кадров/с'
}
function fit(scaleOnly=false){
 const eco=quality===0
 if(eco)prepareEco()
 if(!scaleOnly){ecoScale=1;frameCount=frameTime=fastWindows=0}
 let w=innerWidth,h=innerHeight
 camera.aspect=w/h;camera.fov=clamp(2*Math.atan(Math.tan(.78)/camera.aspect)*180/PI,55,82);camera.updateProjectionMatrix()
 const scale=touchScreen?[1,1.45,devicePixelRatio]:[.67,1,1.5]
 let ratio=min(devicePixelRatio,scale[quality],sqrt([950000,2200000,4100000][quality]/(w*h)),renderer.capabilities.maxTextureSize/max(w,h))
 if(eco)ratio=(touchScreen?min(ratio,sqrt(360000/(w*h))):ratio)*ecoScale
 let x=round(w*ratio),y=round(h*ratio)
 renderer.setSize(x,y,false);target.setSize(x,y);uni.pixel.value.set(1/x,1/y)
 let size=(touchScreen?[0,.25,.34]:[0,.321,.495])[quality]
 lakeMirror.setSize(max(1,round(x*size)),max(1,round(y*size)))
 // Rescaling the main frame does not invalidate a cached sun pass.
 if(!scaleOnly){
  let n=[768,2048,touchScreen?2048:4096][quality]
  shadow.setSize(n,n);set('shadowSize',n);forceShadow=true
  set('eco',eco)
 }
 updateGraphics()
}
let shadowPeriod=-1,shadowDance=false
function draw(time){
 const eco=quality===0
 if(eco){
  camera.updateMatrixWorld()
  ecoView.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 }
 if(shadowDance!==party){shadowDance=party;forceShadow=true}
 if(shadowPeriod!==period){
 shadowPeriod=period;forceShadow=true
 if(period===1)lightDir.set(-.414,.193,.908).normalize()
 else if(period===2)lightDir.set(-.417,.214,.908).normalize()
 else lightDir.set(-.48,.89,.47).normalize()
 }
 launch.visible=!!ride;const p=camera.position,delta=clamp(time-lastDraw,0,.075);lastDraw=time
 uni.windOffset.value.set(.042*sin(time*1.18)+.013*sin(time*2.37),.022*cos(time*.86))
 set('campSnow',snowSeason&&layer===0)
 set('clock',time);set('night',period===2||layer===2?1:0);set('evening',period===1&&layer!==2?1:0)
 set('below',layer===1);set('winter',layer===2);set('torch',torch);set("party",party&&layer===0);set('garlands',party&&layer===0&&!variations.has(5));set("epilogue",epilogue&&layer===0);
 set('mist',variations.has(4)&&period===2&&layer===0)
 set('fogRange',[86,116,146][quality])
 if(eco&&layer===0)set('fogRange',72)
 const room=lightingRoomAt(p)
 {
 roomTheme(room)
 let chosen=room?roomWindows.get(room).map(o=>{
 let x=o.p[0]-p.x,z=o.p[2]-p.z
 let dist=hypot(x,z),facing=-(x*sin(camera.rotation.y)+z*cos(camera.rotation.y))/max(1,dist)
 return [o,dist*.488-11.74*facing]
 }).sort((a,b)=>a[1]-b[1]).slice(0,eco?4:quality===0?8:12):[]
 set('paneCount',chosen.length)
 chosen.forEach(([o],i)=>{uni.panePos.value[i].set(...o.p);uni.paneDir.value[i].set(...o.a)})
 // Turning in place never changes the nearest lights. Recheck switches immediately.
 if(!eco||!lastEco||lampLayer!==layer||lampVersion!==lightingRow.version||lampOrigin.distanceToSquared(p)>.25){
 lampOrigin.copy(p);lampLayer=layer;lampVersion=lightingRow.version;lastEco=eco
 let nearest=lights.filter(a=>a[4]===layer&&lightLevel(a.circuit)).map(a=>[a,(a[0]-p.x)**2+(a[2]-p.z)**2]).sort((a,b)=>a[1]-b[1])
 for(let i=0;i<10;i++){
 let l=nearest[i]?.[0]||[0,0,0,0]
 uni.lamps.value[i].set(...l);uni.radii.value[i]=l[3]
 }
 }
 }
 // Both leaves must see the same reset state throughout this frame.
 let hingeShadow=false
 for(let g of hingeGroups){
 let h=g.hinge,near=g.layer===layer&&hypot(p.x-h.x,p.z-h.z)<(h.radius||doorRadius)
 if(!near&&g.layer===layer&&typeof nearCompanion==='function')near=nearCompanion(h)
 let goal=near?h.angle:0
 if(h.v!==goal){
 let v=forceShadow?goal:h.v+clamp(goal-h.v,-delta*(h.radius?2.12:4.6),delta*(h.radius?2.12:4.6))
 if(abs(v-goal)<.001)v=goal
 let m=g.mesh
 m.matrixAutoUpdate=false
 m.matrix.makeTranslation(h.u,0,h.w).multiply(new T.Matrix4().makeRotationY(v)).multiply(new T.Matrix4().makeTranslation(-h.u,0,-h.w))
 m.matrixWorldNeedsUpdate=true;h.v=v;if(v===goal||abs(v-goal)>1.33)hingeShadow=true
 }
 }
 forceShadow||=hingeShadow
 if(trailMesh)trailMesh.visible=false
 let renew=layer!==1&&(forceShadow||p.distanceToSquared(shadowOrigin)>169)
 const interior=eco&&room&&roomWindows.get(room).length&&inside(room,p.x,p.z,-.5)
 const limits=layer===1?[42,16,10,25]:layer===2?[100,19,12,32]:interior?[44,13,8,21]:[82,16,9,28]
 for(let g of chunks.values()){
 const seasonal=g.variant===snowVariant||g.variant===snowCoach||g.variant===-snowVariant
 if(g.layer!==layer||seasonal&&(snowSeason!==(g.variant>0)||g.variant===snowCoach&&variations.has(7))){g.mesh.visible=g.show=false;continue}
 let d=eco&&g.box?g.box.distanceToPoint(p):p.distanceTo(g.bound.center)-g.bound.radius
 if(eco&&g.lod!==horizonLOD){
  if(d>limits[g.lod]){g.mesh.visible=g.show=false;continue}
 }
 g.show=g.layer===layer&&(!g.variant||seasonal||(g.variant===6?party:g.variant===-6?period!==2:variations.has(abs(g.variant))===(g.variant>0)))&&(g.lod===horizonLOD||d<([quality===0?124:203,quality===0?24:52,quality===0?15:32,quality===0?38:72][g.lod]))
 if(g.views&&g.show){
 const distance=d*(quality===0?1.63:quality===2?.731:1)
 const level=eco?(d<9?0:d<24?1:d<48?2:3):g.layer===0?(distance<32?0:distance<72?1:2):0
 // Flag cloth is a sequence of narrow strips, all needed for a complete silhouette.
 g.mesh.geometry=g.views[eco&&abs(g.variant)===6?0:level]
 }
 // Keep off-camera casters in the sun pass, then cull for the player.
 if(eco&&g.show&&g.box){
  const inView=ecoView.intersectsBox(g.box)
  if(renew){g.mesh.visible=!g.glass&&d<55&&g.lod!==2;g.show=inView;continue}
  g.show=inView
 }
 g.mesh.visible=g.show&&(!renew||!g.glass&&d<68&&g.lod!==2)
 }
 if(renew){
 shadowOrigin.copy(p);forceShadow=false
 effects.forEach(e=>e.visible=false);sky.visible=false;sunCamera.position.copy(p).addScaledVector(lightDir,74);sunCamera.lookAt(p);sunCamera.updateMatrixWorld()
 uni.sunMatrix.value.multiplyMatrices(sunCamera.projectionMatrix,sunCamera.matrixWorldInverse)
 world.overrideMaterial=depthMat;renderer.setRenderTarget(shadow);renderer.render(world,sunCamera);world.overrideMaterial=null
 for(let g of chunks.values())g.mesh.visible=g.show
 }
 effects.forEach(e=>e.visible=layer!==1);sky.visible=layer!==1
 drawReflection(p)
 drawResidents(time)
 if(trailMesh)trailMesh.visible=trailVisible
 renderer.setClearColor(layer===1?0x090f20:0x91cbe7)
 renderer.setRenderTarget(target);renderer.render(world,camera)
 stats={triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,width:target.width,height:target.height}
 renderer.setRenderTarget(null);renderer.render(screen,camera)
}

// A small planar reflection pass confined to the lake. Winter, mines and
// economy mode skip it. Geometry with no contribution to the horizon is culled.
function drawReflection(p){
 const active=quality>0&&layer===0&&camera.rotation.x<.8&&(!snowSeason||p.z>144)&&(p.z>144&&p.x>102&&p.x<450||inPoolArea(p.x,p.z)&&poolRadius(p.x,p.z)<1.91)
 set('waterReflection',active)
 if(!active)return
 const mirror=lakeCamera
 mirror.position.set(p.x,-1.82-p.y,p.z)
 mirror.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
 mirror.aspect=camera.aspect;mirror.fov=camera.fov+5.7;mirror.near=.047;mirror.far=camera.far
 mirror.updateProjectionMatrix();mirror.updateMatrixWorld()
 uni.lakeMatrix.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 let hidden=[]
 for(let g of chunks.values())if(g.show&&g.lod!==horizonLOD&&(g.lod===2||g.lod>0&&g.bound.center.distanceTo(p)>g.bound.radius+26)){
 g.mesh.visible=false;hidden.push(g.mesh)
 }
 set('lakeTex',null);set('reflecting',true)
 effects.forEach(e=>e.visible=false)
 renderer.setRenderTarget(lakeMirror);renderer.render(world,mirror)
 set('reflecting',false);set('lakeTex',lakeMirror.texture)
 for(let mesh of hidden)mesh.visible=true
 effects.forEach(e=>e.visible=true)
}
// RG store contact shade and canopy density, B shoreline, A local daylight.
function undergrowth(){
 const w=2048,h=1280,c=document.createElement('canvas')
 c.width=w;c.height=h
 let a=c.getContext('2d');a.fillStyle='#000';a.fillRect(0,0,w,h);a.globalCompositeOperation='lighter'
 function stamp(x,z,r,col){
 let u=x*3.6+185,v=z*3.6+91
 r*=3.6
 const g=a.createRadialGradient(u,v,0,u,v,r)
 g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)')
 a.fillStyle=g;a.fillRect(u-r,v-r,r*2,r*2)
 }
 for(let [x,z] of trees){
 stamp(x,z,3.22,'#c50000');stamp(x,z,5.63,'#280000')
 stamp(x+3.031,z-3.331,6.367,'#009b00')
 }
 for(let v of collisions){
 if(v.layer!==0||v.b>1.08||v.h<.33)continue
 let r=max(v.w,v.d)
 if(r<.66){stamp(v.x,v.z,r+.62,'#990000');continue}
 for(let i=-r;i<=r;i+=.716){
 let x=v.w>v.d?v.c:v.s,z=v.w>v.d?-v.s:v.c
 stamp(v.x+x*i,v.z+z*i,min(2.1,min(v.w,v.d)+1.23),'#710000')
 }
 }
 const pix=a.getImageData(0,0,w,h)
 for(let j=683;j<1186;j++)for(let i=687;i<1663;i++){
 let x=(i-185)/3.6,z=(j-91)/3.6
 let height=ground(x,z)
 pix.data[(j*w+i)*4+2]=round(255*clamp(1.06+(height+.91)*1.946))
 }
 // Bake soft transitions only within the affected rectangles. Reuse the
 // existing texture read on mobile, including the mip chain for distant trees.
 for(const [x,z,rx,rz,strength] of clearings){
 const u=x*3.6+185,v=z*3.6+91,r=rx*3.6,s=rz*3.6
 for(let j=max(0,floor(v-s));j<min(h,v+s);j++)
 for(let i=max(0,floor(u-r));i<min(w,u+r);i++){
 const t=((i-u)/r)**2+((j-v)/s)**2
 if(t>=1)continue
 const k=4*(j*w+i)+3
 pix.data[k]=mix(255*clamp(.26+strength*.67),pix.data[k],easeBank((t-.32)/.68))
 }
 }
 const tex=new T.DataTexture(new Uint8Array(pix.data.buffer),w,h)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}

// The remote view shares vertex buffers with the close mesh. Only index lists differ.
function remoteMesh(geo,area){
 const p=geo.attributes.position.array,I=geo.index.array
 const visible=[]
 for(let i=0;i<I.length;i+=3){
 const a=3*I[i],b=3*I[i+1],c=3*I[i+2]
 const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2],x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2]
 let size=(v*z-w*y)**2+(w*x-u*z)**2+(u*y-v*x)**2
 if(size>area*area)visible.push(I[i],I[i+1],I[i+2])
 }
 if(visible.length>.91*I.length)return geo
 const g=new T.BufferGeometry()
 for(let key in geo.attributes)g.setAttribute(key,geo.attributes[key])
 g.setIndex(visible);g.boundingSphere=geo.boundingSphere
 return g
}

