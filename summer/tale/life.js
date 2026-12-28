// Eye centres and radii in the original art's top-left pixel coordinates.
// The first three views are front, three-quarter and profile. Back views
// have no visible eyes. Mirroring happens before this lookup, in sheet UVs.
const winterEyes={
 mz_normal:[null,[478,127,12,9,519,126,7,9],[810,125,5,8]],
 mz_love:[null,[482,125,12,10,521,126,8,9],[818,124,5,9]],
 mz_out_normal:[[144,140,13,9,192,139,13,9],[486,134,12,9,524,134,7,9],[807,135,6,9]],
 dv_normal:[[172,126,13,8,215,126,12,8],[520,123,12,8],[816,125,7,8]],
 me_coat:[[158,103,11,6,203,103,11,6],[489,102,11,6,523,102,6,6],[798,103,7,6]],
 sl_coat:[[138,136,14,10,192,134,14,10],[488,133,13,10,528,131,7,10],[817,133,6,10]],
 un_normal:[[145,127,12,8,193,127,12,8],[488,127,11,7,527,128,7,7],[802,128,5,7]],
 us_coat:[[133,159,14,12,187,159,14,12],[468,158,13,12,513,153,8,12],[812,157,5,11]],
 us_normal:[null,[503,124,13,10,538,125,5,9],[808,123,6,9]],
 us_seated:[null,[468,184,14,12,513,185,9,12],[790,186,7,11]]
}
const winterPortraitEyes={
 mz:[165,451,16,11,227,450,16,11],
 dv:[187,333,16,10,242,338,16,9],
 us:[197,518,18,12,260,518,18,12],
 un:[127,420,16,9,187,420,16,9],
 sl:[154,393,14,11,212,390,19,12],
 lunch:[927,375,39,22,1063,374,39,22]
}
// Reactions between the scripted poses. The character listens, then reacts
// partway through the line. Never replace the source cue used for blocking.
const winterReactions={
 14:'mz normal2',20:'mz surprise',26:'mz normal2',37:'mz normal',
 89:'sl_normal',96:'sl_tired',106:'sl_smile',108:'sl_tired',
 128:'us dontlike',134:'us normal',139:'us smile',142:'us normal',150:'us normal',
 184:'mz laugh',188:'mz smile',190:'mz normal2',191:'mz normal2',192:'mz normal2',
 196:'mz surprise',197:'mz surprise',209:'mz love',215:'mz love',216:'mz love',217:'mz love',
 245:'dv smile_night',249:'dv normal_night',265:'dv smile',
 292:'un normal',297:'un smush',306:'un smush',314:'un smile',315:'un smile'
}

function winterPerformance(seed,texture){
 const u={
  motion:{value:new T.Vector3()},blink:{value:0},skin:{value:new T.Vector3()},
  leftEye:{value:new T.Vector4()},rightEye:{value:new T.Vector4()},
  previousFace:{value:null},portrait:{value:null},expressionMix:{value:1}
 }
 let elapsed=0,phase=seed*2.39,untilBlink=1.15+seed*.61,double=false
 let name='',cue='',lineTime=0,speaking=false
 function expression(next,cut){
  if(next===name&&!cut)return
  const map=texture(next)
  u.previousFace.value=cut||!name?map:u.portrait.value
  u.portrait.value=map
  u.expressionMix.value=u.previousFace.value===map?1:0
  name=next
 }
 function line(f,key,cut,actor){
  lineTime=0
  speaking=f.speaker===actor
  cue=key&&winterReactions[f.count]||''
  if(!key){name='';return}
  // Consecutive reactions can hold across a narrator's paragraph break.
  if(cut||!cue||name!==cue)expression(key,cut)
 }
 function eyes(box,night=false){
  const a=box||[]
  u.leftEye.value.set(a[0]||0,a[1]||0,a[2]||0,a[3]||0)
  u.rightEye.value.set(a[4]||0,a[5]||0,a[6]||0,a[7]||0)
  if(night)u.skin.value.set(.47,.43,.55)
  else u.skin.value.set(.99,.849,.77)
 }
 function tick(dt,reduced){
  elapsed+=dt;lineTime+=dt
  if(cue&&lineTime>.58){expression(cue,reduced);cue=''}
  if(u.expressionMix.value<1&&u.portrait.value.image)
   u.expressionMix.value=reduced?1:min(1,u.expressionMix.value+dt*6)
  if(reduced)return
  // A quick downstroke, a short closure and a slower rise. The timers
  // run in scene time, so menu pauses cannot consume a blink or a reaction.
  untilBlink-=dt
  const t=-untilBlink
  u.blink.value=clamp(min(t/.065,(.226-t)/.10))
  if(t>.226){
   double=!double&&Math.random()<.12
   untilBlink=double?.12:2.35+Math.random()*3.1
  }
  const cycle=elapsed*(1.52+.14*sin(phase))+phase
  const breath=sin(cycle)+.14*sin(cycle*2-.5)
  const nod=speaking&&lineTime<.7?sin(lineTime*PI/.7)**2:0
  u.motion.value.set(breath,nod,.009*sin(cycle*.54)+.018*nod)
 }
 return {u,line,eyes,tick,snapshot:()=>({expression:name,blink:u.blink.value,
  breath:u.motion.value.x,blend:u.expressionMix.value})}
}

// Lift the rib cage, carry the head with it and rotate it about the neck.
// The lap, shoes and elbows resting on the dining table stay pinned.
const winterPoseGLSL=`
 uniform vec3 motion;
 vec3 pose(vec3 p,float down,float size,float neck){
  float head=1.-smoothstep(.137,.204,down);
  float chest=1.-smoothstep(.21,.46,down);
  vec2 joint=p.xy-vec2(0.,neck);
  p.xy+=head*vec2(-joint.y,joint.x)*motion.z;
  p.x*=1.+.012*motion.x*chest*(1.-head);
  p.y+=size*(.0046*motion.x*chest-.004*motion.y*head);
  return p;
 }`
const winterFaceGLSL=`
 uniform sampler2D portrait,previousFace;
 uniform float blink,expressionMix;
 uniform vec4 leftEye,rightEye;
 uniform vec3 skin;
 vec4 expression(vec2 st){
  vec4 face=texture2D(portrait,st);
  if(expressionMix<1.)face=mix(texture2D(previousFace,st),face,smoothstep(0.,1.,expressionMix));
  return face;
 }
 vec3 lid(vec3 color,vec2 px,vec4 eye){
  if(eye.z==0.)return color;
  vec2 p=(px-eye.xy)/eye.zw;
  float r=abs(p.x);
  if(r>1.14||abs(p.y)>1.3)return color;
  float edge=1.-smoothstep(.83,1.12,length(vec2(r,p.y*.86)));
  float lash=mix(-1.23+.53*p.x*p.x,.40-.38*p.x*p.x,blink);
  float cover=1.-smoothstep(lash-.09,lash+.09,p.y);
  float lower=smoothstep(mix(1.08,.39,blink),mix(1.20,.49,blink),p.y);
  vec3 shade=skin*(.967+.055*p.y);
  color=mix(color,shade,edge*max(cover,lower)*smoothstep(0.,.4,blink));
  float stroke=(1.-smoothstep(.075,.185,abs(p.y-lash)))*(1.-smoothstep(.79,1.05,r));
  return mix(color,skin*vec3(.23,.17,.22),stroke*smoothstep(.0,.28,blink));
 }
 vec3 eyelids(vec3 color,vec2 px){
  if(blink<=0.)return color;
  return lid(lid(color,px,leftEye),px,rightEye);
 }`
