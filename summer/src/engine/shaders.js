const vertex=`
attribute float cell;
attribute vec3 tint;
varying vec3 vN,vP,vC;
varying vec2 vT;
flat varying float id;
uniform float clock;
uniform bool campSnow;
void main(){
 vT=uv; id=cell; vN=mat3(modelMatrix)*normal; vC=tint*4.;vP=(modelMatrix*vec4(position,1.)).xyz;
 if(campSnow&&(cell==7.||cell==15.||cell==-30.)){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(cell==-10.)vP.z+=.064*sin(position.x*4.+clock*3.);
 if(cell>=1.&&cell<=15.){
 // Long waves of wind across the grove, with faster movement at the tips.
 float breeze=sin(clock*1.18-dot(position.xz,vec2(.41,.26)));
 float flutter=sin(clock*2.37+position.y+dot(position.xz,vec2(.63,-.77)));
 float bend=(cell==7.||cell==15.)?.055*uv.y*uv.y:.083*smoothstep(2.5,8.,position.y);
 vP.xz+=bend*vec2(.79*breeze+.34*flutter,.38*breeze-.21*flutter);
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`
const baseFrag=`
varying vec3 vN,vP,vC;
varying vec2 vT;
flat varying float id;
uniform sampler2D atlas;
uniform float clock,evening,night;
uniform bool campSnow;
vec4 samplePaint(float cell,vec2 coord){
 vec2 offset=vec2(mod(cell,8.),7.-floor(cell/8.));
 return texture2D(atlas,(offset+.01465+coord*.9707)*.125);
}
`
const roomMask=`
uniform int roomKind;
uniform vec4 roomBounds;
uniform vec2 roomAxes;
uniform float roomBlend;
// Apply the active room's light only to surfaces within its rotated walls.
bool inLitRoom(vec2 point,float margin){
 if(roomKind==0)return false;
 vec2 d=point-roomBounds.xy;
 vec2 local=vec2(dot(d,vec2(roomAxes.x,-roomAxes.y)),dot(d,roomAxes.yx));
 return all(lessThan(abs(local),roomBounds.zw+margin));
}
`
const glassFrag=baseFrag+roomMask+`
uniform bool winter;
uniform sampler2D paint;
void main(){
 vec3 ray=normalize(vP-cameraPosition),n=normalize(vN);
 vec3 r=reflect(ray,n);
 float grazing=pow(1.-abs(dot(n,ray)),2.);
 bool coach=vC.r>.93;
 bool inside=inLitRoom(vP.xz,.06)||(winter&&cameraPosition.y>20.);
 if(coach&&winter)inside=abs(cameraPosition.z-1.959)<1.252&&abs(cameraPosition.x+.323)<5.96;
 vec2 q=r.xy+vec2(r.z*.587,-.029*abs(r.z));
 vec3 grain=texture2D(paint,q*vec2(1.441,1.97)).rgb;
 float tree=1.-smoothstep(-.177,.077,r.y+.173*grain.r+.118*grain.g-.11);
 vec3 col=mix(vec3(.632,.834,.949),vec3(.143,.328,.353),tree);
 col=mix(col,vec3(1.,.703,.522),evening*.419);
 float a=clamp(.192+.49*grazing+.061*grain.r,0.,.87);
 if(coach){
 col=mix(vec3(.086,.146,.21),col,.147+.278*grain.g);
 a=min(.91,.514+.294*grazing);
 if(inside){
 a=.279+.287*grazing;
 col=mix(vec3(.847,.903,1.),vec3(.457,.761,.954),winter?1.:.13);
 }
 }else if(inside){
 a*=mix(1.,.244,winter?1.:roomBlend);
 // Keep a soft daylight veil on the far panes when viewed through a door.
 if(!winter&&dot(ray,n)>0.){
 float veil=(1.-night)*roomBlend*(1.-.42*evening);
 col=mix(col,vec3(1.,.95,.89),veil);
 a+=.21*veil;
 }
 }
 col=mix(col,winter?vec3(.168,.438,.61):vec3(.047,.115,.228),night*.83);
 if(!coach)a*=1.-.427*night;
 if(campSnow){
  // Frost along the edges of each pane leaves the centre transparent.
  vec2 rim=min(vT,1.-vT);
  vec3 fern=texture2D(paint,vT*.77+vP.xz*.016).rgb;
  float d=min(rim.x,rim.y);
  float frost=1.-smoothstep(.006,.113,d+.084*(fern.r-.56)-.066*(1.-smoothstep(.01,.21,vT.y)));
  col=mix(col,vec3(.76,.88,.99)*(.77+.33*fern.b-.32*night),frost);
  a=mix(a,.72,frost);
 }
 gl_FragColor=vec4(col,a);
}
`
const shadowFrag=baseFrag+`
void main(){
 if(id==-14.||id==-16.)discard;
 if(id>0. && samplePaint(id,vT).a<.49)discard;
 gl_FragColor=vec4(1.);
}`
const mainFrag=baseFrag+roomMask+`
uniform sampler2D paint,depthSun,canopy,switches;
uniform vec2 windOffset;
uniform float lightsOn;
uniform mat4 sunMatrix,lakeMatrix;
uniform sampler2D lakeTex;
uniform bool waterReflection,reflecting;
uniform vec3 sun,lamps[10];
uniform float radii[10],shadowSize,fogRange;
uniform int paneCount;
uniform vec3 panePos[12];
uniform vec4 paneDir[12];
uniform bool below,torch,winter,party,garlands,mist;
uniform bool eco;
vec4 grit(vec2 q){return texture2D(paint,q);}
float visibility(vec3 p,vec3 n){
 vec4 s=sunMatrix*vec4(p+n*.032,1.);
 vec3 q=s.xyz*.5+.5;
 float f=smoothstep(.399,.49,max(abs(q.x-.5),abs(q.y-.5)));
 if(f>=1.)return .83;
 float v=0.;
 float b=.00020+.00018*(1.-abs(dot(n,sun)));
 if(eco)return mix(step(q.z-b*1.4,textureLod(depthSun,q.xy,0.).r),.83,f);
 for(int j=0;j<4;j++){
 vec2 off=vec2(j%2,j/2)-.5;
 v+=step(q.z-b,textureLod(depthSun,q.xy+off*1.3/shadowSize,0.).r);
 }
 return mix(v*.25,.83,f);
}
float edge(float a,float size){
 float w=max(.001,fwidth(a));return (1.-smoothstep(size-w,size+w,abs(fract(a+.5)-.5)))*(1.-smoothstep(.21,.55,w));
}
void main(){
 if(reflecting&&(vP.y<-.906||id==-8.))discard;
 vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);
 vec3 V=cameraPosition-vP;
 float dist=length(V);
 vec3 col=vC;
 // The far shore has its own atmospheric perspective, independent of the
 // quality-dependent camp fog. The car windows pick up the evening light.
 if(id==-20.||id==-21.||id==-22.){
 vec3 haze=mix(mix(vec3(.65,.83,.94),vec3(1.,.68,.59),evening),vec3(.081,.162,.291),night);
 vec3 paintCol=col*(.89+.11*abs(vN.y));
 paintCol*=mix(mix(vec3(1.),vec3(.94,.64,.65),evening),vec3(.12,.23,.42),night);
 float air=id==-22.?.84:.32+.18*smoothstep(540.,940.,dist);
 if(id==-21.)paintCol+=vec3(1.,.65,.27)*(.44*evening+.89*night);
 gl_FragColor=vec4(mix(paintCol,haze,air),1.);
 return;
 }
 if(id==-14.){
 if(texture2D(switches,vec2(vC.r,.5)).r<.5||(vP.x<88.&&vP.z>225.)||night+evening<.5||dist<2.4||dot(vN,V)<0.||winter)discard;
 float u=sin(floor(vP.x*.13)+floor(vP.z*.081));
 bool rearPane=abs(dot(vP.xz-vec2(226.044,96.048),vec2(-.17509,.98455))+15.33)<.566&&vP.x>215.&&vP.x<242.;
 if(campSnow){
  float rim=sin(3.14159*vT.x)*sin(3.14159*vT.y);
  vec3 amber=mix(vec3(.96,.46,.19),vec3(1.,.846,.48),rim);
  gl_FragColor=vec4(amber*(.87+.1*vT.y+.04*sin(vT.x*75.)),1.);return;
 }
 if(u<-.31+.61*evening&&!rearPane)discard;
 if(rearPane)u=vP.x<222.?.809:-.47;
 float f=smoothstep(.05,.57,vT.y)*.34+.564+.094*sin(vT.x*61.);
 vec3 windowTint=mix(vec3(.59,.816,.984),vec3(1.,.877,.531),smoothstep(-.16,.76,u));
 gl_FragColor=vec4(mix(windowTint,vec3(1.,.748,.419),evening)*f,1.);
 return;
 }
 bool leaf=id>=1.&&id<=15.;
 bool grass=id==7.||id==15.;
 bool emit=id==-9.&&(winter||texture2D(switches,vec2(vT.x,.5)).r>.5);
 if(id>0.){
 vec4 tex=samplePaint(id,vT);
 if(tex.a<.39||(leaf&&abs(dot(normalize(V),n))<.132))discard;
 col*=tex.rgb;
 }
 vec2 uv=abs(n.y)>.62?vP.xz:vec2(abs(n.x)>.68?vP.z:vP.x,vP.y);
 vec4 a=grit(uv*.066),b=grit(uv*.37),c=grit(uv*1.36);
 float brush=(a.r-.5)*.36+(b.g-.5)*.26+(c.b-.5)*.26;
 if(below){
 float crust=smoothstep(.53,.721,a.g*.56+b.r*.29+c.b*.15+(.21-.14*vP.y));
 col*=1.01+brush*.779-.313*crust;
 col=mix(col,col*vec3(.78,1.03,1.089),smoothstep(.36,.72,a.b));
 if(id==-2.)col*=vec3(.77,.866,.91)*(1.018-.49*edge(uv.y*4.97,.036));
 if(vP.y<.15)col*=.864+1.119*(c.g-.5);
 }
 float sunlit=below?0.:visibility(vP,n);
 ${snowLighting}
 vec2 trees=vec2(0.);
 float bounce=1.;
 if(!winter&&!below&&id!=-8.&&vP.y<3.4){
 vec4 cover=texture2D(canopy,(vP.xz*3.6+vec2(185.,91.))/vec2(2048.,1280.));
 trees=cover.rg;
 bounce=mix(cover.a,1.,smoothstep(1.8,3.4,vP.y));
 vec2 shadeUV=uv+windOffset*trees.g;
 float pattern=grit(shadeUV*vec2(.293,.457)).g*.5+grit(shadeUV*vec2(1.23,1.026)).b*.33+grit(uv*.044).r*.17;
 float leaves=smoothstep(.556,.594,pattern+.127*trees.y);
 sunlit*=1.-leaves*mix(.55,.94,night+evening)*smoothstep(.072,.577,trees.y);
 sunlit+=.41*smoothstep(.597,.689,pattern)*(1.-sunlit)*trees.y;
 }
 bool indoor=inLitRoom(vP.xz,-.012);
 bool windowLightActive=indoor&&paneCount>0;
 if(!below&&!winter&&night<.5&&!indoor&&vP.y<5.48&&!leaf&&id!=-8.){
 // Small breaks in the projected canopy along the facade and the edge of the square.
 vec2 plane=vP.xz-vP.y*sun.xz/sun.y;
 vec2 d=plane-vec2(226.044,96.048);
 float across=abs(dot(d,vec2(.98455,.17509)));
 float along=dot(d,vec2(-.17509,.98455));
 float walk=smoothstep(2.7,8.256,across)*(1.-smoothstep(10.56,12.,across))*smoothstep(1.,6.,along)*(1.-smoothstep(31.,39.,along));
 float door=1.-smoothstep(4.56,9.59,length(plane-vec2(101.8,117.1)));
 float homestead=1.-smoothstep(3.08,6.36,length(plane-vec2(${(leaderCabin[0]*S-.43).toFixed(3)},${(leaderCabin[1]*S+1.57).toFixed(3)})));
 float t=smoothstep(.03,.541,trees.g)*mix(.39,.619,evening);
 float canopy=max(max(door*.83,homestead*.684),max(t,walk*.86));
 if(canopy>.062){
 plane+=windOffset;
 float p=grit(plane*.097).b*.33+grit(plane*.311).r*.37+grit(plane*.819).g*.213+grit(plane*2.1).b*.087;
 float shade=smoothstep(.51,.534,p+.046*(canopy-.6));
 sunlit=clamp(sunlit*(1.-shade*canopy)+smoothstep(.519,.639,1.-p)*canopy*.35*(1.-sunlit),0.,1.);
 }
 }
 float side=dot(n,sun);
 float light=clamp(.23+side*1.25,.0,1.);
 if(leaf){light=.96;sunlit=mix(sunlit,.817,grass?.23:.508);
 if(!grass){
 float translucent=pow(max(0.,dot(-V/dist,sun)),2.);
 col*=1.089+translucent*.298;
 col+=vec3(.082,.116,.034)*translucent;
 if(id==8.||id==9.){
 col*=vec3(1.279,1.074,1.161);
 col+=vec3(.081,.003,.041)*smoothstep(.274,.61,col.r);
 }
 if(!winter){
 float litLeaf=smoothstep(.25,.53,col.g)*smoothstep(.17,.72,vT.y);
 col*=vec3(1.038,1.062,.962)+vec3(.097,.088,.027)*litLeaf;
 col+=vec3(.098,.099,.047)*litLeaf;
 }
 }
 }
 if(id==-1.){
 float sw=grit(uv*.017).r;
 col*=1.+brush*1.84+.25*(sw-.5);
 col=mix(col,vec3(.31,.58,.35),smoothstep(.5,.76,a.g)*.79);
 col=mix(col,vec3(.88,.84,.4),smoothstep(.6,.87,b.r)*.45);
 float sand=1.-smoothstep(-.42,-.01,vP.y+(a.r-.5)*.27);
 if(!below&&!winter){
 vec2 q=vP.xz-vec2(${cove.m*S},${cove.n*S});
 vec2 front=vec2(${cove.s},${cove.c});
 float depth=dot(q,front),crossTrail=abs(dot(q,vec2(front.y,-front.x)));
 float beach=smoothstep(-8.1,-3.8,depth+(a.r-.5)*3.6)*(1.-smoothstep(26.,32.,crossTrail+(b.r-.5)*3.))* (1.-smoothstep(13.,19.,depth));
 sand=max(sand,beach);
 }
 vec3 dune=mix(vec3(.932,.853,.692),vec3(.754,.621,.486),1.-smoothstep(-.94,-.572,vP.y+(a.g-.5)*.14));
 col=mix(col,dune*(1.+brush*.71),sand);
 if(winter)col=vec3(.91,.96,1.)+brush*.3;
 }else if(id==-18.){
 // Slender leaves in half-light under the outer twigs. Sample the leafy
 // centre of the atlas, at two sizes, on a continuous oblique projection.
 vec2 sprig=vec2(vP.x+vP.z*.74-vP.y*.269,vP.y+vP.z*.31-vP.x*.224);
 vec2 warp=.063*(b.rg-.5)+.044*(a.br-.5);
 vec2 frond=.167+.666*abs(fract(sprig*.214+warp)*2.-1.);
 vec2 tip=.22+.56*abs(fract(sprig*vec2(-.39,.315)-warp.yx)*2.-1.);
 vec3 foliage=samplePaint(2.,frond).rgb*.512+samplePaint(3.,tip).rgb*.583;
 float fleck=smoothstep(.374,.627,b.g*.423+c.r*.364+a.b*.213);
 col=mix(col,foliage,.851)*(.839+.321*fleck);
 col+=vec3(.057,.082,.031)*smoothstep(.31,.831,foliage.g)*fleck;
 sunlit=mix(.68,sunlit,.412);
 light=.953;
 }else if(id==-17.){
 // Brush the dirt into the surrounding meadow, with two uneven shoulders.
 float w=abs(vT.y-.5);
 float stroke=(a.g-.5)*.29+(b.r-.5)*.174+(c.b-.5)*.126;
 float lane=1.-smoothstep(.172,.49,w+stroke);
 float color=(a.r-.5)*.392+(b.g-.5)*.247;
 vec3 bank=mix(vec3(.354,.636,.252),vec3(.684,.779,.314),a.r);
 vec3 earth=mix(col,vec3(.969,.735,.449),.282);
 col=mix(bank,earth,lane)*(1.+.742*brush+color*.49);
 sunlit+=lane*.23*(1.-sunlit);
 if(vP.x>287.&&vP.x<337.&&vP.z>165.){
 vec2 q=vP.xz-vec2(${cove.m*S},${cove.n*S});
 float depth=dot(q,vec2(${cove.s},${cove.c}));
 float sand=smoothstep(-8.1,-3.8,depth+(a.r-.5)*3.6);
 col=mix(col,vec3(.932,.853,.692)*(1.+brush*.71),sand*(1.-lane*(1.-smoothstep(-6.,-2.,depth))));
 }
 }else if(id==-2.||id==-5.||id==-12.){
 vec2 uvw=id==-2.?uv:uv.yx;
 float lines=grit(uvw*vec2(.23,4.1)).r;
 col*=1.+brush*.86+(lines-.5)*.31-.24*edge(uvw.y*5.4,.014)*float(id==-2.);
 if(id==-12.)col*=1.-.75*smoothstep(.68,.75,lines);
 }else if(id==-3.){
 // The broad, worn square has much softer joints than the paved lanes.
 vec2 slab=mat2(.98455,-.17509,.17509,.98455)*(vP.xz-vec2(226.044,96.048));
 float promenade=(!winter&&!below&&vP.y<.14&&abs(slab.x)<10.49&&abs(slab.y-14.54)<23.92)?1.:0.;
 float joint=mix(.245,.043,promenade)*max(edge(uv.x*.93,.0067),edge(uv.y*.93,.0067));
 col*=vec3(.907,.957,1.072)*(1.+brush*(1.209+promenade*.354)-joint);
 col=mix(col,vec3(.97,.897,.727),smoothstep(.58,.72,a.r)*.55);
 }else if(id==-4.){
 vec2 g=uv*vec2(3.42,7.7);g.x+=.5*mod(floor(g.y),2.);
 col*=1.+brush*.88-.23*max(edge(g.x,.02),edge(g.y,.039));
 }else if(id==-7.){
 col*=1.+brush*.29-.31*max(edge(uv.x*4.,.018),edge(uv.y*4.,.018));
 }else if(id==-11.){
 col*=1.+brush*.45+.086*cos(uv.x*51.);
 }else if(id==-8.){
 vec2 water=vP.xz*vec2(.097,.271);
 float k=grit(water+clock*vec2(.006,.031)).r+grit(water*1.53-clock*.025).g;
 float sparkle=textureLod(paint,water*2.381+clock*.069,1.23).r;
 float spec=smoothstep(1.22,1.41,k+sparkle*.38)*smoothstep(.50,.66,sparkle);
 float glitter=grit(vP.xz*vec2(.814,2.214)+vec2(0.,.084*clock)).g;
 spec=max(spec,smoothstep(.644,.718,glitter)*smoothstep(.367,.597,sparkle));
 col=mix(vec3(.059,.246,.39),vec3(.481,.682,.726),clamp(k-.44,0.,1.));
 if(vP.z<79.&&vP.x<92.&&vP.y<-.87){
 // Short, sheltered reach under the pines. The open beach keeps its wavelets.
 col=mix(vec3(.066,.227,.246),vec3(.256,.608,.613),smoothstep(.46,1.521,k));
 spec*=.135;
 }
 col=mix(col,vec3(1.,1.,1.),spec*.979);
 col+=smoothstep(26.,98.,dist)*.085;
 if(length(vP.xz-vec2(212.8,191.1))<18.16)col*=vec3(.61,.872,1.021);
 if(vP.z>169.&&vP.x>143.){
 float margin=texture2D(canopy,(vP.xz*3.6+vec2(185.,91.))/vec2(2048.,1280.)).b;
 // The wash rolls over the shallows, leaving a thin broken line behind.
 float swell=sin(clock*1.63+vP.x*.43+1.6*k);
 float edgeDepth=margin+.101*swell+(k-.86)*.19;
 float foam=1.-smoothstep(.018,.106,abs(edgeDepth-.764));
 float shallows=smoothstep(.21,.97,margin);
 col=mix(col,vec3(.313,.756,.716),shallows*.39);
 col=mix(col,vec3(.95,.991,.971),foam*(.32+.57*glitter)+.29*shallows);
 }
 light=1.;
 }else col*=1.+brush*(id==-6.?.91:leaf?.22:.37);
 float key=sunlit*light;
 vec3 dark=col*vec3(.413,.487,.62)+vec3(.035,.057,.113);
 vec3 lit=col*vec3(1.096,1.045,.936)+vec3(.03,.021,.005);
 if(leaf){
 dark=col*vec3(.55,.68,.87)+vec3(.02,.044,.094);
 lit=col*vec3(1.31,1.225,1.09)+vec3(.029,.044,.018);
 if(grass){dark*=.74;lit*=.89;}
 else if(!winter&&!below){
 // Warm backlighting through the painted leaf edges, without an alpha pass.
 float wrap=smoothstep(.1,.56,col.g)*(.38+.62*max(0.,dot(-V/dist,sun)));
 dark+=vec3(.124,.129,.044)*wrap;
 lit+=vec3(.057,.044,.017)*wrap;
 }
 }
 float hemi=clamp(n.y*.5+.5,0.,1.);
 vec3 day=mix(dark*(.877+hemi*.18),lit,key);
 if(!winter&&!below&&!indoor&&id!=-8.){
 // Bounce light into shade. Leave the sunlit sand and white paving alone.
 float fill=bounce*(1.-key)*(.46+.54*hemi)*(leaf?.59:1.);
 day+=fill*(col*vec3(.20,.163,.102)+vec3(.041,.037,.023));
 }
 vec3 sunset=mix(col*vec3(.369,.373,.545)+vec3(.068,.061,.12),col*vec3(1.203,.857,.698)+vec3(.143,.09,.067),key);
 sunset+=vec3(.123,.056,.022)*pow(max(0.,dot(-V/dist,sun)),5.);
 vec3 nightCol=col*vec3(.126,.322,.466)*(.679+key*.983)+vec3(.013,.046,.113);
 if((id==-8.||id==-1.)&&vP.y<.159){
 float water=float(id==-8.);
 float glint=1.-smoothstep(-.909,.143,vP.y);
 vec2 look=normalize(-V.xz);
 float angle=max(0.,dot(look,normalize(sun.xz)));
 float ribbon=pow(angle,40.)+pow(angle,176.)*.39;
 float streak=clamp((col.r-.317)*2.,.0,1.)*(.66+.59*b.r)*water;
 float fleck=smoothstep(.58,.81,b.g+.23*streak)*water*glint;
 sunset+=vec3(1.,.79,.45)*fleck*ribbon*.67;
 nightCol+=vec3(.56,.83,1.)*fleck*ribbon*.47;
 sunset=mix(sunset,vec3(.233,.246,.478)*(.67+col.r),glint*.71);
 sunset+=vec3(1.,.553,.283)*ribbon*(.247+streak*.519)*glint;
 nightCol+=vec3(.639,.898,1.)*ribbon*(.019+.612*streak)*glint;
 }
 vec3 result=mix(mix(day,sunset,evening),nightCol,night);
 // Light scattered through the trees is stronger close to the path and the square.
 if(!winter&&!below&&!indoor&&id!=-8.){
 float lawn=1.-smoothstep(.28,2.6,vP.y);
 if(night<.5){
 float gate=1.-smoothstep(3.612,10.716,length(vP.xz-vec2(101.841,117.162)));
 float door=1.-smoothstep(1.21,6.38,length(vP.xz-vec2(${(leaderCabin[0]*S-.923).toFixed(3)},${(leaderCabin[1]*S+2.16).toFixed(3)})));
 result+=vec3(.091,.129,.116)*gate*(.617+.383*key);
 result+=vec3(.121,.151,.077)*door*(.321+.49*key+.27*lawn);
 if(leaf)result+=vec3(.052,.121,.059)*gate;
 // Warm light between the pine trunks. The patch stays fixed as the player walks.
 if(vP.x>146.&&vP.x<211.&&vP.z>57.&&vP.z<97.){
 vec2 delta=vP.xz-vec2(226.044,96.048);
 vec2 lane=vec2(dot(delta,vec2(.98455,.17509)),dot(delta,vec2(-.17509,.98455)));
 float clearing=(1.-smoothstep(3.,10.,abs(lane.y+10.2)))*(1.-smoothstep(12.,20.,abs(lane.x+41.)));
 float mottled=smoothstep(.37,.61,b.g*.54+a.r*.24+c.g*.22);
 result+=vec3(.28,.177,.055)*clearing*(.34+.66*lawn)*(.55+.6*mottled)*(1.-.61*evening);
 float grove=(1.-smoothstep(9.,15.,abs(lane.y+8.)))*(1.-smoothstep(12.,26.,abs(lane.x+49.)));
 result=mix(result,vec3(.5,.77,1.),grove*smoothstep(10.,46.,dist)*(.15+.34*smoothstep(2.,9.,vP.y))*(1.-evening));
 }
 }
 float clarity=smoothstep(.13,.68,trees.g);
 vec3 hue=mix(vec3(.101,.123,.087),vec3(.268,.11,.062),evening);
 float glade=1.-smoothstep(1.46,6.68,length(vP.xz-vec2(60.444,177.606)));
 float fleck=smoothstep(.41,.56,b.g*.46+a.r*.26+c.g*.28);
 result+=hue*glade*(.79+.81*fleck)*lawn*(1.-night);
 if(!leaf){
 result+=glade*night*lawn*vec3(.037,.137,.119)*(.6+.5*fleck);
 result+=hue*lawn*(.28+.68*key)*smoothstep(.33,.91,clarity)*fleck*(1.-night);
 }
 if(vP.x>209.&&vP.x<246.&&vP.z>88.&&vP.z<138.&&lawn>.0&&id==-3.){
 vec2 offset=vP.xz-vec2(226.044,96.048);
 float d=abs(offset.x*.98455+offset.y*.17509);
 float foliage=smoothstep(3.6,10.6,d);
 float lace=smoothstep(.468,.521,.41*b.g+.41*c.g+.18*a.r);
 result*=1.-foliage*.387*lace*(1.-night);
 result+=vec3(.111,.103,.14)*key*(1.-night)*(1.-foliage);
 // Dusk shines through a break in the western trees onto the promenade.
 float depth=-offset.x*.17509+offset.y*.98455;
 float slash=abs(offset.x*.98455+offset.y*.17509-.74*(depth-7.41));
 float slant=(1.-smoothstep(1.1,5.61,slash))*(1.-smoothstep(9.,19.,depth))*(.51+.49*lace);
 result+=evening*(vec3(.209,.098,.098)*(1.-foliage)+vec3(.566,.279,.096)*slant);
 float shade=smoothstep(2.71,8.88,d+.21*depth-2.341)*smoothstep(.233,.682,b.g+.29*(c.g-.5));
 result=mix(result,result*vec3(.434,.508,.677)+vec3(.043,.044,.076),shade*.788*(1.-evening-night));
 result*=1.-.23*foliage*lace*(1.-evening-night);
 }
 }
 if(below){
 result=(col*vec3(.265,.306,.419)+vec3(.019,.027,.067))*(.62+.38*lightsOn);
 float tunnel=1.-smoothstep(1.33,2.63,vP.y);
 if(vP.z>28.&&abs(vP.z-65.)>7.)result+=vec3(.002,.034,.017)*tunnel;
 }
 if(!leaf||grass)result*=1.-mix(.31,.472,night+evening)*trees.r*(1.-smoothstep(.11,1.204,vP.y));
 if(emit)result=col*1.29;
 if(night>.5&&!below&&!winter){
 vec2 o=(vP.xz-vec2(226.044,96.048));
 vec2 p=vec2(o.x*.98455+o.y*.17509,-o.x*.17509+o.y*.98455);
 if(abs(p.x)<17.&&p.y> -8.&&p.y<41.){
 float lateral=abs(abs(p.x)-9.761),dy=mod(p.y+3.876+7.456,14.92)-7.456;
 float reach=length(vec2(lateral,dy));
 float distToLamp=length(vec2(reach,vP.y-4.133));
 float stone=1.-smoothstep(.62,1.37,length(p));
 float edgeLight=clamp(.44+.72*dot(n,normalize(vec3(-.676,.583,.464)))+.586*pow(1.-abs(dot(n,normalize(V))),2.),.0,1.23);
 if(id==0.||id==-6.)result+=stone*edgeLight*vec3(.106,.247,.335);
 float canopyShade=leaf||id==-18.?.46:1.;
 if(leaf)result+=vec3(.014,.068,.057)*exp(-distToLamp*.458)*(.671+1.18*col.g);
 result+=vec3(.157,.417,.336)*canopyShade*exp(-distToLamp*.382)*(.834+col*.44);
 result+=vec3(.119,.277,.358)*canopyShade*exp(-.033*lateral*lateral)*max(.0,.92-.23*vP.y);
 if(vP.y<.22&&id==-3.){
 float center=(1.-smoothstep(2.,9.37,abs(p.x)))*(.624+.376*cos(.34*p.y+1.308));
 result+=vec3(.116,.258,.337)*center*(.811+.31*col.g);
 if(party)result+=vec3(.066,.113,.123)*(.46+.54*smoothstep(.541,6.,abs(p.x)));
 }
 if(party&&id==-10.)result=mix(result,vC*vec3(.573,.521,.457),.77);
 if(party&&abs(p.x)<3.427&&p.y>2.651&&p.y<5.11&&vP.y>.27&&vP.y<1.411){
 result+=vec3(.171,.167,.119)*(.461+.812*col.g)*(.347+.68*max(0.,dot(n,normalize(vec3(.654,.67,.63)))));
 }
 if(garlands){
 float strip=exp(-.235*lateral*lateral)*smoothstep(-8.,-3.,p.y)*(1.-smoothstep(34.,41.,p.y));
 float blue=.5+.5*cos(.742*p.y+vP.y*.731+sign(p.x)*2.13);
 vec3 bulbs=mix(vec3(.311,.146,.55),vec3(.057,.508,.581),blue);
 float ring=exp(-.164*(vP.y-4.771)*(vP.y-4.771));
 if(leaf||id==-18.)result+=bulbs*ring*strip*(.317+2.385*col.g)*(.624+.817*a.g);
 else result+=bulbs*strip*(.29*ring+.234*(1.-smoothstep(.04,1.14,vP.y)));
 }
 }
 float gatePool=1.-smoothstep(2.26,9.63,length(vP.xz-vec2(101.84,117.16)));
 float grovePool=1.-smoothstep(1.,9.,length(vP.xz-vec2(60.44,177.61)));
 result+=vec3(.036,.153,.147)*gatePool*(.566+col.g*.616);
 result+=vec3(.014,.228,.274)*grovePool*max(0.,1.-vP.y*.143);
 float glaze=smoothstep(.18,.731,b.r)*smoothstep(.0,.71,trees.g);
 result+=vec3(.072,.113,.146)*glaze;
 }
 if(night+evening>.01||below||dist<16.){
 for(int i=0;i<10;i++){
 if(eco&&i>=5)break;
 vec3 d=lamps[i]-vP;
 float f=max(0.,1.-length(d)/max(.001,radii[i]));
 vec3 lampColor=lamps[i].y>3.77?vec3(.613,1.398,1.765):vec3(1.48,1.206,.835);
 if(below){
 bool refuge=vP.z>57.8&&vP.z<71.1;
 lampColor=refuge?vec3(1.391,1.029,.886):vP.z<34.?vec3(.591,.631,.767):vec3(.21,.416,.595);
 }else if(winter){
 lampColor=lamps[i].y>24.?(lamps[i].x<12.75?vec3(1.67,1.15,.874):vec3(.523,.894,1.394)):mix(lampColor,vec3(.65,1.15,1.87),.557);
 }else if(indoor){
 lampColor=roomKind==4?vec3(1.06,1.217,1.389):roomKind==2?vec3(.843,.801,1.062):vec3(1.61,1.293,.908);
 }
 if(!below&&!winter&&night>.5&&(leaf||id==-18.)&&lamps[i].y>3.77)lampColor*=.458;
 result+=(.262+max(dot(normalize(d),n),.0)*.801)*f*f*(below?1.:night+evening*.52+.232*max(0.,1.-night-evening)*(1.-smoothstep(9.,16.,dist)))*(col+vec3(.26,.21,.12))*lampColor;
 }
 }
 vec3 baseLight=result;
 if(windowLightActive&&night<.5){
 float spill=0.,flare=0.,sunspot=0.,reflection=0.;
 for(int i=0;i<paneCount;i++){
 vec3 u=vP-panePos[i];vec4 r=paneDir[i];
 vec2 tangent=vec2(r.y,-r.x);
 float ax=dot(tangent,u.xz),d=-dot(u.xz,r.xy);
 float ix=ax+d*.275,iy=u.y+d*.583;
 if(roomKind==1){ix=ax+d*(r.y<-.748?-.092:.14);iy=u.y+d*.462;}
 bool musicWindow=roomKind==5&&r.z>3.;
 if(musicWindow){ix=ax+.439*d;iy=u.y+.774*d;}
 float rise=1.-smoothstep(r.w-.045,r.w+.045,abs(iy));
 float width=1.-smoothstep(r.z-.03,r.z+.03,abs(ix));
 float cut=smoothstep(.01,.047,abs(ix))*smoothstep(.01,.046,abs(iy-.28*r.w));
 float shine=rise*width*cut*smoothstep(.05,.25,d)*(.21+.79*smoothstep(.13,.76,dot(r.xy,vec2(.72,-.69))));
 if(musicWindow){
 float lattice=smoothstep(.023,.068,abs(fract(ix/.615+.5)-.5)*.615)
 *smoothstep(.014,.054,min(abs(iy-.28*r.w),abs(iy+.639)));
 shine=width*rise*lattice*smoothstep(.15,.66,d)*(.79-.243*evening);
 }
 if(roomKind==1&&r.y<-.67)shine=max(shine,rise*width*cut*smoothstep(.32,1.37,d)*.82);
 sunspot=max(sunspot,shine);
 float rad=length(vec3(max(abs(ax)-r.z,0.),u.y,d)*vec3(1.,1.,.56));
 spill+=exp(-rad*1.033);
 vec3 ray=-V/dist;
 float t=dot(panePos[i].xz-cameraPosition.xz,r.xy)/max(.001,dot(ray.xz,r.xy));
 vec3 diff=cameraPosition+t*ray-panePos[i];
 vec2 e=abs(vec2(dot(diff.xz,tangent),diff.y))-r.zw;
 float q=length(max(vec2(0.),e));
 flare=max(flare,exp(-q*3.65)*smoothstep(t-1.1,t+.66,dist)*step(.0,t));
 if(n.y>.87&&(id==-7.||id==-2.)){
 float m=d/max(.001,dot(ray.xz,r.xy));
 float w=ax+m*dot(ray.xz,tangent);
 float h=u.y-m*ray.y;
 vec2 blurred=abs(vec2(w+.092*brush,h+.114*brush))-r.zw;
 reflection=max(reflection,exp(-2.07*length(max(blurred,vec2(0.))))*max(0.,1.-m*.067)*smoothstep(.02,.31,d)*(.68+.32*b.r));
 }
 }
 // Softer, moving patches of light on indoor surfaces facing the windows.
 float pattern=grit(vP.xz*.47+vP.y*.19+windOffset*.81).g;
 sunspot*=mix(.47,1.,smoothstep(.32,.61,pattern));
 result+=sunspot*evening*vec3(.31,.116,.037);
 result*=vec3(1.045,.991,.941);
 result+=vec3(.057,.049,.034)*(1.-key)+vec3(.187,.153,.134)*min(1.28,spill)
 +vec3(1.,.894,.533)*sunspot*.417+vec3(.379,.405,.533)*flare*(1.-night);
 result+=vec3(.356,.321,.312)*reflection;
 if(roomKind==2){
 float warm=smoothstep(-9.,9.,vP.x-255.2);
 vec3 split=mix(vec3(.671,.814,1.083),vec3(1.173,.839,.772),1.-warm);
 result*=split;
 result+=reflection*mix(vec3(.454,.141,.081),vec3(.083,.214,.257),warm);
 if(n.y<-.85)result+=vec3(.271,.232,.202);
 }
 if(roomKind==1){
 float landing=1.-smoothstep(.68,.759,vP.y);
 float daylight=.25+.75*(1.-evening);
 result*=(.929-.153*landing)*vec3(1.009,.983,.965);
 result+=vec3(.433,.371,.139)*sunspot*landing*daylight;
 result+=vec3(.167,.143,.166)*flare;
 }
 if(roomKind==5){
 result*=vec3(.950,.944,.915);
 result+=vec3(.153,.106,.056)*sunspot+vec3(.196,.132,.119)*flare;
 if(n.y>.72&&vP.y<.63)result+=vec3(.136,.077,.024)*sunspot;
 }
 if(roomKind==6)result*=vec3(1.032,.979,.931);
 result=mix(result,vec3(.92,.69,.47)+.19*col,clamp(.281*sunspot*reflection,0.,.32));
 result+=vec3(.048,.034,.01)*(1.-smoothstep(.0,2.6,vP.y))*(1.-key);
 if(roomKind==2||roomKind==3||roomKind==4||roomKind==6){
 result*=vec3(.999,.98,.976);
 if(roomKind==3){
 result+=vec3(.216,.122,.074)*reflection+vec3(.321,.224,.141)*sunspot;
 if(n.y>.87&&vP.y<.21)result+=vec3(.28,.18,.14)*sunspot;
 result*=vec3(1.006,1.02,1.04);
 }
 if(roomKind==6)result*=vec3(1.087,1.025,.986);
 if(roomKind==2)result+=vec3(.293,.207,.127)*reflection+vec3(.151,.108,.062)*sunspot;
 }
 result+=vec3(.064,.037,.012)*evening;
 }
 if(indoor&&!emit){
 float close=1.-smoothstep(13.,25.,dist);
 float nightInside=close*night;
 float nearFloor=(1.-smoothstep(.526,2.742,vP.y))*close;
 if(lightsOn<.5){
 result*=mix(vec3(1.),vec3(.811,.813,1.023),nightInside);
 result+=vec3(.022,.043,.113)*nightInside*(col+.263);
 }else{
 if(roomKind==4)result+=vec3(.399,.443,.528)*nightInside*(.218+col)*(.791+.209*hemi);
 else if(roomKind==2)result+=vec3(.135,.097,.162)*nightInside*(.271+col);
 else if(roomKind!=7)result+=vec3(.24,.174,.102)*nightInside*(.074+col);
 }
 if(roomKind==1||roomKind==3||roomKind==6){
 result*=1.-.058*nearFloor*(1.-night);
 result+=vec3(.107,.075,.052)*max(0.,-n.y)*close*(1.-night);
 }
 if(roomKind==7){
 // Sunlight on the coach aisle and the high backs of the seats.
 vec2 v=vP.xz-vec2(${coachX},${coachZ});
 float x=dot(v,vec2(${-cos(entranceAngle)},${sin(entranceAngle)})),z=dot(v,vec2(${-sin(entranceAngle)},${-cos(entranceAngle)}));
 float windowLight=x+.46*vP.y-.52*z;
 float shaft=smoothstep(-.49,.38,cos(windowLight*5.459))*(1.-smoothstep(.76,1.28,abs(z)));
 float tile=1.-smoothstep(.14,.275,abs(z));
 float fabric=sin((x+z*.81)*181.+1.94*sin(164.*vP.y));
 result+=mix(vec3(.395,.242,.159),vec3(.046,.096,.211),night)*shaft*(.162+.374*sunlit);
 result+=mix(vec3(.323,.27,.398),vec3(.024,.067,.104),night)*smoothstep(1.,6.9,x)*close;
 if(n.y>.88&&vP.y<1.009)result+=mix(vec3(.829,.429,.276),vec3(.023,.025,.03),night)*shaft*tile;
 if(id==-6.&&vP.y>1.26)result+=vec3(.018,.014,.021)*fabric*close;
 if(night<.5&&dist>1.){
 float beam=smoothstep(.11,1.88,x-1.49*z+.5)*(.31+.69*shaft);
 result+=vec3(.306,.138,.085)*beam*close*(1.-smoothstep(1.246,2.887,vP.y));
 }
 }
 }
 if(indoor)result=mix(baseLight,result,roomBlend);
 if(!below&&!winter&&night>.5){
 // Ruined plaster and the cold shaft above the old camp stair.
 vec2 offset=vP.xz-vec2(68.724,250.884);
 vec2 local=vec2(.97926*offset.x+.20259*offset.y,-.20259*offset.x+.97926*offset.y);
 if(abs(local.x)<12.86&&local.y<2.&&local.y> -12.75&&!leaf){
 float damp=smoothstep(.41,.631,a.r*.391+b.g*.356+c.b*.253);
 result*=vec3(.806,.756,.851)*(.969-.417*damp);
 float center=1.-smoothstep(.18,3.469,abs(local.x+.37));
 result+=vec3(.184,.129,.274)*center*smoothstep(.5,4.109,-local.y)*(.11+col);
 if(vP.y>6.)result+=vec3(.057,.073,.131)*(.38+.557*damp);
 if(id==-11.&&vP.y>6.35){
 float wet=clamp(.146+.79*(.68*grit(uv*vec2(1.55,.15)).r+.32*a.b),.0,1.);
 if(!mist)result+=vec3(.147,.2,.31)*wet;
 }
 }
 }
 if(!below&&!winter&&!indoor&&vP.y<8.91&&id!=-8.){
 vec2 q=vP.xz;
 float spruce=1.-smoothstep(11.,24.,length(q-vec2(96.046,223.04)));
 float glade=1.-smoothstep(10.,22.,length(q-vec2(60.44,177.61)));
 float woods=max(spruce,glade);
 if(woods>.0&&night<.5){
 result*=1.+vec3(.042,.141,-.124)*woods;
 if(leaf)result+=vec3(.019,.068,.009)*smoothstep(.23,.556,col.g)*woods;
 if(id==-17.&&col.r>col.g)result+=vec3(.159,.102,.051)*woods;
 }
 if(night>.5){
 float yard=1.-smoothstep(11.366,19.,length(q-vec2(68.724,254.88)));
 if(vP.y<.08)result*=mix(vec3(1.),vec3(.671,.534,.967),yard);
 float barn=1.-smoothstep(2.,11.,length(q-vec2(99.38,165.33)));
 float rays=smoothstep(.16,.98,barn)*(.207+.67*smoothstep(.27,.81,grit(q*vec2(.052,.136)).r));
 result+=vec3(.067,.161,.282)*rays*(.542+col);
 if(id==-11.)result+=vec3(.13,.203,.291)*barn;
 }
 }
 if(below&&!emit){
 vec2 q=vP.xz;
 if(q.y<-37.713&&q.x>31.81){
 float stone=pow(smoothstep(.389,.723,a.g*.461+c.r*.539),1.46);
 float spill=1.-smoothstep(.37,3.464,length(vec3((vP.x-35.714)*.67,vP.y-1.713,(q.y+45.498)*1.316)));
 result*=vec3(.836,.999,1.027)*(.892+stone*.125);
 result+=vec3(.157,.281,.231)*spill*(lightsOn*.884+.074)*(.719+.273*stone);
 if(q.x<33.59&&abs(q.y+40.718)<1.041){
 float bar=smoothstep(.17,.877,cos((vP.y+.172*(q.x-32.2))*55.11));
 float edge=smoothstep(.554,.839,abs(q.y+40.718));
 result*=.827;
 // Even with the lamps off moonlight enters through the grate.
 float moon=smoothstep(1.971,2.427,vP.y)*(.109+.891*(1.-smoothstep(-40.938,-40.49,q.y)));
 result+=vec3(.117,.282,.586)*bar*edge*moon;
 result+=vec3(.078,.107,.194)*(1.-lightsOn)*(.196+.617*stone)*smoothstep(.371,2.304,vP.y);
 if(id==-9.)result+=vec3(.129,.247,.552)*(.69+.391*stone);
 }
 }
 if(q.y>-37.6&&q.y<13.7&&q.x<47.7){
 float coal=.481+.52*smoothstep(.262,.762,grit(q*vec2(1.101,1.062)).r);
 float tunnelLight=exp(-.531*length(vec3(q.x+.682,vP.y-1.445,q.y-6.473)));
 float bounce=exp(-.971*length(vec3(q.x-.964,vP.y-.161,q.y-2.83)));
 float halt=exp(-.736*length(vec3(q.x+24.519,vP.y-1.391,q.y-.388)));
 result+=(vec3(.342,.341,.461)*tunnelLight+vec3(.643,.347,.117)*bounce+vec3(.437,.272,.111)*halt)*coal*lightsOn;
 if(vP.y<.242)result+=.075*pow(coal,4.)*vec3(1.,.94,1.31)*lightsOn;
 }
 if(q.x>45.77&&abs(q.y)<1.93){
 float cliff=smoothstep(45.78,49.711,q.x)*lightsOn;
 float floorBand=1.-smoothstep(.058,.44,vP.y);
 float sheen=.34+.66*smoothstep(.19,.784,b.g*.373+a.b*.627);
 result*=mix(vec3(1.),vec3(1.016,.944,1.253),cliff);
 result+=cliff*mix(vec3(.147,.159,.336),vec3(.298,.154,.234),sheen)*(floorBand+.34*col);
 result+=cliff*sheen*max(.0,n.y)*vec3(.112,.175,.238);
 }
 if(vP.y<-.114&&q.y>34.&&q.y<41.){
 result*=vec3(.63,.69,.72);
 result+=vec3(.049,.089,.129)*lightsOn*smoothstep(-2.978,-2.633,vP.y);
 }
 }
 if(waterReflection&&id==-8.&&vP.y<-.87&&!reflecting){
 // Break up the reflected image in short, horizontal brush strokes.
 vec4 clip=lakeMatrix*vec4(vP,1.);
 vec2 r=clip.xy/clip.w*.5+.5;
 vec2 drift=vec2(.029*clock,.062*clock);
 vec2 w=vP.xz*vec2(.413,1.233);
 vec2 ripple=(grit(w+drift).rg-.5)*.069+(grit(w*.452-drift).gb-.5)*.047;
 float fade=1.-smoothstep(3.,81.,dist);
 bool stillPool=vP.z<79.&&vP.x<92.;
 if(stillPool)ripple*=.281;
 r+=ripple*vec2(.406,1.539)*(.07+.93*fade);
 vec3 lake=texture2D(lakeTex,clamp(r,vec2(.006),vec2(.994))).rgb;
 float grazing=1.-abs(V.y/dist);
 float foam=smoothstep(.63,.987,col.r);
 float glint=pow(max(.0,dot(normalize(-V.xz),normalize(sun.xz))),23.);
 float amount=(.251+.341*grazing*grazing)*(1.-.851*foam)*(1.-.772*glint*(evening+night));
 if(stillPool)amount=mix(.537,.787,grazing)*(1.-.713*glint*(evening+night));
 float frame=smoothstep(.0,.059,min(min(r.x,r.y),min(1.-r.x,1.-r.y)));
 result=mix(result,lake*vec3(.676,.846,.962)+vec3(.007,.022,.033),amount*frame);
 }
 // The sunlit streak beyond the ropes breaks into little glints nearer the bank.
 if(id==-8.&&vP.x>251.&&vP.z>171.&&night+evening<.98){
 float facing=max(0.,dot(normalize(-V.xz),vec2(-.1874,.98227)));
 float strip=pow(facing,11.)*(1.-smoothstep(51.,96.,dist))*(1.-night-evening);
 float spray=textureLod(paint,vP.xz*vec2(.683,2.516)+vec2(.024,.115)*clock,1.35).r;
 float broken=smoothstep(.556,.752,spray+.311*(col.r-.236));
 result+=strip*(vec3(.013,.083,.069)+vec3(.801,.843,.783)*broken);
 }
 if(torch){
 vec3 proj=normalize(mat3(viewMatrix)*(-V));
 float cone=.079+.962*smoothstep(.805,.984,-proj.z);
 result+=cone*max(.0,1.-dist*.072)*(.27+abs(dot(normalize(V),n))*.727)*vec3(1.,.91,.72)*(col+.16);
 }
 vec3 fog=mix(mix(vec3(.59,.826,1.),vec3(1.,.64,.47),evening),vec3(.058,.124,.26),night);
 if(below)fog=vec3(.032,.052,.104);
 float f=1.-exp(-pow(dist/(below?18.75:fogRange),1.63));
 if(!below&&!winter&&night<.5&&!windowLightActive&&dist>.9){
 // Low-frequency haze catches sunlight between trunks.
 float h=clamp(dot(-V/dist,sun),0.,1.);
 float weight=.0;
 vec2 x0=cameraPosition.xz-cameraPosition.y*sun.xz/sun.y;
 vec2 delta=((-V.xz+V.y*sun.xz/sun.y)/dist)*min(29.,dist);
 for(int i=0;i<4;i++){
 if(eco&&i>=2)break;
 vec2 uv0=x0+delta*(eco?.26+.466*float(i):.15+.233*float(i));
 float ca=textureLod(canopy,(uv0*3.6+vec2(185.,91.))/vec2(2048.,1280.),1.).g;
 weight+=ca*(.27+grit(uv0*.077).r)*(eco?.5:.25);
 }
 result+=vec3(1.,.986,.884)*(.08+.193*h*h)*weight*smoothstep(1.4,19.,dist);
 }
 if(!below)f*=id==-8.?.62:1.;
 if(!below&&!winter&&night>.5&&vP.x<80.){
 float along=1.-smoothstep(18.,47.,abs(vP.z-102.));
 float field=along*(1.-smoothstep(40.,80.,vP.x));
 float sunset=1.-smoothstep(.0,43.,cameraPosition.x);
 if(id==-1.||grass)result*=mix(vec3(1.),vec3(.924,.799,1.017),field);
 result+=field*mix(vec3(.048,.095,.141),vec3(.019,.033,.086),sunset)*(.3+max(.0,col.g));
 if(id==-6.&&vP.y<.183)result+=field*mix(vec3(.131,.208,.312),vec3(.047,.105,.161),sunset);
 fog+=field*vec3(.071,.093,.189);
 }
 if(winter&&vP.z>24.3&&cameraPosition.y>18.){
 float horizon=smoothstep(43.,180.,vP.z);
 float center=1.-smoothstep(.05,.97,abs((vP.x-14.)/(vP.z-18.)));
 fog=mix(vec3(.277,.362,.574),vec3(.555,.391,.447),smoothstep(92.,185.,vP.z));
 fog+=vec3(.131,.127,.181)*center;
 f*=.158+.551*horizon;
 }
 result=mix(result,fog,f);
 // Long gaps below the branches on the right of ext_square_sunset.
 // Integrate the part of each shaft between the viewer and the visible
 // surface. All coordinates are in the same frame as the promenade.
 if(evening>.5&&!below&&!winter&&!windowLightActive&&abs(cameraPosition.x-226.)<42.&&abs(cameraPosition.z-102.)<48.){
 const mat2 plazaAxes=mat2(.98455,-.17509,.17509,.98455);
 vec3 eye=vec3(plazaAxes*(cameraPosition.xz-vec2(226.044,96.048)),cameraPosition.y);
 vec3 ray=vec3(plazaAxes*(-V.xz),-V.y);
 vec2 slope=vec2(-.462,.205);
 vec2 base=eye.yz-eye.x*slope,trail=ray.yz-ray.x*slope;
 float k=1./max(.018,dot(trail,trail));
 float amber=.0;
 for(int i=0;i<5;i++){
 float j=float(i);
 vec2 gap=vec2(5.13+2.319*j,.371+.561*sin(j*4.873));
 vec2 delta=gap-base;
 float t=clamp(dot(delta,trail)*k,0.,1.);
 vec3 hit=eye+ray*t;
 vec2 axis=(delta-t*trail)*vec2(.78,1.712);
 float d=dot(axis,axis);
 float windowLight=smoothstep(-4.,8.,hit.x)*(1.-smoothstep(11.,16.,hit.x));
 float lens=smoothstep(.0,3.,t*dist)*smoothstep(.0,1.13,(1.-t)*dist);
 amber+=windowLight*lens*(.274*exp(-d*2.647)+.154*exp(-d*.123));
 }
 vec3 at=eye+ray;
 float rim=exp(-.49*dot(at.xy,at.xy))*smoothstep(1.35,5.,at.z);
 float flash=smoothstep(.0,.87,dot(n,normalize(vec3(.75,.18,.651))));
 float falloff=1.-smoothstep(22.,41.,length(eye.xy-vec2(.0,9.)));
 result+=vec3(1.,.577,.242)*(.473*amber+rim*(.139+.593*flash))*falloff;
 }
 if(mist&&!indoor&&length(cameraPosition.xz-vec2(69.,251.))<58.){
 float d=min(42.,dist);
 float vapor=.0;
 for(int k=0;k<6;k++){
 vec3 p=cameraPosition-V/dist*(float(k)+.5)*d/6.;
 float clear=1.-smoothstep(15.,29.,length(p.xz-vec2(70.,259.)));
 float billow=grit(p.xz*.067+vec2(clock*.003,.0)).r;
 float roll=grit(p.xz*.107-vec2(.0,clock*.009)).g;
 float altitude=1.-smoothstep(.3,.65+billow*1.5+roll*.65,p.y);
 vapor+=clear*altitude*max(.06,roll*1.32+billow*.457-.454);
 }
 float coverage=1.-exp(-vapor*d/74.);
 result=mix(result,vec3(.153,.243,.344),coverage);
 }
 if(id==-1.&&winter)result=mix(result,vec3(.53,.709,.895),.54);
 if(!below&&!winter&&night<.5&&!windowLightActive){
 float gleam=smoothstep(.45,.92,a.r*.63+b.g*.37+.164*trees.y);
 result+=vec3(.098,.115,.109)*(1.-key)*gleam;
 if(leaf)result+=vec3(.113,.161,.176)*smoothstep(.31,.82,trees.g+vP.y*.036)*smoothstep(2.,54.,dist);
 }
 if(winter){
 if(leaf)result+=.312*col;
 bool flatInterior=vP.y>24.&&vP.z>11.7&&vP.z<18.53&&vP.x>7.47&&vP.x<18.734;
 if(!flatInterior){
 float snowy=(.27+.73*smoothstep(.32,.73,c.r*.429+b.b*.571));
 float pool=1.-smoothstep(3.94,15.395,length(vP.xz-vec2(.154,9.434)));
 float lampPool=pow(max(0.,.5+.5*cos(.52716*(vP.x-3.344))),1.93);
 float snow=clamp(.23+pool*.711+lampPool*.221,0.,1.);
 if(id==-1.){
 result+=vec3(.274,.281,.253)*snow;
 result+=vec3(.14,.172,.184)*snowy*(.62+.337*pool);
 }
 if(id==-6.&&vP.y<.066){
 result+=vec3(.183,.269,.286)*(.38+.671*lampPool)*(.609+.472*snowy);
 result+=vec3(.219,.282,.374)*exp(-.482*abs(abs(vP.z)-4.56))*snowy;
 }
 if(leaf&&id==14.){
 result+=col*vec3(.41,.696,.82)*snow+vec3(.201,.262,.334)*snowy;
 result+=vec3(.218,.228,.183)*smoothstep(.27,.69,col.g)*pool;
 }
 if(vP.y>.12&&!emit&&!leaf){
 result+=vec3(.193,.158,.104)*pool*(.154+.812*col)*smoothstep(.032,.497,vP.y);
 result+=vec3(.131,.237,.252)*smoothstep(5.,41.,abs(vP.z))*(.442+.754*col);
 }
 if(vP.z>19.6){
 float streetLight=.178+.159*pow(.5+.5*cos(vP.x*.271+1.),2.)+.139*smoothstep(20.,84.,vP.z);
 result+=vec3(.882,.696,.851)*streetLight*(.651+.422*col)*(1.-smoothstep(4.,36.,vP.y));
 if(n.y>.92)result+=vec3(.299,.362,.347);
 }
 }
 if(abs(vP.z-1.959)<1.249&&abs(vP.x+.323)<5.973&&vP.y<3.156&&vP.y>.862&&!emit){
 float slit=smoothstep(-.73,.53,cos((vP.x-.39*vP.z+vP.y*.28)*5.459));
 float along=smoothstep(-1.39,3.863,vP.x);
 result*=vec3(.73,.821,.816);
 float band=smoothstep(.058,.81,cos(3.828*vP.x+vP.z*.54-.36));
 if(vP.y<.945)result+=vec3(.171,.379,.448)*(.192+slit*.46+along*.421+band*.213);
 else result+=vec3(.056,.132,.169)*along*(.091+slit*.53+band*.26);
 }
 if(cameraPosition.y>18.&&vP.z>23.2){
 float low=1.-smoothstep(1.8,26.,vP.y);
 float city=smoothstep(28.,99.,vP.z);
 float light=1.-smoothstep(.02,.72,abs((vP.x-10.)/(vP.z-18.)));
 float warmth=.713+.287*cos(vP.x*.416+vP.z*.141);
 if(!leaf&&!emit)result*=mix(vec3(.918,.676,.674),vec3(1.06,.882,.926),city);
 if(leaf)result*=vec3(.784,.618,.627);
 result+=vec3(.327,.174,.103)*low*warmth;
 result+=vec3(.091,.151,.231)*light*city;
 result*=vec3(.86,.872,.937);
 result+=vec3(.184,.087,.066)*light*warmth*(.17+low);
 }
 if(vP.y<.06)result+=vec3(.092,.17,.226)*smoothstep(.17,.66,a.r);
 if(vP.y>24.&&vP.z>12.&&vP.z<18.43&&vP.x>7.58&&vP.x<18.62){
 vec3 q=vP-vec3(13.096,27.13,18.382);
 result+=vec3(.029,.093,.212)*exp(-length(q)*.547);
 result+=vec3(.634,.286,.106)*exp(-1.179*length(vP-vec3(12.51,26.427,17.409)))*(.237+col);
 result+=vec3(.259,.094,.063)*exp(-.714*length(vP-vec3(12.273,25.438,15.886)));
 if(abs(vP.z-18.373)<.099&&vP.y>26.39&&vP.y<28.19)result*=vec3(.563,.524,.57);
 result+=vec3(.062,.047,.108)*exp(-.386*length(vP-vec3(13.169,25.371,15.03)));
 if(vP.y>25.362&&!emit)result*=vec3(.893,.864,1.);
 }
 }
 gl_FragColor=vec4(result,1.);
}`
const skyVert=`
varying vec3 dir;
void main(){dir=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;}`
const skyFrag=`
varying vec3 dir;
uniform sampler2D clouds,sunsetArt,nightArt,roadSky,lakeSky;
uniform float night,evening,clock;
uniform bool winter,epilogue,campSnow;
uniform vec3 sun;
// Three banks of apartment blocks in the distance, viewed from the square on the last day.
float blockHash(float cell){return fract(sin(cell*73.983)*842.451);}
vec3 distantCity(vec3 sky,vec3 v){
 vec2 u=v.xz,origin=cameraPosition.xz-vec2(226.044,96.048);
 vec2 axis=vec2(.98455,.17509);
 vec2 north=vec2(.17509,-.98455);
 float toward=dot(u,north);
 if(toward<.12||v.y<.019)return sky;
 vec3 result=sky;
 for(int i=0;i<4;i++){
 float k=float(i);
 float z=277.-k*32.;
 float t=(z-dot(origin,north))/toward;
 float x=dot(origin+t*u,axis);
 float y=cameraPosition.y+t*v.y;
 float w=18.046+3.073*k;
 float a=x/w+.513+1.374*k;
 float cell=floor(a);
 float key=cell+47.*k;
 float top=(93.+blockHash(key)*32.-k*18.)*(1.-.489*smoothstep(41.,136.,abs(x)));
 float left=fract(a);
 float rim=smoothstep(.739,.75,left);
 float low=top-5.*rim;
 if(abs(x)>163.||y>low||left<.052)continue;
 vec2 grid=vec2(left*w*.503,(low-y)*.345);
 vec2 q=fract(grid);
 float win=step(.56,q.x)*step(.411,q.y)*step(.8,grid.y);
 float shade=.883+.148*blockHash(key+749.);
 vec3 wall=mix(vec3(.952,.901,.823),vec3(.722,.824,.933),rim)*shade;
 if(blockHash(key+80.)<.24)wall*=vec3(.794,.871,.966);
 if(left>.185&&left<.316)wall*=vec3(.75,.87,1.);
 vec3 pane=mix(vec3(.356,.541,.633),vec3(.771,.856,.97),blockHash(floor(grid.x)*67.+floor(grid.y)*18.33+key));
 vec3 b=mix(wall,pane,win*.815);
 b+=.064*step(q.y,.097);
 b=mix(b,vec3(.89,.918,.976),step(low-.793,y)*.698);
 float mist=clamp(.62-.112*k+.494*(1.-smoothstep(10.,53.,y)),.15,.915);
 result=mix(b,vec3(.738,.839,.964),mist);
 }
 return result;
}
void main(){
 vec3 v=normalize(dir);
 float a=atan(v.x,v.z)/6.28318530718+.5;
 float h=max(.0,v.y);
 float band=fract(a*3.+.684+(winter?0.:.00165*clock));
 float u=band-.107*sin(6.2831853*(band-.594))*pow(max(0.,sin(3.1415926*band)),.79);
 // Vary the angular height of each bank and feather joins into the horizon.
 float season=1.011+.154*sin(a*18.849556+.3)+.113*cos(a*12.56637+.85);
 float y=clamp((h-.033)*1.783/season,.0,1.);
 vec2 st=vec2(u,.112+.888*y);
 vec3 c=texture2D(clouds,st).rgb;
 if(abs(u-.36)<.018&&st.y<.37)c=mix(texture2D(clouds,vec2(.341,st.y)).rgb,texture2D(clouds,vec2(.38,st.y)).rgb,smoothstep(.342,.378,u));
 if(abs(u-.648)<.013&&st.y<.49)c=mix(texture2D(clouds,vec2(.634,st.y)).rgb,texture2D(clouds,vec2(.665,st.y)).rgb,smoothstep(.635,.661,u));
 vec3 air=mix(vec3(.53,.845,.98),vec3(.127,.435,.766),smoothstep(0.,.571,h));
 float seams=smoothstep(.0,.17,min(u,1.-u));
 float cloud=clamp((c.r-.105)*2.31,0.,1.)*seams*(1.-smoothstep(.81,1.,y));
 c=mix(air,c*vec3(.96,.99,1.),cloud);
 
 float haze=1.-smoothstep(.0,.13,h);
 c=mix(c,vec3(.55,.82,.99),haze);
 c=mix(c,vec3(.091,.372,.737),smoothstep(.461,.666,h));
 float d=max(.0,dot(v,sun));
 c+=vec3(1.,.85,.535)*(.22*pow(d,7.)+.75*pow(d,390.));
 // Only the cloud bank from the beach illustration is sampled. Shore, water and railway are meshes.
 if(!winter&&cameraPosition.x>204.&&cameraPosition.z>136.&&v.z>.13){
 float q=.502+atan(-v.x,v.z)*.528-.058;
 float m=smoothstep(.012,.19,min(q,1.-q))*(1.-smoothstep(.323,.581,h));
 float zone=1.-smoothstep(31.,94.,length(cameraPosition.xz-vec2(317.,185.)));
 float skyU=.41+abs(q-.41);
 vec3 sheet=texture2D(lakeSky,vec2(clamp((skyU-.405)/.595,.009,.99),clamp(h*2.268,.007,.982))).rgb;
 c=mix(c,sheet,m*zone*.974);
 }
 vec3 dusk=mix(vec3(1.,.693,.532),vec3(.146,.293,.587),smoothstep(0.,.578,h))*(c*.475+.718);
 dusk+=vec3(.113,.044,.074)*cloud;
 vec2 dirSun=normalize(sun.xz);
 float dx=atan(dot(v.xz,vec2(-dirSun.y,dirSun.x)),dot(v.xz,dirSun));
 float elev=asin(clamp(v.y,-1.,1.));
 vec2 sunsetUV=vec2(.354+dx*.746,.478+(elev-asin(sun.y))*2.394);
 vec2 m=min(sunsetUV,1.-sunsetUV);
 float mask=smoothstep(.0,.24,m.x)*smoothstep(.0,.167,m.y);
 dusk=mix(dusk,texture2D(sunsetArt,sunsetUV).rgb,mask*.923);
 dusk+=vec3(.96,.639,.357)*(.121*pow(d,16.)+.147*pow(d,519.)+.248*smoothstep(.99941,.99968,d));
 float un=fract(a*3.0+.135);
 float row=clamp((h-.004)*4.37,.006,.996);
 vec3 cloudsAtNight=texture2D(nightArt,vec2(un,clamp(row,.07,.998))).rgb;
 float surround=smoothstep(0.,.09,min(un,1.-un))*smoothstep(.004,.094,h)*(1.-smoothstep(.143,.24,h));
 vec3 moon=mix(vec3(.074,.202,.369),vec3(.012,.028,.123),h)*(.62+c*.53);
 moon=mix(moon,cloudsAtNight*(.541+.266*c),.713*surround);
 moon+=vec3(.174,.287,.473)*pow(d,17.);
 vec2 xyz=floor(vec2(a,h)*vec2(2800.,510.));
 moon+=step(.9986,fract(sin(dot(xyz,vec2(4.2,31.62)))*43758.1))*.38*smoothstep(.1,.31,h);
 if(winter){
 d=max(0.,dot(v,normalize(vec3(-.287,.209,1.))));
 moon+=vec3(.259,.39,.595)*(1.-smoothstep(.0,.556,h));
 moon+=vec3(.126,.082,.163)*(1.-smoothstep(0.,.194,h))*clamp(.62+.57*sin(12.*a),.2,1.);
 moon+=cloudsAtNight*vec3(.183,.248,.353)*surround;
 if(cameraPosition.y>18.){
 float mist=1.-smoothstep(.06,.368,h);
 moon*=vec3(.426,.576,.893);
 moon+=vec3(.099,.078,.141)*mist+cloudsAtNight*vec3(.18,.27,.453)*mist;
 }
 }
 moon+=vec3(.856,.808,.673)*(.34*pow(d,214.)+1.19*smoothstep(.999683,.999807,d));
 // Far silhouette of the evening city on the western horizon, beyond the pylons.
 if(night>.5&&!winter&&cameraPosition.x<35.&&v.x<-.046){
 vec2 road=normalize(vec2(-1.,.088));
 float toward=max(.003,dot(v.xz,road));
 float x=dot(v.xz,vec2(-road.y,road.x))/toward;
 vec2 uv=vec2(.5+x*.438,.106+v.y*1.385/toward);
 float fade=(1.-smoothstep(.2,34.5,cameraPosition.x))*(1.-smoothstep(21.,48.,abs(cameraPosition.z-102.)))
 *smoothstep(.013,.118,min(uv.x,1.-uv.x))*(1.-smoothstep(.884,1.,uv.y))*smoothstep(-.04,.009,uv.y);
 moon=mix(moon,texture2D(roadSky,uv).rgb,fade);
 }
 if(epilogue)c=distantCity(c,v);
 if(campSnow){
  float bank=smoothstep(.065,.58,h);
  vec3 sky=mix(vec3(1.,.762,.593),vec3(.263,.369,.64),bank);
  sky+=vec3(.159,.073,.048)*pow(max(0.,dot(v,normalize(vec3(.27,.14,-1.)))),12.);
  dusk=sky+vec3(.126,.092,.087)*cloud-.043;
  c=mix(vec3(.97,.89,.82),vec3(.291,.609,.844),bank)+.134*cloud;
  moon+=vec3(.134,.128,.212)*(1.-bank);
 }
 gl_FragColor=vec4(mix(mix(c,dusk,evening),moon,night),1.);
}`
const screenVert=`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`
const screenFrag=`
varying vec2 q;
uniform sampler2D colorTex,zTex;
uniform bool eco;
uniform vec2 pixel;
uniform float night;
float depth(vec2 p){return 1./(1.000025-texture2D(zTex,p).x);}
void main(){
 vec3 c=texture2D(colorTex,q).rgb;
 float z=depth(q);
 if(eco){
 // Four depth neighbours preserve the ink edges. Avoid full-resolution
 // ambient occlusion and bloom gathers on a phone.
 vec2 x=vec2(pixel.x,0.),y=vec2(0.,pixel.y);
 vec4 edges=vec4(depth(q+x),depth(q-x),depth(q+y),depth(q-y));
 float ink=dot(smoothstep(.012,.07,(edges-z)/z),vec4(.56));
 c=mix(c,vec3(.045,.087,.177),min(1.,ink)*.24);
 c+=max(vec3(0.),c-.745)*(.32+night*.57);
 c=(c-.44)*1.064+.449;
 gl_FragColor=vec4(c*(1.03-.22*dot(q-.5,q-.5)),1.);
 return;
 }
 vec3 bloom=vec3(.0);
 float line=.0;
 float occlusion=0.;
 for(int j=0;j<8;j++){
 float a=float(j)*.785398;
 vec2 o=vec2(cos(a),sin(a))*pixel;
 float d=depth(q+o);
 // Opposite directions sample the same pair of depths. Evaluate once per axis.
 if(j<4){
 vec2 stepAO=o*clamp(1720./z,3.,22.)*(j%2==0?.52:1.);
 float plus=depth(q+stepAO),minus=depth(q-stepAO);
 float bend=(z-min(plus,z*1.08)+z-min(minus,z*1.08))*.045;
 occlusion+=2.*smoothstep(.012,.19,bend)*(1.-smoothstep(.28,1.17,bend));
 }
 line+=smoothstep(.012,.07,(d-z)/z);
 vec3 b=texture2D(colorTex,q+o*(j%2==0?4.:11.)).rgb;
 bloom+=max(vec3(0.),b-.745);
 }
 c=mix(c,vec3(.045,.087,.177),min(1.,line*.36)*.272);
 c*=1.-occlusion*.037;
 c+=bloom*(.046+night*.093);
 c=(c-.44)*1.064+.449;
 c*=1.03-.22*dot(q-.5,q-.5);
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.021;
 gl_FragColor=vec4(c,1.);
}`

