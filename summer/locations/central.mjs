// Recompose the walkable views in local building coordinates. Resolve these
// after planting so the camera changes never reseed the forest elsewhere.
const directions={
 2:[-2.44,18.37,-1.158,0,.159],
 3:[-2.655,6.93,-.12,0,.271],
 4:[1.286,-5.12,-.118,-3.23,-.423],
 5:[-.154,5.714,-.167,0,.069], 6:[-.371,-.153,.024,-5.15,-.177],
 7:[.45,4.916,.024,0,.115], 8:[.043,-.128,-.078,-4.915,-.151],
 9:[-.057,4.99,-.02,0,.067], 10:[.039,-.109,-.119,-4.34,-.147],
 11:[.172,5.52,.057,0,.091], 12:[.296,-.108,.097,-4.873,-.182],
 14:[1.861,-2.891,-.476,-7.223,-.055],
 15:[.123,5.376,-.135,.12,.083],
 16:[.425,-3.723,.235,-7.414,-.01],
 17:[-9.246,-4.383,-6.692,-11.864,-.104],
 18:[-14.226,9.343,-7.476,.956,.071],
 19:[-8.438,1.699,-2.29,2.566,.129],
 20:[.238,-.512,.316,-7.015,-.158],
 21:[-12.323,8.463,-6.05,.7,.111],
 22:[1.678,-3.05,-.951,-8.616,-.075],
 23:[-13.823,3.718,-4.817,-1.491,.125],
 24:[.139,-1.339,.172,-7.529,-.067],
 25:[-11.523,9.374,-5.142,-.123,.082]
}
export function central(change,offline){
 change("function spot(name,x,z,tx=0,tz=0,pitch=0,group=",`const townViews=${JSON.stringify(directions)},adjustedViews=[]
function spot(name,x,z,tx=0,tz=0,pitch=0,group=`)
 change('const p=xyz([x,0,z]),t=xyz([tx,0,tz]);places.push',`const i=places.length
 if(townViews[i]){
 const [a,b,c,d,pitch]=townViews[i],u=xyz([a,0,b]),v=xyz([c,0,d])
 adjustedViews.push([i,{x:u[0],z:u[2],yaw:atan2(u[0]-v[0],u[2]-v[2]),pitch}])
 }
 const p=xyz([x,0,z]),t=xyz([tx,0,tz]);places.push`)
 change('for(let r of [...floors,...collisions]){','for(const [i,c] of adjustedViews)Object.assign(places[i],c)\n for(let r of [...floors,...collisions]){')
 plaza(change)
 homes(change)
 campus(change)
 rooms(change)
 if(offline)return
 // Generic locations (e.g. administration) share roomKind 1 with the
 // cabins. Select the four named rooms once per frame by their own labels.
 change("set('roomKind',0);", "set('townCabin',0);set('roomKind',0);")
 change('function roomTheme(room){',`const townCabinIds=[5,7,9,11]
 function roomTheme(room){
 set('townCabin',room?1+townCabinIds.findIndex(i=>places[i].name===room.label):0)`)
 change('uniform int roomKind;',`uniform int roomKind;
 uniform int townCabin;
 bool centralRoom(){return townCabin>0||(roomKind>1&&roomKind<7);}`)
 change('a+=.21*veil;',`if(centralRoom()){
 float window=roomKind==1?.72:roomKind==5?.531:.637;
 a+=window*veil;
 col+=vec3(.124,.165,.24)*veil;
 }else a+=.21*veil;`)
 change('result+=vec3(.356,.321,.312)*reflection;',`result+=vec3(.356,.321,.312)*reflection;
 if(centralRoom()){
 float halo=flare*(1.-.44*evening);
 result+=vec3(.126,.141,.196)*halo*(roomKind==1?1.33:.877);
 }`)
 change(' gl_FragColor=vec4(result,1.);',shade+'\n gl_FragColor=vec4(result,1.);')
}
function plaza(change){
 // The same flagpoles and speaker are seen from both ends of the square.
 change('dress(32023,()=>{squareSpeaker();promenadeBeds();danceSet()},0)',`dress(32023,()=>{squareSpeaker();promenadeBeds();danceSet()},0)
 dress(67206,()=>{
 for(let s of [-1,1]){
 for(let j=0;j<4;j++){
 const x=s*11.55,z=-3+j*7.46
 tube([x,2.988,z],[x-s*.596,4.082,z+.115],.091,0x615138,.045,5,-5,false)
 for(let k=0;k<3;k++){
 const p=[x-s*R(.641,1.74),R(4.383,6.358),z+R(-2.331,2.27)]
 tube([x-s*.596,4.082,z+.115],p,.05,0x594333,.011,4,-5,false)
 crown(...p,R(2.59,3.59),R(1.71,2.44),k?2:3,.794)
 }
 }
 for(let j=0;j<16;j++){
 const x=s*R(1.08,4.827),z=R(3.38,4.52)
 grass(x,z,R(.271,.6),j%4===0,.103)
 }
 }
 for(let k of [-1,0,1]){
 pole(k*3.4,.096,-2.64,.128,.39,0xd9d6c8,.104)
 box(k*3.4,.604,-2.57,.041,.171,.033,0x534e42)
 tube([k*3.4,.644,-2.548],[k*3.4+.047,12.784,-2.63],.009,0xb7b5ae,.008,3,-5,false)
 }
 },1)`)
 // Thin only the rear, central skyline above the cottage roofs.
 change('if(shoreTree)high=6.63',`if(shoreTree)high=6.63
 if(!layer&&p[2]<88&&p[2]>40){
 const centralAxis=p[0]-226.044+(p[2]-96.048)*.1778
 const depth=96.048-p[2]
 if(abs(centralAxis)<3.418+.107*depth)high=min(high,4.91+.184*depth)
 }`)
}
function homes(change){
 change('lilac(-3.827,.346,1.16);lilac(3.045,.5,1.289)',`lilac(-3.827,.346,1.16);lilac(3.45,.509,1.174)
 dress(17444,()=>{
 for(let j=0;j<4;j++){
 const end=[1.051+j*.541,2.462+j*.462,.946+j*.061]
 tube([3.278,1.053,.57],end,.039,0x735c41,.012,4,-5,false)
 for(let i=0;i<6;i++){
 const p=add(end,[R(-.387,.657),R(-.37,.38),R(-.14,.18)])
 crown(...p,R(.37,.72),R(.32,.55),pick([8,9]),1.83)
 }
 hangingLeaves(end,add(end,[.063,-.659,.13]),4)
 }
 for(let j=0;j<16;j++)grass(R(-3.58,3.79),R(3.82,4.241),R(.174,.293),j%5===0)
 })`)
 change('else both(s=>shrub(s*2.971,.163,2.109,3.31,2))',`else both(s=>shrub(s*3.264,.079,1.67,1.116,2))
 if(un)dress(3134,()=>{
 for(let s of [-1,1])for(let j=0;j<8;j++){
 const a=[s*R(1.53,3.017),R(3.43,4.02),R(.96,1.394)]
 const b=add(a,[s*.134,-R(1.05,2.748),.098])
 tube([s*2.861,2.713,.822],a,.027,0x56412e,.01,4,-5,false)
 hangingLeaves(a,b,8)
 crown(...add(mul(a,.46),mul(b,.54)),.779,1.237,5,.746)
 }
 })
 if(sl)dress(3612,()=>{
 box(-1.411,.429,1.362,.357,.055,.281,0x3c6c88)
 box(-1.407,.472,1.362,.341,.032,.263,0xf1e1c6)
 pole(-1.855,.404,1.44,.076,.132,0xcfb991,.069,8)
 hoop(-1.922,.471,1.45,.042,.011,brass,10)
 hoop(1.475,.328,1.235,.168,.012,iron,14,2)
 pole(1.475,.314,1.236,.163,.008,0x685035)
 })`)
 change('hoop(1.684,1.056,.463,.155,.013,pine,16)',`flat(0,.061,1.594,7.389,1.143,0xcbad82,-3)
 box(0,.084,1.055,7.41,.058,.081,0xddc892,-6)
 hoop(1.684,1.056,.463,.155,.013,pine,16)`)
 change('box(0,h*.41,-d/2,w-.62,h*.82,d-.57,0x514233,-2)','box(0,h*.41,-d/2,w-.62,h*.82,d-(sl||dv?1.171:.57),0x514233,-2)')
}
function campus(change){
 // Keep the extra paved areas independent of the routing graph. Grass and
 // ferns retain their normal random stream even when moved off the paving.
 change('function grass(x,z,size=1,flower=false,y=0){',`const townPaving=[]
 function townWalk(a,b,w,draw){
 span(a,b,d=>{townPaving.push(rect(0,0,w,d));draw(d)})
 }
 function grass(x,z,size=1,flower=false,y=0){`)
 change('function fern(x,z,size){',`function fern(x,z,size){
 if(!layer){
 const [u,,v]=xyz([x,0,z])
 const p=townPaving.find(r=>inside(r,u,v,.24))
 if(p){
 const across=(u-p.x)*p.c-(v-p.z)*p.s
 const offset=(across<0?-1:1)*(p.w+.63)-across
 x+=offset*(p.c*co+p.s*si);z+=offset*(p.c*si-p.s*co)
 }
 }`)
 // Pave the approach with the rest of the camp's paths.
 change("named('Дорожки',prepareGardens)",`named('Дорожки',()=>{
 prepareGardens()
 at(613,320,-.164,()=>{
 townWalk([-14.661,9.151],[-6.729,3.63],2.263,d=>{
 flat(0,.082,0,2.263,d,0x887d60,-6)
 for(let i=0;i<17;i++)for(let j=-1;j<=1;j++)flat(j*.681,.083,-d*.5+(i+.5)*d/17,.651,d/17-.034,0xead8ae,-6)
 both(s=>box(s*1.081,.093,0,.129,.14,d,0xeee1c9,-6))
 })
 })
 })`)
 // Low ferns wrap the old trunks on the turn between the square and the lawn.
 change('function gardenBackdrops(){',`function gardenBackdrops(){
 dress(324199,()=>{
 for(const [x,z] of [[229.53,130.518],[230.438,130.824],[231.457,131.372]]){
 crown(x,.722,z,2.098,1.641,2,.87)
 crown(x-.028,.677,z-.054,1.751,1.432,3,.97)
 }
 },0)`)
 // The planting seed stays unchanged around the new dining path.
 change('if(pavedStreets.some(p=>inside(p,X,Z,-.155))',`if(townPaving.some(r=>inside(r,X,Z,.191)))return
 if(pavedStreets.some(p=>inside(p,X,Z,-.155))`)
 change('h*=shrubScale(u,v,h)',`h*=shrubScale(u,v,h)
 if(townPaving.some(r=>inside(r,u,v,.637))){h*=.145;w*=.47}`)
 change('if(door!=null&&y>.008&&porch)stair(door,porch+.012,1.928,y',`if(door!=null&&y>.008&&porch)stair(door,porch+.012,w===19?3.236:1.928,y`)
 change('lamp(4.447,2.016);bench(6.591,1.041)',`lamp(4.447,2.016);bench(3.623,.931)
 dress(40499,()=>{
 for(let s of [-1,1]){
 const u=s*1.591
 pole(u,.034,2.146,.031,.951,0x40564e)
 pole(u,.616,1.136,.031,.959,0x40564e)
 tube([u,1.58,1.133],[u,.983,2.149],.042,0x4e6761)
 }
 for(let j=0;j<17;j++)grass(R(2.278,4.423),R(1.562,1.991),R(.232,.452))
 })`)
 change('greenBelt([[-10.321,6.141,.778],[-8.713,5.629,1.074]],.872,1.065,false)','greenBelt([[-10.823,3.054,.418],[-8.982,2.53,.367]],.366,1.065,false)')
 change('greenBelt([[-12.84,1.929,2.171],[-11.279,1.842,1.549]],.713)','greenBelt([[-12.84,1.929,.757],[-11.279,1.842,.415]],.713)')
 change('579:-13.161,644:12.184','579:-19.73,644:12.184')
 change("onVerge(u,-3.399,rest)","onVerge(u,x===579?-3.93:-3.399,rest)")
 change('[-12.711,2.695,1]','[-14.73,2.01,1]')
 change('lamp(-10.643,3.679)','lamp(-14.348,2.128)')
 change('greenBelt([[-7.627,4.83,.681],[-4.939,4.672,.462]],.62,1.072,false)','greenBelt([[-7.082,2.431,.35],[-4.421,2.331,.253]],.59,1.072,false)')
 change('tree(-9.481,1.814,0,1.11);shrub(-8.939,.434,1.251,3.184,1)',`tree(-11.092,-8.812,0,1.11)
 {const [x,,z]=xyz([-9.481,0,1.814]);seededTree.set(trees.at(-1),[x,z])}
 shrub(-9.183,.158,.731,2.783,1)
 townPaving.push(rect(-11.328,2.864,4.624,5.916))
 flat(-11.328,.077,2.864,4.624,5.916,0xc2a488,-3)
 dress(71928,()=>{
 for(let i=0;i<9;i++){
 const a=[-11.092,3.912,-8.812],b=[R(-12.767,-10.577),R(3.451,5.11),R(-3.252,-1.813)]
 tube(a,b,.043,0x583d34,.012,4,-5,false)
 crown(...b,R(1.327,2.612),R(1.84,2.619),i%2?3:1,.892)
 }
 })`)
 change('flat(2.356,.054,2.869,2.155,1.29,0xe3c998,-3)',`flat(2.356,.054,2.869,2.155,1.29,0xe3c998,-3)
 townWalk([-14.742,3.879],[-5.835,1.689],2.819,d=>{
 flat(0,.073,0,2.819,d,0xe4cdae,-3)
 both(s=>box(s*1.361,.086,0,.082,.076,d,0xebe1c9,-6))
 })
 box(-5.96,3.794,-4.431,.113,.113,8.81,0x9c7653,-2)`)
 change('bench(.132,.988);lamp(5.72,1.341)',`bench(.132,.988);lamp(5.72,1.341)
 townWalk([-11.816,6.936],[-6.069,.904],1.97,d=>{
 flat(0,.074,0,1.97,d,0xded0a4,-3)
 both(s=>box(s*.957,.077,0,.108,.089,d,0xd3b983,-6))
 })
 dress(369302,()=>{
 for(let j=0;j<6;j++){
 const x=-7.402,z=-j*2.431
 beam([x,1.964,z],[x+.773,2.779,z],.067,.098,0x7e7251)
 }
 })`)
}
function rooms(change){
 change('flat(0,.022,-2.257,1.897,2.904,white,[0,45,46,47,49][kind])',`flat(0,.022,-2.584,1.867,mt?2.532:2.812,white,[0,45,46,47,49][kind])
 dress(83288+kind,()=>{
 for(let j of [-1,1]){
 const x=(mt?.364:dv?-.387:0)+j*.648
 pole(x,1.244,back+.083,.031,.861,0x9b775a)
 for(let k=0;k<4;k++)box(x+j*.05*k,1.517,back+.097+.02*(k%2),.054,1.221,.037,k%2?0xf4d9cf:0xe0c7d4)
 }
 tube([-.987,2.167,back+.139],[.987,2.167,back+.139],.019,0x4b4444)
 })`)
 change('for(let i=0;i<6;i++){locker(-5+i*1.87',`dress(14772,()=>{
 for(let j=0;j<6;j++){
 const x=-2.783+j*.245
 pole(x,2.455,-7.984,.079,R(.286,.397),pick([0xba8261,0xc4c3bf,0x845f44]))
 }
 })
 for(let i=0;i<6;i++){locker(-5+i*1.87`)
 change('table(-.69,-4.982,3.84,1.578,.826,0x988f83)',`table(-.69,-4.982,3.84,1.578,.826,0x988f83)
 dress(93462,()=>{paperStack(.622,.831,-4.641,4);mug(.979,.831,-4.983);lampDesk(-1.975,.832,-5.372)})
 `)
 change('diningDetails()\n spot(',`diningDetails()
 dress(991,()=>{
 for(let s of [-1,1])for(let z of [-3.76,-9.806,-15.921]){
 const x=s*7.37
 tube([x,2.829,z+.263],[x,2.812,z+.471],.016,iron)
 plant(x,2.694,z+.418)
 }
 })
 spot(`)
 change('readingRoomDetails()\n spot(',`readingRoomDetails()
 dress(40014,()=>{
 for(let s of [-1,1]){
 box(3.199*s,3.112,-3.923,.071,.153,5.177,0x84715e)
 for(let j=0;j<4;j++)box(3.28*s,3.136-j*.083,-1.374,.652-j*.099,.087,.128,0xb86337)
 }
 })
 spot(`)
 change('clinicDetails()\n spot(',`clinicDetails()
 dress(37845,()=>{
 for(let j=-3;j<=3;j++){
 const x=-3.386+.217*j
 box(x,2.376,-5.052,.204,.341,.055,j%2?0xeee1cc:0xc7d5ce)
 }
 tube([-4.178,2.576,-5.074],[-2.586,2.576,-5.074],.032,iron)
 })
 spot(`)
 change('musicDetails()\n })',`musicDetails()
 dress(369,()=>{box(-1.767,3.29,-4.29,.121,.132,7.429,0x816951);box(1.767,3.29,-4.29,.121,.132,7.429,0x816951)})
 })`)
}
// World-space masks follow the actual wall planes. Reuse the existing grain
// and the dynamic sun shadow, including on mobile, with no extra samplers.
const shade=`
if(!winter&&!below&&!emit&&dist<43.){
 if(indoor&&centralRoom()){
  float dayRoom=roomBlend*(1.-night)*(.98-.48*evening);
  vec3 tint=vec3(1.);
  if(roomKind==1){
   // The cabin interiors have different timber colours and window directions.
   if(townCabin==4)tint=vec3(.954,1.021,.899);
   else if(townCabin==3)tint=vec3(1.061,1.012,.963);
   else if(townCabin==2)tint=vec3(1.036,.996,.961);
   else tint=vec3(.938,1.009,1.074);
  }else if(roomKind==2){
   float split=smoothstep(246.,260.,vP.x);
   vec3 glint=mix(vec3(.164,.088,.039),vec3(.031,.096,.138),split);
   result+=dayRoom*glint*(1.-smoothstep(.81,1.27,vP.y))*(.26+.74*max(n.y,0.));
  }else if(roomKind==3){
   float gloss=max(0.,n.y)*(1.-smoothstep(.19,.44,vP.y));
   result+=vec3(.107,.044,.035)*gloss*dayRoom;
   tint=mix(vec3(1.09,.959,.889),vec3(.81,1.016,1.177),smoothstep(.177,1.89,vP.y));
  }else if(roomKind==4){
   tint=mix(vec3(.817,.919,.954),vec3(.985,1.011,1.06),smoothstep(.7,2.49,vP.y));
  }else if(roomKind==5){
   tint=vec3(1.034,1.055,.982);
  }else{
   // Concentrate the amber night lamp on the top of the storage cabinet.
   float falloff=smoothstep(1.,4.4,length(vP.xz-roomBounds.xy)+max(0.,2.94-vP.y));
   vec3 cool=result*vec3(.563,.621,.859)+vec3(.029,.021,.095);
   result=mix(result,cool,roomBlend*night*(.139+.784*falloff));
   tint=vec3(1.056,1.058,1.021);
  }
  result*=mix(vec3(1.),tint,dayRoom);
 }
 vec2 town=vP.xz;
 if(town.x>133.&&town.x<306.&&town.y>32.&&town.y<165.&&vP.y<9.&&id!=-8.){
  float reach=(1.-smoothstep(26.,43.,dist))*(indoor?1.-roomBlend:1.);
  float lace=smoothstep(.408,.579,.47*b.g+.338*c.g+.192*a.r);
  float rise=vP.y+.372*(lace-.5);
  float grassLine=1.-smoothstep(.27,1.1,vP.y);
  float shade=0.,gold=0.,cover=0.;
  vec3 pool=vec3(0.);
  if((abs(town.x-176.)<8.&&abs(town.y-152.)<8.)||
    (abs(town.x-248.)<8.&&abs(town.y-68.)<8.)||
    (abs(town.x-196.)<9.&&abs(town.y-44.)<8.)||
    (abs(town.x-233.)<8.&&abs(town.y-50.)<8.)){
   bool south=town.y>120.;
   bool east=town.y>58.&&town.x>240.;
   bool west=town.x<214.;
   vec2 origin=south?vec2(176.364,151.524):east?vec2(248.152,67.648):west?vec2(196.65,44.298):vec2(232.834,49.597);
   vec2 axis=south?vec2(.84726,.53119):east?vec2(.98384,-.17903):vec2(.98294,-.18395);
   vec2 cabin=mat2(axis,-axis.y,axis.x)*(town-origin);
   cover=1.-smoothstep(4.03,7.41,length(cabin));
   float ledge=south?2.68:east?1.924:west?1.847:2.94;
   float curtain=rise+.232*abs(cabin.x)-.081*cabin.x;
   shade=smoothstep(ledge-.31,ledge+.38,curtain)*(south?.78:east?.883:west?.934:.637);
   gold=(.502+.472*lace)*(1.-shade)*(.636+.564*grassLine);
   if(!west&&!east&&!south)shade*=.678;
   if(leaf&&!grass){shade*=.521;gold*=.47;}
  }else if(abs(town.y-105.)<21.&&abs(town.x-225.)<17.){
   vec2 p=mat2(.98455,-.17509,.17509,.98455)*(town-vec2(226.044,96.048));
   cover=(1.-smoothstep(11.,15.,abs(p.x)))*(1.-smoothstep(9.94,14.81,abs(p.y-9.)));
   float side=smoothstep(2.4,8.11,abs(p.x+1.42*lace-.6));
   shade=side*(.49+.48*lace)*(.977-.52*smoothstep(.8,5.6,vP.y));
   gold=.327*(1.-side)*smoothstep(.48,2.12,vP.y);
  }else if(abs(town.y-114.8)<10.&&abs(town.x-149.93)<13.){
   vec2 p=mat2(.99328,-.11574,.11574,.99328)*(town-vec2(149.93,114.799));
   cover=1.-smoothstep(5.,9.6,length(p));
   float lintel=rise+.41*p.x;
   shade=smoothstep(1.21,2.72,lintel)*(.85+.15*lace);
   shade=max(shade,smoothstep(1.55,3.61,abs(p.x))*.682*lace);
   gold=(1.-shade)*(.704+.19*lace);
   pool=vec3(.055,.154,.296)*(1.-smoothstep(.381,3.32,length(p)))*(.647+.371*grassLine);
  }else if(abs(town.x-247.)<16.&&abs(town.y-132.)<15.){
   vec2 p=mat2(.98658,-.16327,.16327,.98658)*(town-vec2(253.782,132.48));
   cover=1.-smoothstep(9.78,13.772,length(p+vec2(7.,-.95)));
   float entry=1.-smoothstep(-11.69,-5.996,p.x-.461*rise);
   shade=max(entry*(1.-smoothstep(.819,2.28,p.y)),smoothstep(2.97,3.93,rise)*.783);
   shade=max(shade,smoothstep(-4.271,-1.23,p.x)*.639);
   float stair=1.-smoothstep(.83,4.33,length(p-vec2(-3.57,1.73)));
   gold=(1.-shade)*(.721+.306*grassLine)*(.832+.281*lace)+.652*stair;
   pool=vec3(.234,.365,.386)*stair*(.74+.26*lace);
  }else if(abs(town.x-291.)<15.&&abs(town.y-70.79)<18.){
   vec2 p=mat2(-.91672,-.39953,.39953,-.91672)*(town-vec2(285.66,70.794));
   cover=1.-smoothstep(8.271,13.99,length(p+vec2(5.,2.)));
   shade=max(1.-smoothstep(-9.31,-6.281,p.x-.317*rise),smoothstep(2.77,3.62,rise));
   shade=max(shade,smoothstep(-2.2,3.4,p.x+.54*rise)*.741);
   shade=max(shade,.493*lace);
   gold=(1.-shade)*.96;
   pool=vec3(.014,.043,.158)*(1.-smoothstep(1.,5.55,length(p-vec2(-4.23,.124))));
  }else if(abs(town.x-259.)<13.&&abs(town.y-89.84)<13.){
   vec2 p=mat2(-.84619,-.53288,.53288,-.84619)*(town-vec2(255.024,89.838));
   cover=1.-smoothstep(6.347,11.39,length(p+vec2(3.6,1.6)));
   float canopy=max(rise+.37*p.y+2.371,rise-1.11+p.x*.418);
   shade=smoothstep(2.87,4.068,canopy)*(1.-.92*smoothstep(3.909,4.334,vP.y));
   shade=max(shade,smoothstep(1.19,3.711,p.x)*.795);
   shade*=1.-.61*grassLine;
   gold=(1.-shade)*(.743+.434*lace);
   pool=vec3(.018,.043,.092)*(1.-smoothstep(1.12,5.28,length(p-vec2(-5.386,1.774))));
  }else if(abs(town.x-153.)<16.&&abs(town.y-58.)<16.){
   vec2 p=mat2(.31912,-.94772,.94772,.31912)*(town-vec2(151.394,62.245));
   cover=1.-smoothstep(8.18,14.86,length(p+vec2(4.,3.)));
   shade=1.-smoothstep(-5.027,-3.859,p.x-.36*rise);
   shade*=1.-smoothstep(.047,1.281,p.y);
   shade=max(shade,smoothstep(2.18,4.217,abs(p.x+5.48+.49*p.y))*.879*grassLine);
   gold=(1.-shade)*(.76+.45*lace);
   pool=vec3(.023,.063,.152)*(1.-smoothstep(1.471,5.819,length(p)));
  }
  if(cover>0.){
   float mask=cover*reach;
   vec3 cool=result*vec3(.361,.476,.646)+vec3(.019,.033,.072);
   float strength=mask*(1.-night)*(1.-.47*evening);
   result=mix(result,cool,shade*strength);
   result+=vec3(.172,.123,.037)*gold*strength;
   result+=pool*mask*night;
   result+=mask*gold*mix(vec3(.176,.066,.019)*evening,vec3(.019,.048,.102)*(.39+.61*grassLine),night);
  }
 }
}
`
