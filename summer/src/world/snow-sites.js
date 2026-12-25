// Seasonal details share the transformations of the summer buildings. The
// three coordinate systems (camp, town, underground) are otherwise independent.
const frostCrowns=new Map(),mooredBoats=[],chimneyTops=[]
function drift(x,z,w,h,d,angle=0){
 const y=groundHere(x,z)
 if(y<-.93)return
 local(x,z,angle,()=>snowPuff(0,y-h*.14,0,w,h,d,.93,10,4))
}
function snowRail(a,b,r=.063){
 const extra=[0,r*.74,0]
 tube(add(a,extra),add(b,extra),r,white,r,7,-40)
}
function hangingLights(a,b,sag=.26,spacing=.32){
 const count=max(3,round(hypot(...sub(b,a))/spacing))
 let prev=a
 for(let i=1;i<=count;i++){
  const t=i/count,p=add(a,mul(sub(b,a),t))
  p[1]-=sag*4*t*(1-t)
  tube(prev,p,.011,0x263b42,.011,3,0,false)
  if(i<count){
   const [x,y,z]=p
   pole(x,y-.079,z,.033,.068,0xffc069,.02,5,-43)
   if(variant!==snowCoach)festoon.push([...xyz([x,y-.052,z]),.82+.22*sin(i*4)])
  }
  prev=p
 }
}
function hangingStar(x,y,z,size,lit=true){
 const tip=i=>[x+sin(i*PI/5)*size*(i%2?.424:1),y+cos(i*PI/5)*size*(i%2?.424:1),z]
 for(let i=0;i<10;i++)face([x,y,z],tip(i),tip(i+1),null,lit?0xffd076:0xfceac3,lit?-43:-42)
 if(lit)festoon.push([...xyz([x,y,z]),size*5.4])
}
function snowLantern(x,y,z){
 pole(x,y,z,.139,.057,0x8f3031,.121)
 pole(x,y+.052,z,.097,.223,0xffba51,.103,8,-43)
 pole(x,y+.265,z,.151,.116,0x993431,.045)
 for(let i=0;i<4;i++)pole(x+.101*cos(H*i),y+.05,z+.101*sin(H*i),.012,.24,ink)
 snowPuff(x,y+.354,z,.139,.072,.139,1,8,4)
 festoon.push([...xyz([x,y+.15,z]),2.57])
}
// Low snow-laden spruces and small hand-carved wooden skis.
function snowFir(x,z,h){
 local(x,z,R(0,PI),()=>{
  snowSolids.push(rect(0,0,.15*h,.15*h))
  pole(0,0,0,.043*h,h*.98,0x553934,.025,6)
  for(let i=0;i<5;i++){
   const y=(.142+.174*i)*h,r=(.31-.052*i)*h
   pole(0,y,0,r*.89,h*.273,0x134547,.023,9,-41)
   for(let k=0;k<7;k++)local(0,0,k*TAU/7+i*2.32,()=>{
    const d=r*R(.93,1.24),w=r*.51,a=y+R(-.023,.018)*h
    face([d,a,-w],[d,a,w],[0,y+.25*h,w*.4],[0,y+.23*h,-w*.4],0x81aaaa,64)
    snowPuff(d*.535,a+h*.081,0,d*.511,h*.051,w,.93,8,4)
   })
  }
  snowPuff(0,h*1.025,0,.043*h,.074*h,.043*h)
 },groundHere(x,z))
}
function skis(x,z,angle){
 local(x,z,angle,()=>both(s=>{
  const a=[s*.146,.051,.353],b=[s*.067,1.68,.028],c=[s*.056,1.859,.15]
  beam(a,b,.114,.04,s>0?0xa02a31:0xcc4637)
  beam(b,c,.111,.039,0xe1b455)
  for(const t of [.361,.52,.85,.893]){
   const p=add(a,mul(sub(b,a),t))
   box(...p,.122,.037,.064,t<.6?ink:ivory)
  }
  tube([s*.247,.018,.15],[s*.123,1.34,.207],.016,iron)
  pole(s*.123,1.322,.207,.028,.134,0x80422b)
 }),groundHere(x,z))
}
function winterLandscape(){
 // The foliage builder moves branches away from walls after recording the
 // crowns. Keep each snow cap within the clearance around its original centre.
 const buildings=rooms.filter(r=>!r.layer&&!['lake_shore_day','forest_day','camp_center_day'].includes(r.sound))
 for(const [x,y,z,w,h] of frostCrowns.values()){
  if(rand()>.39)continue
  let r=clamp(w*.29,.32,1.37)
  if(y<10)for(const room of buildings){
   if(!inside(room,x,z,r*1.1))continue
   const dx=x-room.x,dz=z-room.z
   const gap=max(abs(dx*room.c-dz*room.s)-room.w,abs(dx*room.s+dz*room.c)-room.d)
   r=min(r,gap*.91)
  }
  // Consume the same ripple phase so paths and drifts retain their positions.
  if(r<.12){rand();continue}
  snowPuff(x,y+.246*h,z,r,.316*r,.845*r,.92,8,4)
 }
 frostCrowns.clear()
 for(const [x,z] of trees){
  if(z<0||z>300||rand()>.648||ground(x,z)<-.78)continue
  drift(x,z,R(.61,1.43),R(.23,.58),R(.62,1.33),x)
 }
 // Follow the paved and woodland paths, including the doglegs by the lake.
 for(const r of paths){
  if(r.w>4.8||r.d>26||r.w<.47)continue
  const a=atan2(r.s,r.c)
  for(let z=-r.d+R(0,2.44);z<r.d;z+=R(1.88,4.05)){
   const x=(rand()<.5?-1:1)*(r.w+R(.27,.75))
   const u=r.x+r.c*x+r.s*z,v=r.z-r.s*x+r.c*z
   if(rooms.some(room=>!room.layer&&inside(room,u,v,.72))||ground(u,v)<-.66)continue
   drift(u,v,R(.54,1.04),R(.154,.411),R(1.08,2.26),a)
  }
 }
 onAvenue(()=>{
  for(let x=-149;x<57;x+=1.4)both(s=>onVerge(x,s*R(3.31,3.93),()=>drift(0,0,1.45,R(.21,.48),.84)))
 })
 // The old camp remains unlit. Snow collects on the damaged fence and stairs.
 at(166,606,-.204,()=>{
  snowRail([13.031,4.25,-8.908],[13.031,4.25,-2.45])
  snowRail([11.201,4.25,-2.4],[13.12,4.25,-2.4])
  both(s=>{
   for(let j=0;j<10;j++)drift(s*(2.85+j*1.04),7.53,1.273,R(.29,.683),.843)
   for(let j=0;j<7;j++)drift(s*R(2.25,10.35),.56,1.335,R(.31,.769),.976)
   for(let j=0;j<11;j++){
    const x=s*(1.712+j*.73)
    pole(x,6.27-R(.08,.48),.737,.004,.522,0x9ebdda,.049,5,-40)
   }
  })
 })
 at(146,429,0,()=>{
  for(let j=0;j<13;j++)drift(-2.75+j*.234,-1.21,.49,R(.14,.31),R(.27,.72))
  snowFir(-4.1,-2.19,2.963)
  // A pair of storm lanterns on the stones of the cold fire pit.
  both(s=>{
   snowPuff(s*.948,.137,0,.328,.184,.293,.57)
   snowLantern(s*.948,.301,0)
  })
 })
 // Bare verges under the utility lines along the highway.
 const points=[[-122,257],[0,247],[57,237],[90,238],[147,262],[205,278]]
 for(let i=1;i<points.length;i++)span(points[i-1].map(v=>v*S),points[i].map(v=>v*S),length=>{
  both(s=>{for(let j=-length/2;j<length/2;j+=1.58)drift(s*R(4.1,4.84),j,.99,R(.32,.78),1.73)})
 })
}
function winterArrival(){
 at(246,283,entranceAngle,()=>{
  const arch=t=>[2.94*cos(t),3.915+2.197*sin(t),0]
  for(let i=0;i<36;i++){
   const a=i*PI/36
   snowRail(arch(a),arch(a+PI/36),.074)
   const [x,y]=arch(a)
   pole(x,y-.17,.095,.035,.063,0xffb240,.021,5,-43)
   festoon.push([...xyz([x,y-.141,.095]),1.02])
  }
  snowPuff(0,5.449,0,1.841,.091,.137,.46,18)
  both(s=>{
   snowPuff(s*4.212,1.391,1.085,.674,.124,.665,.48,16)
   drift(4.212*s,1.68,1.174,.53,.77)
   drift(s*2.979,.26,.559,.576,.83)
   snowFir(5.83*s,1.415,3.21)
   snowFir(6.863*s,2.32,1.97)
   for(let i=0;i<5;i++){
    const x=(5.235+4.55*i)*s
    snowPuff(x,2.226,0,2.339,.142,.307,.41,14)
    hangingLights([x-2.24,2.24,.297],[x+2.24,2.24,.297],.57,.371)
    for(let j=-1;j<2;j++)drift(x+1.47*j,.44,1.262,R(.33,.68),1.12)
   }
  })
  snowPuff(-4.859,4.707,1.99,.569,.072,.097,.49)
 })
 storyGroup(snowCoach,()=>coachPlace(()=>{
  // Segmented so the snow follows the long roof and never covers the stairwell.
  for(let i=-4;i<=4;i++)snowPuff(i*1.284,3.235,0,1.014,R(.14,.231),1.296,.44,16)
  both(s=>{
   snowPuff(6.01,1.679,s*.62,.119,.061,.603,.64)
   for(const x of [-3.166,3.318])drift(x,s*1.18,.82,.219,.413)
   for(let i=0;i<10;i++){
    if(s>0&&(i===1||i===9))continue
    snowPuff(-5.451+i*1.151,1.533,s*1.29,.581,.071,.075,.65)
   }
  })
  for(let i=0;i<4;i++)hangingLights([-5.54+i*2.794,2.922,-.944],[-2.746+i*2.794,2.922,-.944],.193,.272)
 }))
}

function winterBuildings(){
 // Sill snow and hanging paper stars use each window's centre and outward normal.
 for(const {layer:l,p:[x,y,z],a:[s,c,w,h]} of panes){
  if(l)continue
  local(x,z,atan2(s,c),()=>{
   snowPuff(0,-h+.049,.112,w+.034,.076,.095,.59,12,4)
   if(h<.39||w<.41||x<90&&z>211)return
   const n=w>2?4:1
   for(let j=0;j<n;j++){
    const u=(j+.66)*2*w/n-w,v=h*.451+.059*sin(x+j)
    tube([u,h,-.076],[u,v,-.076],.004,ivory,.004,3,0,false)
    hangingStar(u,v,-.077,min(.168,h*.226),false)
   }
  },y)
 }
 for(const r of rooms){
  if(r.layer||(!r.cabinNumber&&!r.entrance)||r.sound==='boat_station_day')continue
  local(r.x+r.s*r.d,r.z+r.c*r.d,atan2(r.s,r.c),()=>{
   const w=r.w
   both(s=>{
    drift(s*(w-.304),.17,1.057,R(.35,.63),.658)
    for(let j=1;j<2*r.d;j+=1.67)drift(s*(w+.348),-j,.761,R(.24,.669),1.27)
    for(let j=1;j<w;j+=1.88)drift(s*j,-2*r.d-.17,1.453,R(.234,.586),.781)
   })
   if(r.cabinNumber){
    const id=r.cabinNumber,{shape,door:x,h:floorY}=r.cabinFront
    // Lamps sit beside the steps. Leave the number plate and both hinges clear.
    both(s=>drift(x+s*1.23,.612,.538,.395,.661))
    if(shape||id%3===0){
     const top=floorY+[3.265,5.24,3.9][shape]
     both(s=>{
      const left=[s*1.613,shape===2?3.74:3.09,.345],mid=[0,top,.345]
      hangingLights(left,mid,.162,.252)
     })
     hangingStar(0,top-.421,.348,.21)
    }else hangingLights([-1.764,3.222,.36],[1.764,3.222,.36],.368,.24)
    if(id===17||id===12||id===23||id===13)skis(id===17?-1.798:1.803,.188,.037)
    else if(id%2===0)skis(-1.748,.201,.037)
    if(id%3===1)snowLantern(x+1.132,floorY+.003,.164)
    return
   }
   const {door,porch,porchWidth,awning,y,h}=r.entrance
   if(door!=null&&porch){
    both(s=>{
     const x=door+s*porchWidth/2
     snowRail([x,y+.965,0],[x,y+.965,porch])
     drift(x,porch,.667,.436,.826)
    })
    if(awning){
     const a=porchWidth*.5+.18
     hangingLights([door-a,y+awning,porch*1.21],[door+a,y+awning,porch*1.21],.364)
    }
   }
   if(r.label!=='Санузел'&&r.label!=='Баня'){
    const segments=Math.ceil(w/2.81),length=(w*2-.236)/segments
    for(let j=0;j<segments;j++){
     const x=-w+.118+j*length,top=y+h-.128
     hangingLights([x,top,.162],[x+length,top,.162],.342,.372)
    }
   }
   for(let i=-w+1;i<w;i+=1.172){
    if(door!=null&&abs(i-door)<porchWidth*.5+.51||r.label==='Столовая'&&i>-5.41&&i<5.75)continue
    drift(i,.182,1.083,R(.268,.53),.619)
   }
   switch(r.label){
    case 'Столовая':
     hangingLights([-3.255,3.943,4.737],[5.299,3.943,4.737],.641)
     snowRail([-3,1.711,4.396],[5.181,1.711,4.396])
     both(s=>snowLantern(1.087+s*3.712,1.741,4.389))
     local(2.822,5.875,-1.869,()=>{
      snowPuff(0,1.514,-.244,.824,.171,1.176,.45,16)
      snowPuff(0,.94,1.521,.886,.11,.609,.51,16)
     })
     // Strings between the dining hall pillars, above the walking clearance.
     for(let z of [-3.76,-9.806,-15.921])hangingLights([-7.37,4.058,z],[7.37,4.058,z],.71,.497)
     for(let i=-2;i<=2;i+=2)for(let j=0;j<4;j++)snowLantern((i+.5)*3.69-.327,1.537,-2.241-j*3.033)
     break
    case 'Музкружок':
     for(let j=0;j<5;j++){
      const z=-j*2.432
      hangingLights([-7.5,2.619,z],[-7.5,2.619,z-2.432],.236,.224)
     }
     snowRail([-7.45,1.449,0],[-7.45,1.449,-12.12])
     break
    case 'Библиотека':
     hangingLights([3.949,3.392,1.484],[7.283,3.392,1.484],.338,.248)
     snowLantern(4.185,1.2,.496)
     break
    case 'Котельная':
     chimneyTops.push(xyz([3.079,11.745,-4.656]))
     break
    case 'Раздевалка и душ':
    case 'Склад':
     both(s=>skis(2.27*s,.146,.12*s))
     break
    case 'Баня':
     chimneyTops.push(xyz([2.425,7.018,-7.438]))
     snowPuff(-3.34,1.058,2.047,.729,.171,.362,.713)
     hangingLights([-3.73,3.761,1.832],[0,5.128,1.832],.353)
     hangingLights([0,5.128,1.832],[3.73,3.761,1.832],.353)
     break
   }
  },r.base)
 }
}
function winterVenues(){
 at(636,68,.38,()=>{
  const ribs=[[-6.986,1.26],[-5.941,4.952],[-2.788,8.891],[2.788,8.891],[5.941,4.952],[6.986,1.26]]
  for(let i=1;i<ribs.length;i++){
   const [x,y]=ribs[i-1],[u,v]=ribs[i]
   face([x,y+.126,1.31],[x,y+.126,-5.29],[u,v+.126,-5.29],[u,v+.126,1.31],white,-40)
   snowRail([x,y+.113,1.31],[u,v+.113,1.31],.139)
   hangingLights([x,y,1.438],[u,v,1.438],.167)
  }
  // A six-armed illuminated snowflake hanging inside the proscenium.
  for(let j=0;j<6;j++){
   const a=j*PI/3
   const p=(r,t=0)=>[r*sin(a)+t*cos(a),5.45+r*cos(a)-t*sin(a),-.72]
   const rod=(a,b)=>tube(a,b,.049,ivory,.044,6,-43)
   rod(p(0),p(1.51))
   for(let s of [-1,1]){
    rod(p(.876),p(1.306,s*.368))
    rod(p(.41),p(.758,s*.343))
   }
   festoon.push([...xyz(p(1.51)),1.88])
  }
  tube([0,6.94,-.72],[0,8.86,-.72],.014,iron)
  hangingLights([-5.953,4.911,1.441],[5.953,4.911,1.441],1.393)
  both(s=>{

   for(let i=0;i<5;i++)snowLantern(s*(1.041+i*1.19),1.357,1.467)
   for(let j=0;j<10;j++)drift(7.11*s,j*1.62+2.314,.743,.489,1.326)
   snowFir(5.664*s,2.534,2.206)
  })
  snowRail([-6.986,1.34,1.486],[6.986,1.34,1.486],.087)
  for(let i=0;i<8;i++){
   const z=3.526+i*1.426
   for(let s of i<2?[0]:[-1,1]){
    const w=s?2.835:6.727
    snowPuff(s*3.795,.484,z,w,.114,.185,.368,20)
    both(k=>drift(s*3.795+k*(w-.199),z,.333,.183,.347))
   }
  }
 })
 at(417,270,-.176,()=>local(0,-13.9,0,()=>{
  hangingLights([-4.894,3.128,2.108],[4.894,3.128,2.108],.58)
  both(s=>{
   drift(s*4.89,1.994,.62,.56,.65)
   drift(s*6.131,.833,1.052,.48,.839)
   snowPuff(s*6.131,1.067,1.237,.581,.093,.096,.433)
   snowPuff(s*6.131,1.067,.202,.581,.093,.096,.433)
   for(let k of [-1,1])snowPuff(6.131*s+.51*k,1.066,.716,.109,.084,.531,.512)
   pole(6.131*s,1.195,.701,.006,.354,0xd4edff,.041,6,-40)
   snowRail([-4.448,.984,.569*s],[4.448,.984,.569*s])
   for(let j=-4;j<=4;j++){
    const drop=R(.13,.376)
    pole(j*.994,1.443-drop,.342*s,.005,drop,white,.034,5,-40)
   }
  })
 }))
 // The ice is a thin surface over the existing pitch. Leave both goals and
 // all approaches in place, with the lights anchored to the ball-stop posts.
 at(852,315,-.182,()=>local(8.635,-11.934,0,()=>{
  flat(0,.147,0,39.28,26.325,white,-45)
  both(s=>{
   snowRail([s*19.494,2.537,-2.619],[s*19.494,2.537,2.619],.089)
   for(let i=0;i<5;i++){
    const z=-15.61+i*6.244
    hangingLights([s*21.72,4.641,z],[s*21.72,4.641,z+6.244],.489)
   }
   for(let j=-9;j<=9;j++)if(abs(j)>2)drift(s*20.226,j*1.515,.843,R(.341,.604),1.376)
   for(let j=-11;j<=11;j++)if(abs(j)%5)drift(1.701*j,13.89*s,1.348,.36,.767)
  })
  for(let i=-2;i<=2;i++)hangingLights([-21.72,4.629,i*6.244],[21.72,4.629,i*6.244],1.051,.82)
 }))
 function court(w,y,d){
  snowRail([-w,y,0],[w,y,0],.038)
  both(s=>{
   drift(s*w,0,.513,.367,.53)
   snowLantern(s*w,y+.056,0)
   for(let j=-4;j<=4;j++)drift(s*(w+1.79),d*j/4,.988,R(.219,.514),d*.221)
  })
 }
 at(726,310,-.17,()=>court(5.037,2.535,9))
 at(798,243,.792,()=>local(-12.941,-11.817,-.744,()=>court(3.791,1.652,8.6)))
 at(778,315,-.174,()=>{
  for(let j=0;j<5;j++){
   const z=j*3.103-15.262
   snowRail([-4.68,1.711+j*.133,z],[4.68,1.711+j*.133,z])
   for(let i=-2;i<=2;i++)drift(i*2.338,z,.412,.261,.394)
  }
 })
}

function winterCoast(){
 for(const [x,z,a] of mooredBoats)local(x,z,a,()=>{
  for(const v of [-1,.041,1.126])snowPuff(0,-.534,v,.551,.071,.168,.44)
  for(const s of [-1,1])snowRail([s*.582,-.379,-1.002],[s*.626,-.379,1.111],.044)
 })
 at(514,456,PI,()=>{
  for(let i=-2;i<=2;i++)hangingLights([3.426*i-1.713,3.069,-3.018],[3.426*i+1.713,3.069,-3.018],.312)
  snowRail([-8.771,1.326,-12],[8.771,1.326,-12])
  both(s=>{
   snowRail([s*1.698,1.177,2.66],[s*1.698,1.177,17.624])
   snowRail([s*1.986,1.311,-1.776],[s*10.667,1.311,-1.776])
   snowRail([s*10.71,1.281,-2.186],[s*10.71,1.281,-11.785])
   snowLantern(s*8.73,1.36,-12)
   for(let i=0;i<6;i++){
    const z=2.67+i*2.991
    if(i%2===0)snowLantern(s*1.698,1.231,z)
    snowPuff(s*1.647,.121,z,.229,.15,1.581,.646)
    snowPuff(s*13.8,.125,z-13.6,.173,.113,1.673,.661)
   }
   for(let j=0;j<6;j++){
    const x=s*(2.023+j*1.691)
    if(j%2)snowLantern(x,1.336,-1.776)
    snowPuff(x,.364,-1.933,.98,.176,.318)
   }
  })
 })
 // Pack ice is restricted to the beach and quiet stretches outside the
 // two straight boat routes. The individual edges stand above the water.
 function floe(x,z,r){
  const phase=R(0,TAU),d=R(.47,.93),y=-.878+R(0,.048)
  function edge(i,t){
   const a=TAU*i/9,v=r*(1+.162*cos(3*a+phase)+.083*sin(5*a+phase))
   return [x+v*cos(a),t,z+v*d*sin(a)]
  }
  for(let i=0;i<9;i++){
   face([x,y+.026,z],edge(i+1,y),edge(i,y),null,white,-40)
   face(edge(i,y),edge(i+1,y),edge(i+1,-.939),edge(i,-.939),0x9abbdc,-42)
  }
 }
 inCove(()=>{
  for(let j=0;j<119;j++){
   const x=R(-32,34),z=R(5,32)
   if(groundHere(x,z)<-.93)floe(x,z,R(.18,1.74))
  }
  for(let i=-2;i<3;i++)local(15.87+i*1.71,-3.526,-.93,()=>{
   snowPuff(0,.411,.227,.346,.104,.245,.46)
   snowRail([-.34,.938,-.56],[.34,.938,-.56])
   drift(0,.213,.651,.339,.543)
  })
  for(let i=-18;i<19;i++)drift(i*1.479,-2.43+sin(i*.91),1.311,R(.25,.51),.77)
  both(s=>{
   snowRail([s*30.436,s>0?1.121:2.011,4.165],[s*30.436,s>0?1.121:2.011,14.441])
   for(let j=0;j<=4;j++)drift(s*30.132,3.9+j*1.93,.912,.442,1.22)
  })
 })
 for(let j=0;j<82;j++){
  const x=R(180,246),z=R(203,234),t=z-195.5
  if(min(abs(x-195+.852*t),abs(x-231-.532*t))>5.6&&ground(x,z)<-1)floe(x,z,R(.27,1.522))
 }
 for(const [m,n,a] of [[406,569,-.245],[613,599,.19]])at(m,n,a,()=>{
  for(let j=0;j<28;j++){
   const x=R(-7.7,10.54),z=R(-10.73,-3.74)
   if(groundHere(x,z)>-.91)drift(x,z,.931,R(.191,.394),.774,x)
  }
  snowFir(4.68,.839,2.618)
  const x=m===406?1.054:-2.218,z=m===406?-5.145:-4.83
  const h=groundHere(x,z)
  drift(x,z,.57,.395,.572)
  snowLantern(x,h+.321,z)
  snowFir(-4.18,.462,1.803)
 })
 for(let j=0;j<124;j++){
  const a=j*TAU/124,[x,z]=poolPoint(a,R(1.011,1.103))
  drift(x,z,R(.531,1.51),R(.216,.583),R(.586,1.29),a)
  if(j%3===1)for(let k=0;k<6;k++){
   const [u,v]=poolPoint(a+k*.006,R(.934,.985))
   const h=R(.21,.744)
   tube([u,-.913,v],[u+.125,h-.91,v+.041],.013,0xb79263,.006,4)
   if(k%2)pole(u+.125,h-.931,v+.041,.024,.153,0x744630)
  }
 }
}
const iceLighting=`
  if(id==-45.||id==-8.&&(vP.z<84.||vP.y>.72)){
   bool rink=id==-45.;
   vec2 uvIce=vP.xz,q=(vT-.5)*vec2(39.28,26.325);
   float grain=.46*a.g+.32*b.b+.22*c.r;
   vec3 ice=mix(vec3(.179,.381,.537),vec3(.614,.78,.866),smoothstep(.12,.91,grain));
   float graze=pow(1.-clamp(V.y/dist,0.,1.),3.);
   vec3 horizon=mix(vec3(.73,.866,.96),vec3(.964,.618,.569),evening);
   ice=mix(ice,horizon,graze*.86);
   if(rink){

    float circle=length(q);
    float paintLine=min(abs(circle-4.),abs(q.x));
    float sideLine=abs(abs(q.x)-8.4);
    float faceoff=abs(length(abs(q)-vec2(13.,6.5))-3.042);
    float aa=max(.021,fwidth(circle));
    ice=mix(ice,vec3(.087,.369,.659),.64*(1.-smoothstep(.07,.07+aa,sideLine)));
    ice=mix(ice,vec3(.835,.181,.173),.58*(1.-smoothstep(.047,.047+aa,min(faceoff,paintLine))));
    float strokes=0.;
    for(int i=0;i<5;i++){
     float f=float(i);
     vec2 p=q+vec2(5.*sin(f*2.4),3.7*cos(f*1.9));
     float lane=length(p*vec2(.621,1.));
     strokes+=edge(lane*.657+.52*f,.007)*(.18+.47*b.r);
    }
    ice+=.226*strokes;
    ice=mix(ice,vec3(.88,.901,.96),smoothstep(.841,1.,max(abs(vT.x-.5),abs(vT.y-.5))*2.+brush*.58));
   }else{
    float vein=abs(grit(uvIce*.038+.006*c.rg).g-.533);
    float line=1.-smoothstep(.002,.011+fwidth(vein),vein);
    ice+=.17*line*smoothstep(.37,.61,a.r);
    ice=mix(ice,vec3(.81,.864,.945),smoothstep(.518,.719,grain+brush*.43));
   }
   ice*=mix(vec3(.846,.873,.959),vec3(.989,.99,1.),sunlit);
   ice*=mix(vec3(1.),vec3(.277,.414,.667),night);
   ice+=.116*brush;
   if(rink){
    // Broken amber reflections in the skate scratches beneath each festoon.

    float v=mod(q.y+3.122+.193*(grain-.5),6.244)-3.122;
    float u=mod(q.x+.41+.09*brush,.82)-.41;
    ice+=vec3(1.,.59,.237)*(.24*evening+.34*night)
      *exp(-2.3*v*v-18.*u*u)*smoothstep(.27,.63,grain)*(.31+graze);
   }
   gl_FragColor=vec4(ice,1.);return;
  }
  if(id==-8.){
   // Slow dark ripples leave both boat crossings clear.
   vec2 water=vP.xz*vec2(.037,.253);
   float wave=grit(water+clock*.008).g*.62+grit(water*1.71-clock*.011).r*.38;
   float glint=pow(max(0.,dot(normalize(-V.xz),normalize(sun.xz))),32.);
   float air=smoothstep(17.,164.,dist);
   vec3 sky=mix(vec3(.649,.807,.947),vec3(.939,.673,.593),evening);
   vec3 color=mix(vec3(.096,.227,.357),vec3(.419,.563,.737),wave);
   if(waterReflection){
    vec4 proj=lakeMatrix*vec4(vP,1.);
    vec2 tc=proj.xy/proj.w*.5+.5;
    color=mix(color,texture2D(lakeTex,tc+vec2(.004,.024)*(wave-.5)).rgb,.356);
   }
   color=mix(color,sky,air*.87);
   color+=vec3(.97,.65,.364)*glint*(.11+smoothstep(.516,.673,wave))*evening;
   gl_FragColor=vec4(color*mix(vec3(1.),vec3(.243,.373,.529),night),1.);return;
  }
`
