// The four illustrated cabins. Coordinates are local to the open doorway.
// The print numbers index a group of four pictures per atlas cell.
function printedSheet(n,a,b,c,d,t0=0,t1=1){
 const x=(n%2)*.5+.012,y=floor(n%4/2)*-.5+.512,l=y+t0*.476,h=y+t1*.476
 face(a,b,c,d,tone(white,1.19),40+floor(n/4),[x,l,x+.476,l,x+.476,h,x,h])
}
function cabinWallArt(kind,profile,back){
 const mt=kind===1,dv=kind===2,sl=kind===3,un=kind===4
 const wall=y=>.965*profile(y)
 // Posters follow the curvature of the roof. Each strip shares its seam with the next.
 function print(n,s,z,y,w,h){
 const point=(u,t)=>[s*(wall(y+h*t)-.017),y+h*t,z+s*w*(u-.5)]
 for(let i=0;i<12;i++){
 let t=i/12,v=(i+1)/12
 printedSheet(n,point(0,t),point(1,t),point(1,v),point(0,v),t,v)
 }
 }
 if(mt){
 print(0,-1,-2.815,1.46,.791,.907)
 print(1,-1,-3.617,1.632,.463,.806)
 print(2,-1,-4.363,1.372,.608,.728)
 print(19,1,-4.112,1.423,.651,.699)
 print(1,1,-2.943,1.483,.836,.654)
 }else if(dv){
 print(4,-1,-2.969,1.549,.854,.739)
 print(5,-1,-3.987,1.363,.566,.701)
 print(6,1,-4.292,1.691,.407,.532)
 print(7,1,-3.431,1.771,.838,.625)
 print(8,1,-2.497,1.718,.749,.646)
 printedSheet(9,[.644,1.462,back+.019],[1.155,1.462,back+.019],[1.155,1.723,back+.019],[.644,1.723,back+.019])
 }else if(un){
 print(10,-1,-3.011,1.875,.736,.433)
 print(11,-1,-4.035,1.724,.881,.567)
 print(12,1,-4.366,1.757,.584,.393)
 print(13,1,-3.625,1.675,.761,.785)
 print(14,1,-2.799,1.663,.739,.739)
 }else{
 print(15,-1,-3.469,1.667,.901,.732)
 print(16,1,-4.311,1.709,.604,.527)
 print(17,1,-3.597,1.704,.718,.741)
 print(18,1,-2.761,1.786,.777,.531)
 }
 // Surface wiring, porcelain stand-offs, lamp shade and fringed edge.
 let z=back-.065,y=dv?2.763:mt?2.676:2.568
 for(let s of [-1,1]){
 let pts=[[0,y,z]]
 for(let j=0;j<=16;j++){
 let h=mix(y,1.027,j/16),x=s*(wall(h)-.045)
 pts.push([x,h,z])
 if(j%4===0)tube([x,h,z-.019],[x,h,z+.039],.024,0xc9ad81,.023,6)
 }
 pts.push([s*(wall(1.027)-.045),1.027,-.141])
 ribbon(pts,.009,ink)
 for(let k=1;k<6;k++)pole(s*(wall(1.027)-.045),.998,-k*.834,.017,.058,0xaf8753)
 }
 tube([0,y,z],[0,y,z+.051],.077,0x604437,.077,15)
 tube([0,y,z+.051],[0,y,z+.065],.061,0xe7cc9e,.061,15)
 for(let i=0;i<22;i++){
 const x=.191*sin(i*TAU/22),z=-2.575+.191*cos(i*TAU/22)
 if(!dv)pole(x,2.105,z,.006,.078,mt?0x5d4437:ink,.006,5)
 }
 hoop(0,2.18,-2.575,.197,.011,0x564331,22,1)
 pole(0,2.275,-2.575,.062,.061,0x8d6546,.044,12)
 // Towel shelves on both sides.
 both(s=>{
 let x=s*(wall(1.391)-.077),z=mt?-2.956:dv?-3.183:-3.497
 local(x,z,-s*H,()=>{
 box(0,1.36,.064,.612,.035,.259,0x925439,-2)
 for(let t of [-1,1])beam([t*.211,1.335,.149],[t*.211,1.216,-.013],.018,.026,iron)
 box(0,1.269,.16,.628,.019,.023,iron)
 const col=un&&s>0?0x5e9951:sl&&s<0?0xe2bd79:dv?0xf2d484:0xf1e4cf
 cloth(.031,1.281,.177,.284,.616,col)
 cloth(.031,1.281,.136,.279,.419,tone(col,.758))
 for(let j=0;j<2;j++)box(.027,.748+j*.069,.202,.271,.024,.008,tone(col,.773))
 for(let i=0;i<3;i++)box(.021,1.411+i*.042,.076,.298-i*.019,.054,.178,tone(col,.717+.095*i))
 })
 })
}
function wovenBed(kind,s){
 const mt=kind===1,dv=kind===2,sl=kind===3,un=kind===4
 const tidy=sl&&s===1,covered=un||(sl&&s<0)
 const c=tidy?0xd7a271:sl?0xb3b881:mt?0x8ebe96:un?0xa5c49a:0xadd4a8
 local(1.549*s,-2.94,0,()=>{
 solid(0,.441,0,.931,.149,2.05,0xffe6c2)
 box(0,.351,0,.937,.049,2.055,0x644635)
 const steel=0x4a5059
 for(let k of [-1,1]){
 const z=k*1.005
 both(t=>{
 let x=.451*t
 tube([x,.019,z],[x,.757,z],.022,steel,.022,8)
 pole(x,0,z,.037,.035,ink)
 let last=[x,.757,z]
 for(let i=1;i<=5;i++){
 let a=H*i/5,next=[t*(.332+.119*cos(a)),.757+.119*sin(a),z]
 tube(last,next,.022,steel,.022,8,0,false);last=next
 }
 tube([x,.322,-1.001],[x,.322,1.001],.014,steel)
 })
 tube([-.332,.876,z],[.332,.876,z],.022,steel)
 for(let i=-1;i<=1;i++)tube([i*.21,.499,z],[i*.21,.875,z],.011,steel)
 }
 // A shallow quilt sewn from a continuous grid, with a free corner hanging into the aisle.
 const side=mt?s<0?1:.38:un?s>0?1:.446:dv?s>0?1:.218:sl&&s<0?.21:0
 const q=(i,j)=>{
 let u=min(i/12,1),v=j/21
 let x=-(u*2-1)*s*.478
 let z=(covered?-.931:-.552)+(covered?1.913:1.489)*v
 let drop=clamp(i-12)*(.036+side*(.078+.312*pow(v,2.481)))
 let top=covered?.196*Math.exp(-((v-.093)**2*51+(u-.487)**2*6)):0
 let ripple=(tidy?.003:.017)*(sin(v*17+u*4.7)+.33*cos(v*31-u*11.5)+.45*sin(12*u+v))
 return [x-s*drop*.143,.546+top+ripple-drop,z+(tidy?0:.031)*sin(5.4*u+2.1*v)]
 }
 for(let j=0;j<21;j++)for(let i=0;i<13;i++){
 let a=q(i,j),b=q(i+1,j),e=q(i+1,j+1),f=q(i,j+1)
 let border=tidy&&(i===1||i===11||j===1||j===19)
 face(a,b,e,f,tone(c,border?1.259:.974+.065*sin(j*.61+i*.739)),-6)
 if(i===0||i===12){
 let l=i===0?a:b,r=i===0?f:e
 face(l,r,add(r,[0,-.041,0]),add(l,[0,-.041,0]),tone(c,.726))
 }
 if(j===0||j===20){
 let l=j===0?a:f,r=j===0?b:e
 face(l,r,add(r,[0,-.042,0]),add(l,[0,-.042,0]),tone(c,.794))
 }
 }
 if(!covered){
 if(tidy){
 oval(.028,.677,-.73,.318,.141,.201,0xfce2c6,14,6)
 pole(.028,.698,-.73,.266,.243,0xffefd7,.047,12)
 }else oval(.015,.585,-.751,.376,.089,.209,0xf1cdb8,12,6)
 }
 if(!mt||s<0){
 let x=s<0?.123:-.18
 let col=un?s<0?0xeac06a:0x508e53:dv?s<0?0xde9ba8:ivory:0xe8c491
 cloth(x,.895,-.976,.295,.302,col)
 cloth(x,.895,-1.047,.294,.194,tone(col,.911))
 box(x,.892,-1.015,.295,.014,.094,col)
 if(un&&s>0)box(x,.763,-.945,.289,.093,.012,0x254d36)
 }
 if(dv){
 if(s>0){
 for(let i=0;i<9;i++){
 let a=.042*i+.331
 let point=(u,v)=>add(q(u,v),[0,.029,0])
 for(let k=4;k<=12;k++)
 face(point(k,21*a),point(k+1,21*a),point(k+1,21*(a+.043)),point(k,21*(a+.043)),tone(0xf34531,.971+.081*sin(i)))
 }
 for(let j=0;j<4;j++)box(.2,.815-j*.052,1.035,.376,.053,.014,j%2?0xad2756:0x502134)
 }else{
 oval(.098,.616,.025,.108,.062,.071,0x546133)
 tube([.175,.609,.025],[.242,.609,.025],.023,iron)
 box(-.134,.653,-.59,.317,.053,.137,0x779f9b)
 }
 }
 if(un&&s>0||tidy){
 local(.006,.303,-.205,()=>{
 flat(0,.602,.017,.327,.231,0x71a2ab)
 flat(.039,.61,.003,.251,.201,0xa5c9c8)
 for(let k=0;k<6;k++)flat(.038,.614,-.065+.018*k,.186,.004,0x478195)
 })
 }
 box(.018,.147,.586,.607,.269,.581,mt?0x395992:un?0xb78c5f:0x8e5936)
 for(let t of [-1,1])box(t*.215,.151,.586,.039,.278,.586,0x55453c)
 })
}

function cabinLocker(kind,s){
 const mt=kind===1,dv=kind===2,sl=kind===3,un=kind===4
 local(s*1.53,-1.505,0,()=>{
 const wood=mt?0x795141:un?0x986840:dv?0xbe8043:0xa47343
 if(mt&&s<0)local(1.53,1.505,0,bedside)
 else{
 obstacle(0,0,.685,.471,0,.67)
 for(let t of [-1,1])box(.327*t,.337,0,.029,.668,.476,wood,-2)
 box(0,.343,-.229,.632,.657,.032,tone(wood,.52))
 for(let i=0;i<3;i++)box(0,.034+i*.331,0,.664,.034,.469,wood,-2)
 for(let i=0;i<6;i++)box(R(-.049,.05),.088+.331*floor(i/3)+.08*(i%3),.021,R(.366,.525),.078,R(.268,.405),pick([0x47736a,0xec8652,0x43859b,0xcabc8a,0x514461,0x733c39,0x9c8b71]),-6)
 local(-s*.319,.243,-s*(dv?1.183:sl?.851:1.104),()=>{
 box(.307*s,.352,0,.625,.625,.039,wood,-2)
 tube([.541*s,.584,.019],[.541*s,.584,.077],.025,iron,.021)
 oval(.541*s,.584,.078,.033,.033,.025,brass)
 })
 }
 let base=.717
 box(0,base-.007,0,.674,.017,.478,mt?0x9d7246:sl?0x4d8983:dv?0xc88648:0x789993)
 if(mt&&s===-1){
 oval(-.029,.896,-.04,.195,.181,.059,0x3c6299,19,8)
 hoop(-.029,.896,-.037,.188,.011,0x394268,24)
 }else if(dv&&s<0||sl&&s>0){
 pole(.02,base,0,.155,.091,0x84a3a0,.199,18)
 pole(.02,.81,0,.191,.003,0x496773,.19,18)
 box(.041,.825,-.043,.097,.031,.054,0xe2b179)
 }else if(un&&s>0){
 paperStack(-.094,.709,.049,2,.223,.281)
 pole(.097,base,.048,.065,.157,iron)
 for(let j=0;j<6;j++)tube([.092+R(-.023,.033),.857,.049],[.104+R(-.081,.073),R(.919,1.021),.047],.0065,j%2?pine:ink)
 vessel(.185,base,-.107,0xf1dbc7,.299)
 }else{
 for(let i=0;i<3;i++)box(0,base+.023+i*.047,.016,.42-i*.024,.05,.251,[0x4795a2,0xf6ce79,0x476565][i],-6)
 tube([-.151,.927,-.014],[.139,.927,-.014],.074,un?0x858a35:dv?0x993f36:0xdfb677,.071,12)
 }
 })
}
function cabinRack(kind,s,back){
 const mt=kind===1,dv=kind===2,sl=kind===3,un=kind===4
 const x=s*(mt?(s>0?1.501:1.127):dv?(s>0?1.639:1.514):1.347)
 const count=mt?s>0?2:4:dv?s<0?2:3:4
 const levels=mt?[1.213,1.516,1.852,2.141]:dv?[1.282,1.611,1.928]:[1.046,1.401,1.766,2.121]
 for(let i=0;i<count;i++){
 let y=levels[i],w=mt?.741:.864
 box(x,y,back,w,.027,.244,0x9c704b,-2)
 for(let t of [-1,1])box(x+.231*t,y-.056,back-.046,.023,.113,.063,iron)
 if(mt&&s<0||dv&&s<0){
 if(i===1)box(x-.026,y+.039,back,.267,.043,.135,dv?iron:0x6d78a0)
 if(i===0)pole(x+.155,y+.014,back,.041,.096,0xc1d9b9,.048)
 continue
 }
 if((i===1||i===2)&&!dv){
 let n=sl&&s<0||mt?6:3
 for(let j=0;j<n;j++){
 let h=R(.171,.29)
 box(x-.328+j*.054,y+.014+h/2,back,.049,h,.166,pick([0x853943,0x587781,0xceae76,0x344f6a,0xf0bb74]))
 box(x-.328+j*.054,y+.061,back+.084,.047,.009,.006,0xefc67f)
 }
 paperStack(x+.192,y+.017,back,un?2:4,.297,.175)
 }else if(i===3){
 if(s<0&&un)plant(x-.063,y+.018,back)
 else box(x-.167,y+.113,back,.367,.201,.227,0xbb834a,-2)
 }else if(!dv||i!==2){
 for(let j=0;j<(dv?2:4);j++)vessel(x-.243+j*.167,y+.014,back,pick([0x86644c,0x5a7b80,0xd3a14e,0xe3d8bf]),R(.119,.23))
 }
 }
 if(dv&&s>0){
 box(1.286,2.203,back,.814,.033,.226,0x946f50)
 box(1.366,2.274,back,.321,.106,.149,0x4b6c34)
 box(1.368,2.356,back,.162,.066,.132,0x66864a)
 tube([1.384,2.361,back+.035],[1.138,2.389,back+.104],.013,0x446140)
 for(let i=0;i<4;i++)oval(1.247+.076*i,2.252,back+.071,.033,.032,.015,ink,7,4)
 }
}
function cabinJug(x,z){
 pole(x,.012,z,.098,.243,0x789595,.101,12)
 for(let j=0;j<4;j++)pole(x,.041+.063*j,z,.104,.017,0xc1d8ce,.104,12)
 pole(x,.254,z,.099,.107,0xccded5,.043,12)
 pole(x,.359,z,.043,.044,0x704335,.045,10)
}
function broom(x,z,direction){
 tube([x,.209,z],[x-.24*direction,1.293,z-.09],.017,0xbd8e63)
 for(let i=-5;i<6;i++){
 let u=.017*i
 tube([x+u,.019,z+.017*sin(i)],[x+u*.353,.272,z-.015],.012,i%2?0xdeb35d:0xca8d35,.009,6)
 }
 box(x,.221,z,.093,.043,.067,0x9c5b38)
}
function cabinDesk(kind,back){
 const mt=kind===1,dv=kind===2,sl=kind===3,un=kind===4
 const x=mt?-.047:dv?-.287:0
 local(x,back+.533,0,()=>{
 table(0,0,1.465,.635,.772,mt?0xffe5c2:dv?0xffffd7:un?0x96623b:0xb58c5c)
 both(s=>{
 seat(s*.913,.026,-s*H)
 if(dv)local(s*1.088,.043,-s*H,()=>cloth(.013,.88,.023,.157,.417,0x4593b1))
 })
 for(let i=0;i<3;i++)local(R(-.067,.035),.115,R(-.311,.237),()=>{
 flat(0,.777+i*.006,0,.258,.191,0xfffcef)
 for(let k=0;k<6;k++)flat(-.011,.781+i*.006,k*.017-.06,.196,.002,0x827778)
 })
 tube([-.105,.801,.163],[.1,.803,.231],.007,0x2d4462)
 mug(-.431,.774,.129,mt?0x4f8fa4:0xebe7ca);mug(.433,.774,.117,dv?ink:ivory)
 if(mt){
 box(-.541,.916,-.046,.101,.288,.139,0xd3dfdc)
 pole(-.541,1.067,-.046,.03,.029,white)
 pole(-.029,.772,-.131,.091,.255,0x4591ab,.074,14)
 pole(-.029,1.027,-.131,.073,.054,0xe2dbcd,.065,14)
 plant(-.285,.774,-.046)
 box(.94,.588,.076,.217,.229,.413,0x513047,-6)
 hoop(.94,.699,.107,.095,.011,ink,16,2)
 }else if(dv){
 plant(-.077,.781,-.099)
 mug(.592,.774,.032,0xe6c93c)
 }else if(sl){
 paperStack(-.383,.781,-.096,2,.214,.161)
 local(-.587,.051,-.087,()=>beam([-.023,.792,.019],[.024,1.023,-.068],.075,.018,iron))
 }else{
 lampDesk(.316,.773,-.111,0xfae1a6)
 clockFace(-.135,.859,-.039,.093)
 paperStack(-.474,.784,-.095,5,.239,.179)
 box(.517,.904,-.062,.163,.252,.152,0x325684)
 }
 })
}

function storyCabin(kind,d,profile){
 const mt=kind===1,dv=kind===2,sl=kind===3,un=kind===4,back=-d+.197
 // Keep the established scenery stream independent of the hand-furnished interiors.
 for(let j=0;j<(mt?62:58);j++)rand()
 dress(41093+kind,()=>{
 cabinWallArt(kind,profile,back)
 flat(0,.022,-2.257,1.897,2.904,white,[0,45,46,47,49][kind])
 both(s=>{
 wovenBed(kind,s)
 cabinLocker(kind,s)
 cabinRack(kind,s,back)
 })
 cabinDesk(kind,back)
 if(mt){
 box(.078,2.467,back,2.729,.043,.304,0x927557,-2)
 for(let i=0;i<4;i++)paperStack(-.791+i*.456,2.487,back,i%2?1:3,.307,.191)
 for(let x of [-1.096,.791])vessel(x,2.489,back,0xebded1,.218)
 cabinJug(-1.938,-1.111)
 slippers(-.961,-3.27,0x6b716a)
 plant(.221,1.037,back-.085)
 }else if(dv){
 cabinJug(-.635,-4.131)
 hoop(1.192,.344,-4.694,.319,.026,ink,28)
 for(let i=0;i<20;i++)tube([1.192,.344,-4.694],[1.192+.304*cos(i*TAU/20),.344+.304*sin(i*TAU/20),-4.694],.004,ivory,.004,4)
 let u=.14
 oval(u,.132,-4.163,.131,.132,.131,0xe49945,14,8)
 hoop(u,.132,-4.163,.132,.01,0x3b918d,16)
 for(let i=0;i<7;i++){
 let a=(i+.5)*TAU/7
 pole(u+.112*sin(a),.067,-4.163+.112*cos(a),.011,.13,0x488778)
 }
 hoop(.992,.982,back+.041,.131,.011,ink)
 for(let k=-3;k<4;k++){
 const u=k*.031,h=sqrt(.125**2-u*u)
 for(let t of [0,1])tube([.992+(t?u:-h),.982+(t?-h:u),back+.039],[.992+(t?u:h),.982+(t?h:u),back+.039],.002,0xaba898,.002,3)
 }
 pole(.992,1.105,back+.041,.018,.238,red)
 slippers(.967,-3.239,0xb83728)
 }else if(un){
 cabinJug(.131,-4.037)
 slippers(1.003,-2.809,0x37364e)
 slippers(-1.027,-3.071,0xdbdaa2)
 for(let i=0;i<3;i++)paperStack(-1.317,.004,-4.207+i*.266,2+i,.261,.253)
 broom(1.139,-4.685,-1)
 guitar(-2.19,-4.462,0xb56732)
 }else{
 cabinJug(-.393,-4.047)
 slippers(-.961,-3.321,0x709383)
 slippers(.913,-2.183,0x663a31)
 box(1.348,.216,-1.029,.384,.427,.158,0x885438,-2)
 hoop(1.347,.438,-1.032,.071,.012,iron,12)
 }
 if(!un)broom((sl?-1:1)*1.805,-1.072,sl?-1:1)
 const side=mt||dv?1:-1
 // Narrow wardrobe and a mirror panel near the entrance.
 local(1.641*side,-.528,-side*.379,()=>{
 solid(0,.927,0,.613,1.848,.325,0x895733,-2)
 box(0,.918,.175,.484,1.196,.037,0x452f31)
 board(0,.918,.198,.434,1.152,0x798c92)
 face([-.207,.797,.2],[-.207,1.073,.2],[.207,1.334,.2],[.207,1.091,.2],0xa2b6ae)
 box(-side*.221,.733,.242,.029,.152,.042,brass)
 })
 })
}

