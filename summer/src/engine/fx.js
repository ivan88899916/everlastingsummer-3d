// Additive glow projected around actual lamp meshes. Occlusion is depth-tested.
function makeEffects(){
 const objects=[]
 function points(p,lum,frag,vs){
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('datum',new T.Float32BufferAttribute(lum,3))
 let mat=new T.ShaderMaterial({uniforms:uni,transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false,
 vertexShader:'uniform sampler2D switches; attribute vec3 datum; varying vec3 tint; uniform float night,evening,clock;uniform bool winter,party,garlands; uniform vec2 pixel;'+vs,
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
 if(datum.z>.5&&!garlands){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;tint=vec3(0.);return;}
 vec4 v=viewMatrix*vec4(position,1.);
 v.z+=.31;
 gl_Position=projectionMatrix*v;
 float k=night+evening*.42;
 if(datum.z<-.5)k*=texture2D(switches,vec2((.5-datum.z)/256.,.5)).r;
 if((datum.y==2.)!=winter||v.z>-.48)k=0.;
 tint=(position.y>3.74?vec3(.26,.76,1.):vec3(1.,.857,.458))*k;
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
 glowPoints.geometry.setDrawRange(0,uni.garlands.value?Infinity:lampCount)
 }
 let dust=[],ids=[]
 for(let j=0;j<1494;j++){dust.push(R(-1,1),R(-1,1),R(-1,1));ids.push(R(0,TAU),R(0,1),R(0,1))}
 points(dust,ids,`gl_FragColor=vec4(tint*pow(max(0.,1.-4.*d),2.),1.);`,
 roomMask+`
 void main(){
 vec3 range=winter?vec3(24.,14.,24.):vec3(45.,8.,45.);
 vec3 pos=position*range;
 if(winter){pos.y-=clock*(.914+datum.y);pos.x+=clock*.436+.39*sin(clock+datum.x);}
 else{pos.y+=.4*sin(clock+datum.x);pos.x+=1.04*sin(clock*.428+datum.x);}
 vec3 offset=mod(pos-cameraPosition+range*.5,range)-range*.5;
 pos=offset+cameraPosition;
 float a=max(0.,1.-length(offset)/range.x*2.)*smoothstep(.6,2.,length(offset));
 vec4 v=viewMatrix*vec4(pos,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp((winter?.028:.056)/(pixel.y*max(.1,-v.z)),1.,8.);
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
 return objects
}

