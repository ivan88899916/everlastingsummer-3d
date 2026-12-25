// Additive glow projected around actual lamp meshes. Occlusion is depth-tested.
function makeEffects(){
 const objects=[]
 function points(p,lum,frag,vs){
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('datum',new T.Float32BufferAttribute(lum,3))
 let mat=new T.ShaderMaterial({uniforms:uni,transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false,
 vertexShader:'uniform sampler2D switches; attribute vec3 datum; varying vec3 tint; uniform float night,evening,clock;uniform bool winter,campSnow,party,garlands; uniform vec2 pixel;'+vs,
 fragmentShader:'varying vec3 tint;void main(){vec2 uv=gl_PointCoord-.5;float d=dot(uv,uv);'+frag+'}'})
 let pts=new T.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=1001;world.add(pts);objects.push(pts)
 return pts
 }
 let glow=[],keys=[]
 for(const light of lights){
 let [x,y,z,r,l,source]=light
 if(l===1||!source)continue
 glow.push(x,y,z);keys.push(r,l,-light.circuit)
 }
 const lampCount=glow.length/3
 for(const [x,y,z,r] of festoon){glow.push(x,y,z);keys.push(r,3,0)}
 const winterCount=glow.length/3
 // Drape short strands over the boughs of the two rows of trees. The bulbs
 // have real positions and share a depth-tested draw with the lamp glows.
 dress(516301,()=>onPlaza(()=>{
 for(let s of [-1,1])for(let tree=0;tree<6;tree++){
 const z0=-3+7.46*tree
 for(let j=0;j<16;j++){
 const x0=R(7.79,10.51),x1=R(7.41,10.042),len=R(1.4,4.18)
 const z=R(-3.35,3.35-len*.7),high=R(4.081,7.43),rise=R(-.958,.972),sag=R(.431,1.441)
 const n=round(len*R(5.39,7.211)),phase=R(0,TAU)
 for(let i=0;i<=n;i++){
 const t=i/n,a=t*PI,dx=.467*sin(phase+2.63*a)
 const y=high+rise*t-sag*sin(a)+.074*cos(phase+5.*a)
 glow.push(...xyz([s*(mix(x0,x1,t)+dx),y,z0+z+len*t]))
 keys.push(R(.46,1.183),0,R(1,492))
 }
 }
 }
 }),0)
  const glowPoints=points(glow,keys,`
 float fall=pow(max(0.,1.-4.*d),4.);
 gl_FragColor=vec4(tint*(.47*fall+.32*exp(-d*110.)+.94*exp(-d*1600.)),1.);
 `,`void main(){
 if((datum.y==3.&&!campSnow)||datum.z>.5&&!garlands){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;tint=vec3(0.);return;}
 vec4 v=viewMatrix*vec4(position,1.);
 v.z+=.31;
 gl_Position=projectionMatrix*v;
 float k=night+evening*.42;
 if(datum.z<-.5)k*=texture2D(switches,vec2((.5-datum.z)/256.,.5)).r;
 if((datum.y==2.)!=winter||v.z>-.48)k=0.;
 tint=(position.y>3.74?vec3(.26,.76,1.):vec3(1.,.857,.458))*k;
 if(campSnow){
  k=night+.92*evening+.19;
  if(datum.z<-.5)k*=texture2D(switches,vec2((.5-datum.z)/256.,.5)).r;
  if(datum.y==2.||v.z>-.48)k=0.;
  tint=vec3(1.,.54,.179)*k;
  if(datum.y!=3.&&position.y<3.74)tint*=.46;
  if(datum.y==3.){
   tint*=1.44+.19*sin(clock*1.28+position.x*4.1+position.z);
   tint*=1.-smoothstep(32.,58.,-v.z);
  }
 }
 if(datum.z>.5){
 float phase=datum.z;
 vec3 cool=mix(vec3(.132,.384,1.),vec3(.176,1.,.952),.5+.5*sin(phase*3.12));
 vec3 violet=mix(vec3(.943,.383,.981),vec3(.39,.176,1.),.5+.5*cos(phase*4.49));
 tint=mix(cool,violet,smoothstep(-.17,.46,sin(phase+.881*position.y)))*(.758+.266*sin(clock*1.63+phase))*k;
 tint*=1.-smoothstep(31.,62.,-v.z);
 }
 gl_PointSize=k>0.?clamp(datum.x*.27/(pixel.y*-v.z),2.,164.):1.;
 }`)
 // Ordinary walks only draw the lamps. The light strings have thousands of bulbs.
 glowPoints.onBeforeRender=()=>{
 glowPoints.geometry.setDrawRange(0,uni.garlands.value?Infinity:uni.campSnow.value?winterCount:lampCount)
 }
 let dust=[],ids=[]
 for(let j=0;j<1494;j++){dust.push(R(-1,1),R(-1,1),R(-1,1));ids.push(R(0,TAU),R(0,1),R(0,1))}
 points(dust,ids,`gl_FragColor=vec4(tint*pow(max(0.,1.-4.*d),2.),1.);`,
 roomMask+`
 void main(){
 bool frost=winter||campSnow;
 vec3 range=frost?vec3(24.,14.,24.):vec3(45.,8.,45.);
 vec3 pos=position*range;
 if(campSnow){
  pos.y-=clock*(.51+datum.y*.62);
  pos.x+=clock*.26+.42*sin(clock*.63+datum.x);
  pos.z+=.28*sin(clock*.87+datum.z*5.);
 }else if(winter){pos.y-=clock*(.914+datum.y);pos.x+=clock*.436+.39*sin(clock+datum.x);}
 else{pos.y+=.4*sin(clock+datum.x);pos.x+=1.04*sin(clock*.428+datum.x);}
 vec3 offset=mod(pos-cameraPosition+range*.5,range)-range*.5;
 pos=offset+cameraPosition;
 float a=max(0.,1.-length(offset)/range.x*2.)*smoothstep(.6,2.,length(offset));
 vec4 v=viewMatrix*vec4(pos,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp((campSnow?.033+.057*datum.z:winter?.028:.056)/(pixel.y*max(.1,-v.z)),1.,campSnow?14.:8.);
 if(campSnow){
  // Open-sided roofs are outside the room lighting volumes.
  vec2 stage=mat2(.92866,.37092,-.37092,.92866)*(pos.xz-vec2(263.304,28.152));
  vec2 basins=mat2(.98455,-.17509,.17509,.98455)*(pos.xz-vec2(175.072,98.095));
  if(inLitRoom(pos.xz,.07)||
     (abs(stage.x)<6.88&&abs(stage.y+2.)<3.3&&pos.y<8.8)||
     (abs(basins.x)<5.42&&abs(basins.y)<2.2&&pos.y<3.36))a=0.;
  tint=mix(vec3(.94,.967,1.),vec3(1.,.896,.785),evening*.7)*a*(.58+.67*datum.z);
 }else
 if(winter){
 if(pos.z>12.&&pos.z<18.43&&pos.x>7.58&&pos.x<18.62&&pos.y<28.54)a=0.;
 if(abs(pos.x+.323)<6.03&&abs(pos.z-1.959)<1.266&&pos.y<3.224)a=0.;
 if(abs(pos.x)<2.961&&abs(pos.z-8.399)<1.226&&pos.y<3.)a=0.;
 tint=vec3(.82,.89,1.)*a;
 }
 else{
 float pulse=.5+.5*sin(clock*(1.19+datum.y*.97)+datum.x);
 tint=mix(vec3(.87,.83,.49),vec3(1.,.69,.24),evening)*(.76+.24*pulse);
 tint=mix(tint,vec3(.62,1.,.28)*2.35,night);
 tint*=a*pulse*pulse*max(.0,1.-abs(pos.y-1.22)/1.74);
 if(inLitRoom(pos.xz,.0))tint=mix(tint,vec3(.6,.48,.28)*a*(1.-night)*.24,roomBlend);
 }
 }`)
 // Thin plumes from the bathhouse and boiler room drift with the snow.
 const steam=[],phases=[]
 for(const top of chimneyTops)for(let i=0;i<24;i++){
  steam.push(...top)
  phases.push(i/24,i*2.4,.94+.19*cos(i*1.6))
 }
 points(steam,phases,`gl_FragColor=vec4(tint*pow(max(0.,1.-4.*d),2.),1.);`,`
 void main(){
  float t=fract(datum.x+clock*.147);
  vec3 p=position+vec3(2.9*t*t+.31*t*sin(datum.y+clock),4.3*t,.56*t*cos(datum.y));
  vec4 v=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=clamp((.65+2.68*t)*datum.z/(pixel.y*max(.1,-v.z)),1.,192.);
  float fade=(1.-smoothstep(25.,68.,-v.z))*smoothstep(.01,.14,t)*(1.-t);
  tint=campSnow?vec3(.067,.071,.081)*fade*(1.-.42*night):vec3(0.);
 }`)
 return objects
}

