// A detached joint hierarchy per resident, flattened into shared shape batches.
// Local +Z faces forward. Only the batches are attached to the Three scene.
function residentModel(person){
 const {i,seated}=person,girl=i===1||i===2||i===5
 const skin=[0xf0b487,0xffcea3,0xf5bf9c,0xf4bb86,0xd59468,0xffc596][i]
 const hair=[0x57312a,0xb85b30,0x493138,0xc38a42,0x302937,0x824528][i]
 const cloth=0xfff3d9,navy=[0x34436a,0x275776,0x354468,0x415881,0x334361,0x28567a][i]
 const scarf=0xe73532,shoe=i===5?0xa7372f:0x583831
 const pieces=[]
 function joint(parent,x=0,y=0,z=0){
  const o=new T.Object3D()
  if(parent)parent.add(o)
  o.position.set(x,y,z)
  return o
 }
 function part(parent,shape,c,x,y,z,w,h,d,detail=0){
  const o=joint(parent,x,y,z)
  o.scale.set(w,h,d)
  o.shape=shape;o.tint=c;o.detail=detail
  pieces.push(o)
  return o
 }
 const roundPart=(parent,...args)=>part(parent,'round',...args)
 const boxPart=(parent,...args)=>part(parent,'box',...args)
 const taper=(parent,...args)=>part(parent,'taper',...args)
 const root=joint(),torso=joint(root),head=joint(torso,0,.439,0)
 root.scale.setScalar(person.scale)
 // Shirt tucked behind the belt. A folded kerchief sits above the placket.
 taper(torso,cloth,0,.206,0,.379,.356,.243)
 roundPart(torso,cloth,0,.355,0,.39,.11,.241)
 roundPart(torso,navy,0,0,0,.36,.203,.245)
 taper(torso,0x58372f,0,.041,0,.333,.049,.226,1)
 boxPart(torso,0xffc958,0,.041,.11,.061,.036,.015,1)
 taper(torso,skin,0,.43,0,.149,.132,.148)
 for(const s of [-1,1]){
  const collar=boxPart(torso,scarf,s*.059,.318,.118,.048,.2,.025)
  collar.rotation.z=-s*.65
  boxPart(torso,scarf,s*.029,.181,.127,.042,.117,.02).rotation.z=s*.42
  boxPart(torso,scarf,s*.062,.32,-.115,.051,.188,.023).rotation.z=-s*.71
  boxPart(torso,cloth,s*.089,.371,.109,.055,.086,.034,1).rotation.z=s*.42
 }
 roundPart(torso,0xff4a34,0,.244,.131,.07,.064,.05)
 roundPart(torso,0xe9a239,.112,.279,.106,.045,.045,.019,1)
 if(i===1)taper(torso,navy,0,-.107,0,.505,.235,.418).rotation.z=PI
 // Head, fringe, ears, eyes and a small articulated mouth.
 part(head,'smooth',skin,0,.175,0,.371,.412,.349)
 part(head,'smooth',hair,0,.242,-.044,.41,.355,.368)
 const eyes=[],tails=[]
 for(const s of [-1,1]){
  roundPart(head,skin,s*.179,.152,0,.057,.091,.053,1)
  roundPart(head,hair,s*.162,.222,.051,.075,.184,.104,1).rotation.z=s*.12
  const eye=joint(head,s*.074,.17,.159)
  eye.rotation.y=s*.35
  roundPart(eye,0xfff7e7,0,0,0,.066,.079,.019,1)
  roundPart(eye,0x312739,-s*.003,0,.008,.047,.072,.018)
  roundPart(eye,0xffffff,-.009,.017,.017,.015,.018,.009,2)
  boxPart(head,hair,s*.077,.228,.156,.069,.013,.018,2).rotation.z=-s*.11
  roundPart(head,0xe78d73,s*.114,.117,.124,.057,.021,.014,2).rotation.y=s*.65
  boxPart(head,0x9f4543,s*.016,.09,.157,.035,.009,.01,2).rotation.z=s*.27
  eyes.push(eye)
 }
 roundPart(head,skin,0,.136,.169,.033,.04,.028,2)
 const mouth=roundPart(head,0x8b413e,0,.087,.158,.061,.012,.015,1)
 for(let k=-1;k<=1;k++){
  const bang=roundPart(head,hair,k*.091,.301-.014*k,.121-abs(k)*.017,.169,.145,.106)
  bang.rotation.z=.34+.15*k
 }
 if(i===0||i===5){
  const cap=joint(head,0,.295,0)
  cap.rotation.set(-.09,i===0?.16:-.2,-.077)
  roundPart(cap,i===0?0xf3e6c8:scarf,0,.039,.001,.468,.261,.464)
  roundPart(cap,i===0?navy:0xaa3027,0,-.014,.184,.392,.038,.278)
  roundPart(cap,i===0?scarf:cloth,0,.054,.199,.066,.066,.023,1)
 }
 if(girl){
  roundPart(head,hair,0,.138,-.101,.369,.32,.221)
  if(i===2){
   for(const s of [-1,1])roundPart(head,hair,s*.164,.131,-.025,.107,.264,.216)
  }else for(const s of (i===1?[-1,1]:[0])){
   const tail=joint(head,s*.157,.153,-.141)
   tails.push(tail)
   roundPart(tail,cloth,0,.022,0,.118,.062,.081)
   for(let j=0;j<4;j++){
    const w=.104-.012*j
    roundPart(tail,hair,s*.014*j,-.032-j*.064,-.017*j,w,.11,w)
   }
   roundPart(tail,scarf,s*.046,-.221,-.05,.089,.044,.079,1)
  }
 }
 if(i===3){
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    boxPart(head,0x49382c,s*.077,.172+j*.045,.179,.117,.013,.014,1)
    boxPart(head,0x49382c,s*.077+.053*j,.172,.179,.012,.095,.014,1)
   }
  }
  boxPart(head,0x49382c,0,.183,.18,.068,.012,.011,1)
 }
 if(i===0){
  boxPart(torso,0x8f5335,0,.22,.146,.046,.505,.02).rotation.z=.74
  boxPart(torso,0x8f5335,0,.22,-.121,.046,.505,.02).rotation.z=.74
  boxPart(torso,0xa3532a,.193,.039,0,.111,.213,.282).rotation.z=-.09
  boxPart(torso,0xc67837,.252,.07,0,.027,.109,.294)
  boxPart(torso,0xfac065,.269,.033,0,.021,.051,.047,1)
 }
 const arms=[],legs=[]
 for(const s of [-1,1]){
  const upper=joint(torso),lower=joint(torso),hand=joint(torso)
  taper(upper,skin,0,.56,0,.099,.94,.101).rotation.z=PI
  roundPart(upper,cloth,0,.182,0,.156,.71,.164)
  taper(upper,cloth,0,.42,0,.143,.305,.151)
  roundPart(lower,skin,0,.01,0,.091,.31,.088,1)
  taper(lower,skin,0,.48,0,.092,1,.092).rotation.z=PI
  roundPart(hand,skin,0,0,0,.096,.128,.093)
  roundPart(hand,skin,-s*.043,.02,.019,.047,.062,.04,2)
  arms.push({s,upper,lower,hand})
  const thigh=joint(root),shin=joint(root),foot=joint(root)
  taper(thigh,skin,0,.57,0,.151,.96,.15).rotation.z=PI
  taper(thigh,navy,0,.245,0,.181,.733,.199).rotation.z=PI
  roundPart(shin,skin,0,.018,0,.129,.35,.127)
  taper(shin,skin,0,.49,0,.117,.96,.113).rotation.z=PI
  taper(shin,cloth,0,.754,0,.11,.56,.115).rotation.z=PI
  taper(shin,navy,0,.54,0,.115,.055,.121,1)
  roundPart(foot,shoe,0,-.018,.039,.138,.119,.229)
  roundPart(foot,0x322836,0,-.052,.037,.143,.048,.237,1)
  boxPart(foot,cloth,0,.029,.081,.078,.017,.022,1).rotation.x=.22
  legs.push({s,thigh,shin,foot})
 }
 const book=joint(torso,0,.185,.324)
 if(i===2){
  for(const s of [-1,1]){
   const cover=joint(book,s*.1,0,0)
   cover.rotation.z=s*.185
   boxPart(cover,0x267176,0,0,0,.205,.029,.238)
   boxPart(cover,0xffedbd,0,.022,0,.19,.028,.219,1)
   boxPart(cover,0x66929a,0,.037,-.018,.114,.006,.115,1)
   boxPart(cover,0x719492,0,.037,.068,.135,.006,.009,2)
  }
 }
 // Lengths are solved in local space. A knee bends forward, an elbow down
 // and out. This also plants feet on the paving below the bench.
 const up=new T.Vector3(0,1,0),axis=new T.Vector3(),pole=new T.Vector3(),bend=new T.Vector3()
 function point(bone,a,b){
  axis.subVectors(b,a)
  bone.scale.y=axis.length()
  bone.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 function solve(first,second,end,len,px,py,pz){
  const start=first.position
  axis.subVectors(end,start)
  const h=sqrt(max(0,len*len-axis.lengthSq()*.25))
  axis.normalize()
  pole.set(px,py,pz)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  bend.lerpVectors(start,end,.5).addScaledVector(pole,h)
  second.position.copy(bend)
  point(first,start,bend)
  point(second,bend,end)
 }
 for(const o of pieces){o.updateMatrix();o.matrixAutoUpdate=false}
 mouth.matrixAutoUpdate=true
 return {root,torso,head,book,arms,legs,tails,eyes,mouth,pieces,solve}
}

function poseResident(p,t,ball){
 const {root,torso,head,arms,legs,eyes,tails,mouth,book,solve}=p.model
 const {i,seated,step,phase,turn,dance,reach,lift}=p
 const clock=t+i*1.43,breathe=sin(2.97*clock),beat=t*TAU*1.88+i*PI
 p.clock=clock
 const chat=p.speech!==''||p.greeting,gesture=chat?.5+.5*sin(clock*5.7):0
 const sit=p.sitBlend??(seated?1:0),lean=4*sit*(1-sit)
 const move=sin(phase)*step,wave=p.wave,look=p.look
 const support=-cos(phase-.13)*step
 const sway=.009*sin(clock*1.83)+.025*support+.076*dance*sin(beat*.5)
 const hip=mix(.868+(.064-p.y)/p.scale-.031*move*move-.057*dance*(.6+.4*cos(beat))-.038*reach*(1-lift),.496/p.scale+.087,sit)
 root.position.set(p.x,p.y,p.z)
 root.rotation.y=p.yaw
 torso.position.set(sway,hip,0)
 torso.rotation.set(.08*sit+.034*step+.012*breathe+.043*reach+.43*lean,
   .116*move+.19*dance*sin(beat*.5)+.2*look,-.018*sin(clock*2.2)-.041*support-.083*dance*sin(beat*.5))
 const peer=mix(i<2?p.side*(.24+.14*sin(clock*1.36))*(1-turn):0,-p.side*(.18+.41*turn),sit)
 const tilt=mix(i>=4&&ball.active?-clamp((ball.y-1.4)*.27,0,.43):0,(i===2?.39:.25)*(1-.73*turn),sit)-.26*lean
 head.rotation.set(mix(tilt,p.pitch,p.attention)+.043*breathe+.065*gesture,
   peer*(1-p.attention)+.08*sin(clock*1.43)+look*.8-.078*move,.045*sin(clock*2.4)-.084*wave+.03*support,'YXZ')
 for(const tail of tails)tail.rotation.x=.28+.22*move+.11*sin(clock*4.6)
 for(const eye of eyes)eye.scale.y=abs(sin(clock*.889))<.047?.09:1
 mouth.scale.y=chat?.014+.027*abs(sin(t*15)):.012
 book.rotation.x=.53+.057*breathe-.3*lean
 book.scale.setScalar(p.carryBook?1:max(.001,clamp((sit-.6)*2.5)))
 for(const {s,thigh,shin,foot} of legs){
  // Advance the planted foot backwards at the walking pace; round off
  // the faster return stroke above ground. The outer lane has longer steps.
  const stroke=(phase/TAU+(s>0?.22:.72)+1)%1
  // 56% support, with brief double contact. Match the ground velocity
  // at both ends of the swing instead of stopping the ankle mid-stride.
  const u=min(1,stroke/.44),rise=sin(PI*u),swing=step*rise*rise
  const stride=step*(i===1?.295:.267)*(4*u*u*(3-2*u)-4*stroke-1.12)
  // Roll over the toe on departure and the heel on contact. Account for
  // both overhangs of the sole so the toe never sinks through the slab.
  const roll=step*rise*(.086+.46*cos(PI*u))
  const clearance=.076*cos(roll)+max(.178*sin(roll),-.071*sin(roll))
  const tap=dance*max(0,s*cos(beat*.5))
  thigh.position.set(sway+s*.075,hip,0)
  const stance=s*(p.sitBlend!=null?.027:i>=4?.096:.025)*(1-step)
  foot.position.set(s*(.099-.024*step+.009*swing+.049*dance+.024*reach),clearance+(.064-p.y)/p.scale+.049*swing+.066*tap,
   mix(stride+tap*.145+stance,.535+s*.027,sit))
  foot.rotation.set(roll,s*(.118-.056*step),0,'YXZ')
  solve(thigh,shin,foot.position,mix(.404,.379,sit),0,0,1)
 }
 for(const {s,upper,lower,hand} of arms){
  upper.position.set(s*.181,.344,0)
  const swing=-s*step*sin(phase-.12)
  const x=s*(.221+.009*breathe+.009*swing*swing)
  const rest=p.carryBook?1:sit
  let hx=mix(x,s*(i===2?.189:.142),rest)
  let hy=mix(-.151+.054*swing*swing+.024*swing+.009*step*cos(phase*2),i===2?.194:.117,rest)
  let hz=mix(.046+.193*swing+.014*step*sin(phase*2),i===2?.315:.31,rest)
  if(!p.carryBook){hx+=s*.052*lean;hz+=.151*lean;hy+=.03*lean}
  if(chat&&s===-p.side&&i!==2&&i<4){
   hy+=.285+.119*gesture;hz=.273+.059*gesture
   hx=s*(.294+.107*gesture)
  }
  if(i>=4){
   hx=mix(hx,s*.127,reach);hy=mix(hy,.205+.222*lift,reach);hz=mix(hz,.432,reach)
  }
  if(dance){
   hx=mix(hx,s*(.393+.103*cos(beat*.5)),dance)
   hy=mix(hy,.426+.279*s*sin(beat*.5),dance)
   hz=mix(hz,.21+.106*cos(beat),dance)
  }
  if(s===1&&wave>0){
   hx=mix(hx,.393+.103*sin(clock*11.8),wave)
   hy=mix(hy,.674+.044*sin(clock*5.9),wave)
   hz=mix(hz,.164,wave)
  }
  hand.position.set(hx,hy,hz)
  solve(upper,lower,hand.position,.262,s*.4,-.85,-.68)
 }
 root.updateMatrixWorld(true)
}

// Camp colours are display-referred before the final full-screen pass. Sample
// the existing sun depth map without invalidating the cached scenery shadows.
function residentBatches(group){
 const outfit=new T.ShaderMaterial({
  uniforms:{sun:uni.sun,sunMatrix:uni.sunMatrix,depthSun:uni.depthSun,night:uni.night,evening:uni.evening,party:uni.party,clock:uni.clock},
  vertexShader:`
   uniform mat4 sunMatrix;
   uniform sampler2D depthSun;
   uniform vec3 sun;
   uniform float evening,night,clock;
   uniform bool party;
   varying vec3 pigment;
   void main(){
    vec4 p=instanceMatrix*vec4(position,1.);
    mat3 m=mat3(instanceMatrix);
    vec3 n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
    vec3 q=(sunMatrix*p).xyz*.5+.5;
    float sunlit=step(q.z-.0005,textureLod(depthSun,q.xy,0.).r);
    vec3 fill=mix(vec3(.65,.71,.85),vec3(.86,.72,.75),evening);
    vec3 key=mix(vec3(.44,.402,.32),vec3(.38,.21,.10),evening);
    vec3 light=fill*(.94+.12*n.y)+key*sunlit*smoothstep(-.18,.57,dot(n,sun));
    vec3 moon=vec3(.32,.41,.61)*(.97+.18*n.y);
    if(party)moon+=.29+.13*sin(vec3(.4,2.8,5.)+clock*2.1+p.x*.55);
    float rim=1.-abs(dot(n,normalize(cameraPosition-p.xyz)));
    pigment=instanceColor*mix(light,moon,night)+vec3(.068,.048,.033)*rim*rim;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`varying vec3 pigment;
   void main(){gl_FragColor=vec4(pigment,1.);}`
 })
 const shadowMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;
   void main(){v=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;
   void main(){gl_FragColor=vec4(.055,.083,.14,.46*(1.-smoothstep(.12,1.,dot(v,v))));}`
 })
 function batch(geometry,capacity,material=outfit){
  const mesh=new T.InstancedMesh(geometry,material,capacity)
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.layers.set(1)
  group.add(mesh)
  return mesh
 }
 const batches={
  smooth:batch(new T.SphereGeometry(.5,12,8),16),
  round:batch(new T.SphereGeometry(.5,7,5),300),
  box:batch(new T.BoxGeometry(),168),
  taper:batch(new T.CylinderGeometry(.5,.393,1,8),124),
  shade:batch(new T.PlaneGeometry().rotateX(-H),16,shadowMat)
 }
 const palette=new Map(),matrix=new T.Matrix4(),size=new T.Vector3()
 function put(kind,transform,tint){
  const b=batches[kind],k=b.count++
  b.setMatrixAt(k,transform)
  if(tint!==undefined){
   if(!palette.has(tint))palette.set(tint,new T.Color().setRGB(...rgb(tint)))
   b.setColorAt(k,palette.get(tint))
  }
 }
 function shade(x,y,z,w,d,a){
  put('shade',matrix.makeRotationY(a).scale(size.set(w,1,d)).setPosition(x,y+.015,z))
 }
 function actor(p){
  const detail=p.d<7?2:p.d<(quality?16:11)?1:0
  for(const part of p.model.pieces){
   if(part.detail>detail)continue
   put(!detail&&part.shape==='smooth'?'round':part.shape,part.matrixWorld,part.tint)
  }
  const f=p.seated?.55:0
  shade(p.x+f*sin(p.yaw),.064,p.z+f*cos(p.yaw),.84,.55,p.yaw)
  if(!p.seated&&period!==2)shade(p.x+.37,p.y,p.z-.38,.63,1.78,-.78)
 }
 function volley(ball){
  // Equatorial stripe and end caps share the rounded head geometry.
  matrix.makeRotationFromEuler(spin.set(ball.spin,.33,ball.spin*.27)).setPosition(ball.x,ball.y,ball.z)
  put('smooth',matrix.scale(size.setScalar(.227)),0xfff4cd)
  put('smooth',matrix.scale(size.set(1.027,.68,1.027)),0xde402d)
  put('smooth',matrix.scale(size.set(1.008,.52,1.008)),0x245882)
  shade(ball.x,.064,ball.z,.46,.36,0)
 }
 const spin=new T.Euler()
 const all=Object.values(batches)
 function begin(){for(const b of all)b.count=0}
 function finish(){
  for(const b of all){
   b.visible=b.count>0
   if(!b.visible)continue
   b.instanceMatrix.needsUpdate=true
   if(b.instanceColor)b.instanceColor.needsUpdate=true
  }
 }
 return {begin,actor,volley,finish}
}

// One depth-tested bubble for the closest conversation, independent of chat.
function plazaSpeech(group){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=108
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
 const sign=new T.Sprite(new T.SpriteMaterial({map:texture,depthWrite:false}))
 sign.layers.set(1);group.add(sign)
 const hud=document.querySelector('.hud')
 let last=''
 return p=>{
  sign.visible=!!p&&!hud.classList.contains('hidden')
  if(!sign.visible)return
  const text=p.greeting||p.speech
  if(text!==last){
   last=text
   ctx.clearRect(0,0,768,108)
   ctx.font='600 34px "Segoe UI", sans-serif'
   const x=384,w=min(752,ctx.measureText(text).width+68)
   ctx.fillStyle='#fff8e8'
   ctx.beginPath();ctx.roundRect(x-w/2,4,w,78,36);ctx.fill()
   ctx.beginPath();ctx.moveTo(x-16,79);ctx.lineTo(x,102);ctx.lineTo(x+16,79);ctx.fill()
   ctx.fillStyle='#322736';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.fillText(text,x,42,w-42)
   texture.needsUpdate=true
  }
  const h=p.d*min(innerWidth/8.4,clamp(innerHeight*.065,42,58))/innerHeight*2*Math.tan(camera.fov*PI/360)
  sign.scale.set(h*768/108,h,1)
  sign.position.set(p.x,p.y+(p.seated?1.46:1.82)*p.scale+h*.55,p.z)
 }
}

let plazaLife
function drawResidents(time){
 const cam=camera.position
 if(layer!==0||abs(cam.x-plaza.m*S)>52||abs(cam.z-plaza.n*S-8)>48){
  if(plazaLife)plazaLife.hide()
  return
 }
 plazaLife??=createPlazaLife()
 plazaLife.draw(time)
}

function createPlazaLife(){
 const group=new T.Group(),speak=plazaSpeech(group)
 if(typeof campCast!=='undefined'&&campCast.plaza){
  world.add(group);camera.layers.enable(1)
  return campCast.plaza({group,speak,benches:campBenches,origin:plaza,S,isNight:()=>period===2})
 }
 const {people,ball,sample}=plazaProgramme()
 const view=new T.Frustum(),body=new T.Sphere(new T.Vector3(),1.16),screenPos=new T.Vector3()
 const greetings=[
  ['Привет! С нами круг?','В столовую тоже через площадь?'],
  ['Привет! Смотри, какие облака!','А мы тебя уже видели у ворот.'],
  ['Тебя тоже нарисовать?','Хочешь посмотреть наш альбом?'],
  ['Садись, тут в тени хорошо.','Привет! Мы рисуем площадь.'],
  ['Привет! Осторожно, мяч!','Нам бы ещё одного в команду!'],
  ['За нас болеешь?','Считай, сколько раз поймаю!']
 ]
 for(const p of people)Object.assign(p,{model:residentModel(p),next:0,until:-1,inside:false,visits:0,attention:0,shift:0})
 const batches=typeof campCast==='undefined'?residentBatches(group):campCast.company(group,people)
 world.add(group)
 camera.layers.enable(1)
 let last=-1,cooldown=0,speaker,ballVisible
 function hide(){
  if(!group.visible)return
  group.visible=false
  for(const p of people){p.visible=false;p.inside=false;p.shift=0}
  speaker=null;ballVisible=false
 }
 function draw(time){
  const online=window.summer?.online?.id||window.summer?.duo?.slot
  const t=time+(online?performance.timeOrigin*.001:0)
  const dt=clamp(time-last,0,.1)
  last=time
  sample(t,period,party)
  batches.sample?.(t,ball)
  for(const p of people)if(p.seated){
   p.carryBook=p.i===2
   const goal=p.rise?0:1
   p.sitTime=clamp((p.sitTime??1)+(goal?1:-1)*dt/1.16)
   const f=p.sitTime
   p.sitBlend=f*f*(3-2*f)
   const forward=(1-p.sitBlend)*.535*p.scale
   p.x+=sin(p.yaw)*forward;p.z+=cos(p.yaw)*forward
  }
  group.visible=true
  camera.updateMatrixWorld()
  view.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const cam=camera.position
  let visitor
  for(const p of people){
   // Leave the visitor some space. Separate the walkers to opposite sides
   // of their lane, without adding a moving obstacle to the navigation mesh.
   if(p.i<2&&p.active){
    const tangent=p.yaw-p.side*1.44*p.turn
    const nx=cos(tangent)*p.side,nz=-sin(tangent)*p.side
    const dx=cam.x-p.x,dz=cam.z-p.z
    const along=abs(dx*nz-dz*nx),across=dx*nx+dz*nz
    const offset=across<-.18?-.26:clamp(.77-across,0,.74)
    const goal=offset*clamp((2-along)/1.3)*clamp((across+1.04)*2)
    p.shift=mix(p.shift,goal,1-Math.exp(-5*dt))
    p.x-=nx*p.shift;p.z-=nz*p.shift
   }
   const dx=cam.x-p.x,dz=cam.z-p.z
   p.d=hypot(dx,dz)
   body.center.set(p.x,p.y+.85,p.z)
   p.visible=p.active&&p.d>.42&&p.d<(quality?43:32)&&view.intersectsSphere(body)
   if(p.d>4.8||!p.active)p.inside=false
   if(!p.visible){p.attention=0;continue}
   const a=atan2(dx,dz)-p.yaw
   p.angle=atan2(sin(a),cos(a))
   screenPos.set(p.x,p.y+(p.seated?1.23:1.5)*p.scale,p.z).project(camera)
   p.focus=abs(screenPos.x)<.83&&abs(screenPos.y)<.82&&screenPos.z>0
   if(!p.inside&&p.focus&&p.d<3.45&&abs(p.angle)<1.95&&(!visitor||p.d<visitor.d))visitor=p
  }
  if(visitor){
   // Only one greeting for the group, even if two walkers pass the viewer.
   for(const p of people)if(p.d<4.4)p.inside=true
   if(time>=cooldown&&time>=visitor.next){
    visitor.until=time+2.7;cooldown=time+7;visitor.next=time+30
    visitor.hello=party?'Идёшь танцевать?':period===2?'Тише, уже отбой…':greetings[visitor.i][visitor.visits++%2]
   }
  }
  batches.begin()
  speaker=null
  for(const p of people){
   if(!p.visible)continue
   const left=p.until-time
   p.greeting=left>0&&left<=2.7&&p.d<5?p.hello:''
   const look=p.d<4&&abs(p.angle)<1.9
   p.attention=mix(p.attention,look?1:0,1-Math.exp(-7*dt))
   p.look=p.attention*clamp(p.angle,-1.2,1.2)
   p.pitch=-atan2(cam.y-p.y-(p.seated?1.27:1.48)*p.scale,p.d)
   p.wave=p.greeting&&p.i<4?clamp(min(2.7-left,left-.38)*3.6):0
   if(p.focus&&(p.greeting||p.speech)&&p.d<8.5&&(!speaker||p.greeting||!speaker.greeting&&p.d<speaker.d))speaker=p
   poseResident(p,t,ball)
   batches.actor(p)
  }
  body.center.set(ball.x,ball.y,ball.z)
  ballVisible=ball.active&&view.intersectsSphere(body)&&body.center.distanceTo(cam)<(quality?43:32)
  if(ballVisible)batches.volley(ball)
  batches.finish()
  speak(speaker)
 }
 function snapshot(){
  return {residents:people.filter(p=>p.active).map(p=>({
   name:p.name,lookId:p.lookId,frame:p.frame,sit:p.sitBlend,x:p.x,y:p.y,z:p.z,yaw:p.yaw,action:p.rise?'stand':p.action,visible:p.visible,wave:p.wave>0&&p.visible
  })),line:speaker?.greeting||speaker?.speech||'',ball:ballVisible?{...ball}:null}
 }
 return {draw,hide,snapshot}
}
