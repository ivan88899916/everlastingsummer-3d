// Local +Z is forward. Positions are in units of stature, phase is one
// complete stride. A grounded shoe moves backwards at the runner's speed.
function winterStep(f,run,stride,gain,pelvis){
 const contact=mix(.566,.385,run)
 const t=clamp((f-contact)/(1-contact))
 const ease=x=>x*x*(3-2*x)
 const release=mix(.79,.65,run)
 const roll=ease(clamp((f/contact-release)/(1-release)))*(1-ease(t))
 const toe=roll*mix(.38,.72,run)+.24*run*sin(PI*t)**2-.12*cos(TAU*f)
 const pitch=toe*gain
 const swing=sin(PI*t)**2
 // Release the heel first. On the return the foot passes below the hip,
 // then reaches forward with a low heel just before contact.
 const travel=ease(t)-.059*run*swing
 const forward=stride*(contact*mix(.436,.337,run)-f+travel)
 const z=gain*forward+.088*(1-cos(pitch))+.056*sin(pitch)
 const clearance=.056*cos(pitch)+max(.098*sin(pitch),-.023*sin(pitch))
 const lift=gain*mix(.024,.074,run)*swing*(1.32-.78*t)
 // Ease into extension rather than locking the knee for one frame just
 // before touchdown. Keep the horizontal trajectory of the heel intact.
 const reach=hypot(pelvis-clearance-lift,z)
 const length=reach<.465?reach:.465+.007*Math.tanh((reach-.465)/.007)
 const angle=Math.asin(clamp(z/length,-1,1)),bend=Math.acos(length/.474)
 return {hip:-angle-bend,knee:2*bend,foot:angle-bend+pitch}
}

function winterGait(){
 const rig=new T.Group()
 rig.visible=false
 world.add(rig)
 function cloth(rgb,tuck=0){
  return new T.ShaderMaterial({
   uniforms:{ink:{value:new T.Vector3(...rgb)},light:{value:new T.Vector3(1,1,1)},tuck:{value:tuck}},
   vertexShader:`
    varying vec3 N;
    uniform float tuck;
    void main(){
     N=normalMatrix*normal;
     vec4 v=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*v;
     // The illustrated hem crosses the middle of the body. Keep the upper
     // joint under that layer even when the near knee swings towards us.
     vec4 behind=projectionMatrix*(v-vec4(0.,0.,tuck*smoothstep(-.16,-.025,position.y),0.));
     gl_Position.z=behind.z*gl_Position.w/behind.w;
    }`,
   fragmentShader:`
    varying vec3 N;
    uniform vec3 ink,light;
    void main(){
     vec3 n=normalize(N);
     float rim=smoothstep(.08,.42,abs(n.z));
     float shade=.78+.25*smoothstep(-.34,.62,dot(n,vec3(-.64,.43,.6)));
     gl_FragColor=vec4(ink*light*shade*(.49+.51*rim),1.);
    }`
  })
 }
 const tights=cloth([.36,.264,.255]),leather=cloth([.204,.145,.164])
 const thigh=cloth([.36,.264,.255],.19)
 thigh.uniforms.ink=tights.uniforms.ink
 thigh.uniforms.light=tights.uniforms.light
 const sole=cloth([.10,.076,.112]),trim=cloth([.31,.234,.238])
 const ball=new T.SphereGeometry(1,16,10)
 function piece(parent,geometry,material,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,material)
  m.layers.set(1)
  m.position.set(x,y,z)
  parent.add(m)
  return m
 }
 function leg(side){
  const hip=new T.Group(),knee=new T.Group(),foot=new T.Group()
  rig.add(hip);hip.add(knee);knee.add(foot)
  const segment=(parent,profile,material)=>piece(parent,
   new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16),material)
  segment(hip,[[.025,-.239],[.029,-.183],[.039,-.09],[.043,-.028],[.041,.004],[.032,.028],[0,.04]],thigh)
  piece(knee,ball,tights).scale.set(.026,.029,.027)
  segment(knee,[[.018,-.235],[.019,-.18],[.024,-.117],[.029,-.071],[.026,-.033],[.025,0]],tights)
  segment(knee,[[.027,-.25],[.026,-.22],[.03,-.196],[.03,-.169]],leather)
  segment(knee,[[.029,-.182],[.033,-.18],[.033,-.164],[.023,-.164]],trim)
  piece(foot,ball,leather,0,-.014,.013).scale.set(.029,.034,.047)
  piece(foot,ball,leather,0,-.032,.043).scale.set(.032,.021,.065)
  piece(foot,ball,sole,0,-.048,.04).scale.set(.033,.008,.069)
  piece(foot,ball,sole,0,-.047,-.009).scale.set(.028,.01,.028)
  const contactShade=new T.ShaderMaterial({
   uniforms:{weight:{value:1}},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 st;void main(){st=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 st;uniform float weight;void main(){gl_FragColor=vec4(.042,.032,.098,weight*exp(-4.*dot(st,st)));}'
  })
  const stamp=piece(rig,new T.PlaneGeometry(.174,.32),contactShade)
  stamp.rotation.x=-H
  stamp.renderOrder=-2
  function plant(phase,pace,stride,pelvis,gain){
   const f=(phase+(side===1?.5:0))%1
   const joint=winterStep(f,pace,stride,gain,pelvis)
   hip.position.set(side*.036,pelvis,0)
   hip.rotation.x=joint.hip
   knee.position.y=-.237
   knee.rotation.x=joint.knee
   foot.position.y=-.237
   foot.rotation.x=joint.foot
   const shin=joint.hip+joint.knee,tilt=shin+joint.foot
   const z=-.237*(sin(joint.hip)+sin(shin))
   const y=pelvis-.237*(cos(joint.hip)+cos(shin))
   stamp.position.set(side*.036,.003,z+.04*cos(tilt)-.05*sin(tilt))
   contactShade.uniforms.weight.value=.56*Math.exp(-18*max(0,y-.057))
  }
  return {plant}
 }
 const legs=[leg(-1),leg(1)]
 const running=winterRunner(rig,cloth,piece,ball)
 function step(p,state){
  const {pos,yaw,d,speed,intensity,stand}=state
  const height=winterStature[p.model],run=speed>2
  const cycles=run?1.51+.19*(speed-2.1):1.11+.37*(speed-1.42)
  const stride=speed/(cycles*height)
  const phase=d/(stride*height),gain=intensity*intensity*(3-2*intensity)
  const pace=run?1:0
  const bounce=cos((phase*2-(run?.36:.535))*TAU)
  const pelvis=mix(.522,run?.495-.014*bounce:.503+.016*bounce,gain)
  const lift=pelvis-.51
  const u=p.uniforms
  rig.visible=stand===1&&intensity>0
  p.shadow.visible=!rig.visible
  running.visible=run
  const hem={mz_normal:.529,mz_out_normal:.562,mz_love:.521,us_normal:.517,un_normal:.553,dv_normal:.544}[p.model]
  u.stride.value.set(rig.visible?hem:0,lift-(1-stand)*.154,
   gain*.055*sin(yaw-p.mesh.rotation.y),sin(phase*TAU)*gain)
  if(!rig.visible)return
  rig.position.copy(pos)
  rig.rotation.y=yaw
  rig.scale.setScalar(height)
  const night=p.model==='un_normal'
  tights.uniforms.ink.value.set(...(night?[.145,.12,.237]:[.36,.264,.255]))
  trim.uniforms.ink.value.set(...(p.model==='us_normal'?[.89,.78,.68]:[.31,.234,.238]))
  for(const mat of [tights,leather,sole,trim])mat.uniforms.light.value.copy(u.tint.value).multiply(u.bodyLight.value)
  for(const leg of legs)leg.plant(phase,pace,stride,pelvis,gain)
  if(run)running.update(p,phase,pelvis,gain)
 }
 return {step,hide(){rig.visible=false}}
}

// During a run the hands cannot stay in the original dialogue pose.
// Keep the illustrated face and hair, with a jointed figure below the collar.
function winterRunner(rig,cloth,piece,ball){
 const root=new T.Group(),torso=new T.Group()
 rig.add(root);root.add(torso)
 const sweater=cloth([.68,.42,.32]),wrist=cloth([.23,.14,.12])
 const skin=cloth([1,.84,.73]),red=cloth([.87,.17,.105])
 const ivory=cloth([.99,.92,.81]),pleats=cloth([.32,.22,.25])
 const fabric=cloth([.73,.46,.33])
 // Embroidered bands and the hanging scarf follow the turn of the chest.
 fabric.uniforms.outfit={value:0}
 fabric.vertexShader='varying vec3 localPt;\n'+fabric.vertexShader.replace('void main(){','void main(){localPt=position;')
 fabric.fragmentShader=`
  varying vec3 localPt;
  varying vec3 N;
  uniform float outfit;
  uniform vec3 ink,light;
  void main(){
   vec3 n=normalize(N);
   float x=abs(localPt.x),y=localPt.y,z=localPt.z;
   vec3 color=ink;
   vec3 cream=vec3(.99,.91,.78),scarf=vec3(.78,.135,.087);
   if(outfit==0.){
    float band=abs(x-.049+.022*(.3-y));
    if(z>0.&&band<.024&&y>.078)color=band>.021?vec3(1.,.64,.39):scarf;
    if(z<0.&&x<.057&&y>.102)color=x>.054?cream:scarf;
   }else if(outfit==1.){
    float diamond=abs(fract((x+.01)*18.)-.5)+abs(y-.095)*13.;
    if(diamond>.3&&diamond<.46)color=cream;
    if(z<0.&&y>.232+6.*x*x)color=y<.238+6.*x*x?cream:scarf;
   }else if(z>0.&&x<.026&&y>.14)color=vec3(.015,.32,.235);
   if(z>0.&&outfit<2.){
    float v=y-.218-x*1.4;
    if(v>0.)color=v>.009?vec3(.79,.885,.94):vec3(.28,.18,.14);
    if(abs(x)<.011&&y>.153+x*1.32)color=scarf;
   }
   float rim=smoothstep(.055,.38,abs(n.z));
   float shade=.76+.31*smoothstep(-.3,.77,dot(n,vec3(-.64,.43,.6)));
   float fold=sin(224.*y+19.*x)*.035*(1.-smoothstep(.075,.14,y));
   gl_FragColor=vec4(color*light*(shade+fold)*(.48+.52*rim),1.);
  }`
 function form(parent,profile,material,depth=1,flute=0){
  const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),flute?96:24)
  const a=geo.attributes.position
  for(let i=0;i<a.count;i++){
   const wave=1+flute*cos(24*atan2(a.getX(i),a.getZ(i)))
   a.setXYZ(i,a.getX(i)*wave,a.getY(i),a.getZ(i)*wave*depth)
  }
  geo.computeVertexNormals()
  return piece(parent,geo,material)
 }
 function oval(parent,material,x,y,z,w,h,d){
  const m=piece(parent,ball,material,x,y,z)
  m.scale.set(w,h,d)
  return m
 }
 form(torso,[[.073,.032],[.091,.04],[.092,.055],[.079,.078],[.08,.1],[.071,.145],
  [.078,.20],[.088,.235],[.084,.275],[.078,.292],[.055,.306],[.033,.319],[0,.321]],fabric,.81)
 const waist=form(root,[[.103,-.036],[.098,-.01],[.087,.045],[.073,.069],[0,.07]],pleats,.89,.022)
 const piping=form(waist,[[.103,-.032],[.102,-.029]],ivory,.89,.022)
 const neck=oval(torso,skin,0,.319,0,.029,.045,.029)
 const collar=oval(torso,ivory,0,.314,0,.042,.016,.043)
 const knot=oval(torso,red,0,.295,.053,.017,.021,.016)
 const scarf=oval(torso,red,0,.302,0,.071,.027,.064)
 function sleeve(side){
  const shoulder=new T.Group(),elbow=new T.Group()
  torso.add(shoulder);shoulder.add(elbow)
  shoulder.position.set(.082*side,.278,0)
  elbow.position.y=-.156
  form(shoulder,[[.026,-.162],[.03,-.15],[.027,-.135],[.03,-.12],[.031,-.076],
   [.035,-.015],[.033,.002],[.023,.018],[0,.026]],sweater)
  oval(elbow,sweater,0,0,0,.029,.03,.03)
  form(elbow,[[.022,-.142],[.031,-.134],[.029,-.126],[.032,-.116],[.031,-.075],[.028,-.025],[.027,0]],sweater)
  form(elbow,[[.021,-.151],[.025,-.15],[.026,-.134]],wrist)
  form(elbow,[[.0255,-.146],[.0265,-.143]],ivory)
  oval(elbow,skin,0,-.17,0,.02,.032,.023)
  oval(elbow,skin,-.009*side,-.166,.014,.012,.019,.014)
  return (swing,gain)=>{
   // The arm on the side of the leading foot trails, elbow bent. Wrists
   // travel slightly toward the centre line on the forward swing.
   const drive=-side*swing
   shoulder.rotation.set(.08+gain*(.06+.61*drive),-.16*side,.13*side,'ZXY')
   elbow.rotation.set(-.29-gain*(1.11-.09*drive),0,-side*(.055+.11*gain*(1-drive)))
  }
 }
 const arms=[sleeve(-1),sleeve(1)]
 const joint=new T.Vector3(),up=new T.Vector3(0,1,0)
 root.update=(p,phase,pelvis,gain)=>{
  const us=p.model==='us_normal',winter=p.model==='un_normal'
  const swing=cos(TAU*(phase+.015)),lean=(.025+.155*gain)
  torso.position.y=pelvis
  torso.rotation.set(lean,swing*.12*gain,.026*gain*sin(TAU*phase),'YXZ')
  waist.position.y=pelvis
  waist.rotation.set(.04*gain,-.095*gain*swing,.028*gain*sin(TAU*phase))
  for(const drive of arms)drive(swing,gain)
  fabric.uniforms.outfit.value=us?0:winter?2:1
  fabric.uniforms.ink.value.set(...(us?[.72,.455,.34]:winter?[.115,.10,.274]:[.83,.679,.522]))
  sweater.uniforms.ink.value.copy(fabric.uniforms.ink.value)
  skin.uniforms.ink.value.set(...(winter?[.02,.31,.21]:[1,.84,.73]))
  neck.visible=collar.visible=knot.visible=!winter
  scarf.visible=winter
  red.uniforms.ink.value.set(...(winter?[.016,.322,.222]:[.87,.17,.105]))
  piping.visible=!winter
  pleats.uniforms.ink.value.set(...(winter?[.088,.084,.219]:[.32,.22,.25]))
  for(const mat of [sweater,wrist,skin,red,ivory,pleats,fabric])
   mat.uniforms.light.value.copy(p.uniforms.tint.value)
  const cut=us?.165:winter?.179:.18
  // Match the sprite's neck pivot to the rotated shoulders in camera space.
  joint.set(0,.324,.005).applyQuaternion(torso.quaternion)
  joint.applyAxisAngle(up,rig.rotation.y-p.mesh.rotation.y)
  p.uniforms.neck.value.set(joint.x,joint.y+pelvis-(1-cut),joint.z+.026)
  p.uniforms.stride.value.x=cut
 }
 return root
}
