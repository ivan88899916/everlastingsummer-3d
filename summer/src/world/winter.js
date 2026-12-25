// The town (layer 2) is always winter. This switch belongs to the camp only.
let snowSeason=false
// State 7 controls the coach on the highway viewpoint.
const snowVariant=8,snowCoach=9,snowSolids=[],snowBranches=[],festoon=[]
function snowBranch(x,y,z,w,h){
 if(layer||w<1.08||typeof skipCrown!=='undefined'&&skipCrown)return
 const [X,Y,Z]=xyz([x,y,z])
 if(Y<.38)return
 const [u,v]=plazaFrame(X,Z)
 if(abs(u)<19&&v>-18&&v<36)snowBranches.push([X,Y,Z,w,h])
 else if(w>1.35&&Y>1.1){
  const k=floor(X/3.2)*100000+floor(Z/3.2)*100+floor(Y/4)
  if(!frostCrowns.has(k))frostCrowns.set(k,[X,Y,Z,w,h])
 }
}

// Indexed superellipsoids keep the rounded lips smooth even in a close-up.
// These buffers use the same layout, lighting, culling and shadow pass as the camp.
function snowPuff(x,y,z,w,h,d,shape=1,n=10,rows=6,cell=-40,color=white){
 const center=xyz([x,y,z]),g=batch(center[0],center[2]),base=g.vertices||0
 const count=(rows+1)*n,end=base+count
 const signed=(a,p)=>Math.sign(a)*pow(abs(a),p)
 const tint=rgb(color),phase=R(0,TAU)
 // The index count of a grid exceeds the capacity used for independent quads.
 const firstGrid=!g.indexStride
 g.indexStride=6
 if(firstGrid||end>g.capacity)growBatch(g,max(end,g.vertices||0))
 let idx=g.elements||0
 for(let j=0;j<=rows;j++){
  const t=PI*j/rows-H
  for(let i=0;i<n;i++){
   const a=i*TAU/n,k=base+j*n+i
   const X=cos(a)*cos(t),Y=sin(t),Z=sin(a)*cos(t)
   const ripple=1+.046*sin(3*a+phase)*cos(t)+.028*cos(5*a+phase+t)*cos(t)
   const u=w*signed(X,shape)*ripple,v=d*signed(Z,shape)*ripple
   const [nx,ny,nz]=unit([signed(X,2-shape)/w,signed(Y,2-shape)/h,signed(Z,2-shape)/d])
   g.p[3*k]=center[0]+co*u+si*v
   g.p[3*k+1]=center[1]+h*signed(Y,shape)*ripple
   g.p[3*k+2]=center[2]+co*v-si*u
   g.n[3*k]=round(127*(co*nx+si*nz));g.n[3*k+1]=round(127*ny);g.n[3*k+2]=round(127*(co*nz-si*nx))
   for(let m=0;m<3;m++)g.c[3*k+m]=round(tint[m]*16383.75)
   g.m[k]=cell
   if(j){
    const b=i===n-1?k+1-n:k+1
    g.i[idx++]=k-n;g.i[idx++]=k;g.i[idx++]=b
    g.i[idx++]=k-n;g.i[idx++]=b;g.i[idx++]=b-n
   }
  }
 }
 g.vertices=end;g.elements=idx
}

// Read the actual roof panels before their packed buffers move to the GPU.
// Contiguous strips of a barrel roof share the same lift and no inner skirt.
function snowyRoofs(){
 const edges=new Map()
 function edge(a,b,A,B){
  const key=add(a,b).map(x=>round(x*100)).join('/')
  if(edges.has(key))edges.delete(key)
  else edges.set(key,[a,b,A,B])
 }
 for(const g of chunks.values()){
  if(g.layer||g.variant||g.hinge||g.glass||g.lod)continue
  for(let i=0;i<g.elements;){
   const k=g.i[i],quad=i+3<g.elements&&g.i[i+3]===k
   i+=quad?6:3
   if(!quad||g.m[k]!==-11||abs(g.n[3*k+1])<31||g.n[3*k+1]===-127)continue
   const p=Array.from({length:4},(_,j)=>Array.from(g.p.subarray(3*(k+j),3*(k+j+1))))
   const q=p.map(([x,y,z])=>[x,y+.186+.027*sin(x*2+z),z])
   face(...q,white,-40)
   for(let j=0;j<4;j++){const b=(j+1)%4;edge(p[j],p[b],q[j],q[b])}
  }
 }
 for(const [a,b,A,B] of edges.values()){
  face(a,b,B,A,white,-40)
  // Icicles and the overhanging roll only on exposed eaves, never at the ridge.
  const len=hypot(...sub(a,b))
  if(len<.3||max(a[1],b[1])<.79)continue
  const n=Math.ceil(len/.68)
  let previous=add(a,[0,.098,0]),radius=.132
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,[x,y,z]=add(a,mul(sub(b,a),t))
   if(rand()<.32&&y>.6){
    const drop=R(.08,.39)
    pole(x,y-drop,z,.006,drop+.09,0xc1e1fa,.033,4,-40)
   }
   const next=add(add(a,mul(sub(b,a),(j+1)/n)),[0,.098,0])
   const endRadius=j===n-1?.132:R(.116,.159)
   tube(previous,next,radius,white,endRadius,10,-40,false)
   if(j===0||j===n-1)snowPuff(...(j===0?previous:next),.14,.14,.14,1,8,4)
   previous=next;radius=endRadius
  }
 }
}
function winterFurniture(){
 for(const r of campBenches)if(!rooms.some(room=>!room.layer&&inside(room,r.x,r.z)))local(r.x,r.z,atan2(r.s,r.c),()=>{
  snowPuff(0,.516,0,r.w+.01,.104,.267,.47,16)
  snowPuff(0,.954,-.403,r.w+.04,.083,.081,.56,16)
  for(const s of [-1,1])snowPuff(s*(r.w-.12),.018,-.13,.41,.19,.56)
 },r.base)
 for(const [x,y,z,h] of campLamps){
  snowPuff(x,y+h+.395,z,.296,.154,.296)
  snowPuff(x,y,z,.57,.244,.49)
 }
 for(const [x,y,z,w,h] of snowBranches){
  if(rand()>.53)continue
  const r=w*R(.21,.36)
  local(x,z,R(0,PI),()=>{
   snowPuff(0,0,0,r,r*.33,r*.76,.88,8,4)
   snowPuff(r*.56,-r*.1,.19*r,r*.62,r*.3,r*.54,1,8,4)
  },y+h*.26)
 }
 snowBranches.length=0
}
function snowman(){
 snowSolids.push(rect(0,0,.86,.86))
 snowPuff(0,.41,0,.56,.54,.55,1,20,12)
 snowPuff(.02,1.07,0,.404,.411,.402,1,18,12)
 snowPuff(0,1.644,0,.312,.316,.319,1,18,12)
 const wool=0xc53139
 for(let j=0;j<3;j++)oval(0,.88+j*.173,.401-abs(1-j)*.035,.041,.041,.031,ink)
 for(const s of [-1,1]){
  oval(s*.123,1.695,.295,.03,.034,.025,ink)
  tube([s*.316,1.136,0],[s*.807,1.35,.085],.033,pine,.019,6)
  tube([s*.65,1.278,.061],[s*.681,1.452,.062],.016,pine,.009,5)
 }
 for(let j=-2;j<=2;j++)oval(j*.05,1.516+.009*j*j,.294,.016,.017,.018,ink)
 tube([0,1.622,.26],[.023,1.607,.573],.058,0xf37926,.008)
 pole(0,1.33,0,.334,.122,wool,.305,24)
 beam([.14,1.413,.293],[.206,1.009,.4],.153,.049,wool)
 for(let j=0;j<2;j++)box(.202,1.05+j*.045,.421,.154,.017,.018,ivory)
 pole(0,1.81,0,.303,.095,0x2a5a70,.298,24)
 pole(0,1.9,0,.28,.212,wool,.143,20)
 snowPuff(0,2.157,0,.1,.1,.1)
}
function christmasFir(){
 snowSolids.push(rect(0,0,1.47,1.47))
 pole(0,0,0,.15,5.62,pine,.04)
 for(let j=0;j<10;j++){
  const t=j/10,r=2.02*(1-t)+.12,y=1.01+j*.495
  const count=round(15-8*t)
  for(let k=0;k<count;k++){
   const a=k*TAU/count+j*2.4,d=r*R(.83,1.14),h=y+R(-.159,.139)
   local(0,0,a,()=>{
    tube([0,y+.75,0],[d,h,0],.38*(1-t*.71),0x16505a,.055,7,-41)
    for(let l=0;l<4;l++){
     const f=.28+.21*l,u=f*d,v=h+.84*(1-f),w=(.439-.19*f)*(1-.48*t)
     // Fold two sprays down from the branch. The last needles hang below the snow.
     for(const s of [-1,1]){
      const a=u-.44*d,b=u+.19*d,q=v+.37
      face([b,v-.36,w*s],[b-.23,v-.49,-w*1.21*s],[a,q,-w*1.54*s],[a,q+.15,w*s],0x779c91,64)
      face([b+.11,v-.13,0],[u,v-.35,s*w*1.7],[a,q+.06,s*w],[a,q+.08,0],0x9bb8a4,64)
     }
     snowPuff(u,v+.05,0,d*.231,w*.53,w*R(.87,1.22),.82)
     if(l===3)snowPuff(u+.135*d,v-.043,.062,d*.152,w*.47,w*.73)
    }
    if(k%2===0){
     const c=pick([0xf13c36,0xffb843,0xab2136])
     tube([d*.99,h+.024,.07],[d*.99,h-.161,.07],.011,brass,.011,4)
     oval(d*.99,h-.205,.07,.111,.119,.111,c,12,8,-42)
    }
    festoon.push([...xyz([d*1.092,h+.031,0]),.93])
   })
  }
 }
 pole(0,5.49,0,.27,.64,0x285152,.014,9,-41)
 const top=6.75
 pole(0,5.95,0,.041,.65,brass)
 const tip=(j,z)=>{let a=j*PI/5,r=j%2?.204:.47;return [sin(a)*r,top+cos(a)*r,z]}
 for(let j=0;j<10;j++)for(let s of [-1,1])face([0,top,s*.123],tip(j,0),tip(j+1,0),null,0xffc344,-43)
 festoon.push([...xyz([0,top,.14]),2.5])
}
function winterSquare(){
 // The long drifts sit beside the seats. Keep the cleared walkway and grate open.
 for(const s of [-1,1]){
  for(let i=0;i<38;i++){
   const z=i*1.13-8
   snowPuff(s*R(10.6,11.5),-.12,z,R(1.14,2.22),R(.44,.91),R(1.21,2.42),1,14)
   snowPuff(s*R(9.33,10.4),.011,z+.62,R(.67,1.36),R(.143,.38),R(.79,1.911))
  }
  // Golden festoons suspended between the lamps.
  for(let row=0;row<2;row++){
   let last
   for(let i=0;i<=42;i++){
    const t=i/42,x=s*(9.69+(row?0:.76*(1-t))),y=4.16-1.09*sin(PI*t),z=-3.87+14.92*(row+t)
    const p=[x,y,z]
    if(last)tube(last,p,.014,ink,.014,3,0,false)
    if(i%2)festoon.push([...xyz([x,y-.029,z]),.89])
    last=p
   }
  }
 }
 local(.52,-3.44,.066,()=>{
  snowPuff(0,.098,1.25,5.78,.29,3.68,.4,40,10)
  for(let j=0;j<27;j++){
   const x=j*.416-5.44
   snowPuff(x,.047,4.42,R(.72,1.58),R(.21,.409),R(.67,1.29),.95,14)
   snowPuff(x,.065,R(.95,3.41),R(.94,2.07),R(.32,.535),R(1.3,1.84))
   if(abs(x+1)>1.86)snowPuff(x,.053,-2.2,1.33,R(.28,.47),2.96)
  }
 })
 local(.405,-3.43,-.038,()=>snowPuff(0,2.069,0,1.31,.164,1.075,.37,24,8))
 local(-3.64,-1.47,.14,christmasFir)
 local(4.67,1.1,-.37,snowman,.275)
 snowPuff(9.32,.736,2.99,.335,.117,.331,.5,16)
}
// Shade snow in world space. Keep the footprint trail fixed to the promenade,
// and let the existing local circuits illuminate drifts next to the lamps.
const snowLighting=`
 if(campSnow){
  ${iceLighting}
  bool foliage=leaf||id==-18.||(id==0.&&col.g>1.21*col.r&&col.b<.68*col.g);
  bool highway=id==-6.&&vP.x<99.&&vP.y<.15&&vP.z>86.&&vP.z<140.;
  bool road=id==-3.||id==-17.||highway;
  bool powder=id==-1.||road||(id==-6.&&vP.y<0.)||id==-40.||id==-11.&&n.y>.25;
  vec2 p=mat2(.98455,-.17509,.17509,.98455)*(vP.xz-vec2(226.044,96.048));
  float lamp=0.;
  for(int k=0;k<10;k++){
   if(radii[k]<.01)break;
   vec3 delta=vP-lamps[k];
   float r=dot(delta.xz,delta.xz)+.49*delta.y*delta.y;
   lamp+=exp(-.127*r)*smoothstep(0.,.24,1.-length(lamps[k].xz-cameraPosition.xz)/15.);
  }
  // Fixed pools under the rows of lights stay put when the nearest ten change.
  vec2 pool=vec2(abs(p.x)-9.76,mod(p.y+11.33,14.92)-7.46);
  float plazaGlow=exp(-dot(pool,pool)*.117)*exp(-.15*abs(vP.y-1.))
   *smoothstep(-9.,-4.,p.y)*(1.-smoothstep(26.,31.,p.y));
  float glow=(.58*min(1.13,lamp)+.63*plazaGlow)*(night+.78*evening+.047);
  float treeLight=exp(-.143*dot(p-vec2(-3.64,-1.47),p-vec2(-3.64,-1.47)));
  glow+=(treeLight*.52+.19*exp(-.12*dot(p-vec2(4.67,1.1),p-vec2(4.67,1.1))))*(night+evening);
  vec3 warm=vec3(.658,.301,.057)*glow;
  float mist=1.-exp(-.00053*dist*dist);
  vec3 air=mix(mix(vec3(.81,.863,.928),vec3(.824,.681,.726),evening),vec3(.155,.21,.371),night);
  if(emit||id==-43.){
   gl_FragColor=vec4(mix(vec3(1.,.858,.51),vec3(1.,.654,.25),float(id==-43.)),1.);return;
  }
  if(foliage||powder||id==-41.||id==-42.){
   float sky=clamp(.53+.47*n.y,0.,1.);
   float light=sunlit*max(.0,dot(n,sun));
   float value=.55*a.b+.29*b.g+.16*c.r;
   vec3 shade=mix(mix(vec3(.51,.649,.833),vec3(.405,.467,.704),evening),vec3(.162,.248,.45),night);
   vec3 lit=mix(mix(vec3(.913,.92,.949),vec3(.993,.781,.68),evening),vec3(.429,.62,.817),night);
   vec3 snow=mix(shade,lit,.079+.31*sky+.59*light);
   snow*=.623+.377*sky;
   snow+=.23*brush+.072*(value-.5);
   if(foliage){
    float luma=dot(col,vec3(.21,.67,.12));
    float cap=smoothstep(.32,.62,luma*.76+.33*vT.y+.35*value+.19*brush);
    if(id==64.&&treeLight>.33)cap*=.32;
    if(id==-18.)cap=smoothstep(.28,.76,value+n.y*.38);
    vec3 needles=mix(vec3(.033,.09,.167),vec3(.15,.317,.439),clamp(luma*1.7+.23*brush,0.,1.));
    if(id==64.&&treeLight>.33)needles=vec3(.023,.144,.141)+col*.55;
    snow=mix(needles*(1.-.69*night),snow*(.74+.42*luma),cap);
   }else if(id==-41.||id==-42.){
    snow=col*(.68+.39*sky-.24*night)+.22*pow(max(0.,dot(n,normalize(vec3(-.4,.7,.5)))),12.);
   }else{
    float crystals=smoothstep(.822,.966,grit(vP.xz*4.89+vP.y).g);
    snow+=.13*crystals;
    if(vP.y<.24){
     float shadeTree=texture2D(canopy,(vP.xz*3.6+vec2(185.,91.))/vec2(2048.,1280.)).r;
     snow*=1.-.34*shadeTree;
    }
    if(highway){
     float track=abs(vT.y-.5)*7.7;
     if(vP.x>66.&&vP.z>109.)track=abs(vP.x-84.35+.12*(vP.z-122.46));
     float rut=1.-smoothstep(.09,.23,abs(track-.93)+brush*.14);
     snow-=vec3(.12,.116,.119)+vec3(.24,.218,.17)*rut;
    }else if(road){
     snow-=vec3(.105,.089,.067)*(.94+.71*brush);
     float path=p.x+1.39+.093*p.y+.49*sin(p.y*.39);
     float stepNo=floor(p.y/.69);
     vec2 foot=vec2(path+.12*cos(3.14159*stepNo),mod(p.y,.69)-.345);
    foot.x+=foot.y*.19*cos(3.14159*stepNo);
    float print=min(length((foot+vec2(0.,.059))/vec2(.064,.107)),length((foot-vec2(0.,.077))/vec2(.05,.055)));
     float trail=smoothstep(1.6,3.,p.y)*(1.-smoothstep(24.,31.,p.y));
     snow-=vec3(.119,.098,.054)*trail*(1.-smoothstep(.49,1.12,print+.61*brush));
     snow+=.044*trail*exp(-34.*pow(abs(print-1.07),2.));
    }
   }
   if(id==-40.||road){
    float contact=.44*exp(-2.8*dot(p-vec2(4.67,1.1),p-vec2(4.67,1.1)));
    contact+=.37*exp(-.61*dot(p-vec2(-3.64,-1.47),p-vec2(-3.64,-1.47)));
    snow*=1.-contact*(1.-smoothstep(.34,.83,vP.y));
    snow+=.062*evening;
   }
   snow+=warm*(foliage?.41:1.);
   if(torch)snow+=vec3(.49,.388,.26)*smoothstep(.928,.997,normalize(mat3(viewMatrix)*V).z)*exp(-dist*.13);
   gl_FragColor=vec4(mix(snow,air,mist*.91),1.);return;
  }
  if(!inLitRoom(vP.xz,-.02)&&id!=-8.){
   vec3 cool=col*mix(vec3(.694,.694,.771),vec3(.251,.32,.473),night);
   cool+=col*sunlit*max(.0,dot(n,sun))*.37+.18*brush;
   cool+=warm*(.32+.48*col);
   if(id==-5.||id==-23.||id==-31.||id==-6.||id==-2.||id==0.){
    float dust=smoothstep(.67,.92,n.y+.68*brush)*smoothstep(.03,.36,vP.y);
    cool=mix(cool,vec3(.694,.761,.91)*(1.-.46*night)+warm,.87*dust);
   }
   if(torch)cool+=vec3(.66,.57,.47)*smoothstep(.805,.984,normalize(mat3(viewMatrix)*V).z)*max(0.,1.-dist*.072);
   if(id<=0.){
    gl_FragColor=vec4(mix(cool,air,mist*.89),1.);return;
   }
  }
 }
`
function buildSnow(){
 storyGroup(snowVariant,()=>dress(241225,()=>{
  snowyRoofs()
  winterFurniture()
  onPlaza(winterSquare)
  dress(10771,winterLandscape,3)
  dress(53409,winterBuildings,0)
  dress(23341,winterVenues,0)
  dress(77418,winterCoast,0)
  dress(44138,winterArrival,0)
 },0))
}
