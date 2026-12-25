function doors(x,z,w=1.58,h=2.03,color=0xe2c490,style=0,swing=1){
 local(x,z,0,()=>{
 const [X,_,Z]=xyz([0,0,0])
 both(s=>{
 let u=s*w/2
 box(u,h/2,0,.089,h+.06,.143,0x604c41)
 const [U,__,W]=xyz([u,0,0])
 hinge={x:X,z:Z,u:U,w:W,angle:s*swing*1.46,v:0}
 box(u/2,h*.198,0,w/2,h*.394,.065,color,-2)
 for(let i of [.04,.5,.96])box(u*i,h*.5,0,.046,h,.08,color)
 for(let i of [.031,.376,.675,.98])box(u/2,h*i,0,w/2,.054,.084,color)
 for(let i of [.246,.755])box(u*i,h*.199,.036,w*.177,h*.275,.012,tone(color,.92))
 if(style!==2)box(u/2,h*.69,0,w/2-.055,h*.6,.017,0x738b9b)
 else box(u/2,h*.69,0,w/2-.055,h*.6,.017,color,-2)
 box(s*.072,.87,.076,.041,.17,.073,brass)
 if(style===2&&layer===1){
 for(let j=0;j<6;j++){
 let x=u*(j+.5)/6
 box(x,h*.506,.055,w/12-.009,h*.974,.049,tone(color,.926+.097*sin(j*113.1+s)),-5)
 for(let y of [.278,.621,1.42,2.172])tube([x,y,.118],[x,y,.139],.011,ink,.011,6)
 }
 for(let y of [.35,1.33,2.135])box(u*.503,y,.101,w*.494,.082,.062,0x877968,-2)
 beam([u*.011,s>0?1.199:.202,.134],[u*.968,s>0?2.286:1.175,.134],.066,.058,0xb4a187,-2)
 if(s>0)box(u*.413,1.947,.177,.532,.461,.027,0xabb3a2,-6)
 else for(let y of [.131,1.354,1.949])box(u*.773,y,.144,.339,.129,.054,iron)
 }
 if(style===1&&s<0){
 both(k=>beam([u/2-.15,.68*h-.21*k,.061],[u/2+.15,.68*h+.21*k,.061],.036,.037,ivory))
 oval(u/2,.68*h,.083,.109,.123,.047,ivory)
 both(k=>oval(u/2+k*.043,.68*h,.129,.027,.027,.01,ink))
 }
 hinge=null
 })
 box(0,h+.021,0,w+.14,.083,.147,iron)
 })
}
function windowFrame(x,y,z,w,h,c=ivory,curtain=false,count=2){
 local(x,z,0,()=>{
 board(0,y,0,w,h,white,-14)
 board(0,y,.027,w,h,0x7eadd3,-16)
 panes.push({p:xyz([0,y,0]),a:[si,co,w*.5,h*.5],layer})
 obstacle(0,0,w,.115,y-h/2,y+h/2)
 box(0,y-h/2,0,w+.15,.088,.266,c)
 box(0,y+h/2,0,w+.08,.078,.156,c)
 for(let i=0;i<=count;i++)box(w*(i/count-.5),y,0,i===0||i===count?.071:.039,h,.115,c)
 if(layer!==2||count!==3)box(0,y+h*.14,0,w,.039,.115,c)
 if(curtain){
 box(0,y+h/2+.106,-.147,w+.4,.033,.034,iron)
 both(s=>{for(let i=0;i<7;i++)box(s*(w/2+.158-i*.062),y,-.16-.025*cos(i*2),.069,h+.192,.032,tone(0xefe7f7,.89+.09*cos(i*2)))})
 }
 })
}
function table(x,z,w,d,h=.76,c=0xc39464,legs=iron){
 solid(x,h-.042,z,w,.075,d,c,-2)
 both(s=>both(k=>box(x+(w/2-.074)*s,h/2,z+k*(d/2-.075),.045,h,.045,legs)))
}
function seat(x,z,a,c=0x95603e){
 local(x,z,a,()=>{
 solid(0,.45,0,.43,.04,.413,c)
 both(s=>{box(.19*s,.22,.18,.028,.44,.028,iron);box(.19*s,.424,-.18,.028,.848,.028,iron)})
 box(0,.771,-.18,.436,.2,.042,c,-2)
 })
}
function bed(x,z,color=0xbad4a8,s=1,hospital=false){
 local(x,z,0,()=>{
 solid(0,.441,0,.931,.149,2.05,0xf7edcc);box(0,.35,0,.949,.065,2.064,iron)
 both(k=>{
 if(hospital)box(0,.513,k*1.008,.964,.362,.07,pine)
 else{box(0,.793,k*1.003,.929,.039,.045,iron)
 for(let j=-3;j<=3;j++)box(j*.109,.605,k*1.003,.018,.361,.026,iron)}
 both(i=>box(i*.448,.419,k*1.003,.044,.837,.043,iron))
 })
 box(0,.537,.264,.944,.077,1.471,color)
 box(-s*.459,.428,.284,.042,.239,1.375,tone(color,.89))
 box(0,.582,-.415,.936,.046,.132,tone(color,1.14))
 oval(0,.562,-.78,.384,.111,.211,0xffe7cf)
 })
}
function locker(x,z,w,h,c=0x956041){
 solid(x,h/2,z,w,h,.471,c,-2);box(x,h+.019,z,w+.038,.042,.511,tone(c,1.22))
 both(s=>{box(x+s*w*.24,h/2,z+.246,w*.452,h-.062,.034,tone(c,.88),-2);box(x+s*.065,h*.54,z+.29,.027,.125,.048,brass)})
}
function shelf(x,y,z,w,num=8){
 box(x,y,z,w,.042,.228,pine,-2)
 both(s=>box(x+s*w*.355,y-.087,z-.06,.04,.17,.046,iron))
 for(let j=0;j<num;j++){let h=R(.14,.26);box(x-w*.42+j*.054,y+.023+h/2,z,.046,h,.154,pick([0x982e33,0x526f69,0xb88e4d,0xb9ac89,ink]))}
}
function mug(x,y,z,c=ivory){
 pole(x,y,z,.041,.104,c,.049);pole(x,y+.105,z,.039,.002,0x584135)
 hoop(x+.051,y+.055,z,.032,.008,c,8)
}
function vessel(x,y,z,c=0x769694,h=.28){
 pole(x,y,z,.059,h*.73,c,.063);pole(x,y+h*.73,z,.062,h*.15,c,.028);pole(x,y+h*.88,z,.028,h*.12,ivory)
}
function plant(x,y,z){
 pole(x,y,z,.071,.14,0xaf5842,.108)
 for(let i=0;i<6;i++){let a=i*PI/3;tube([x,y+.11,z],[x+.13*cos(a),y+R(.21,.4),z+.13*sin(a)],.034,0x639147,.005,5)}
}
function cycle(x,z){
 local(x,z,.09,()=>{
 both(s=>{
 hoop(s*.635,.349,0,.322,.024,ink,26);hoop(s*.635,.349,0,.296,.01,ivory)
 for(let j=0;j<14;j++)tube([s*.635,.349,0],[s*.635+.296*sin(j*PI/7),.349+.296*cos(j*PI/7),0],.003,0xd3d6cf,.003,3)
 })
 const y=0xe4ad27
 ribbon([[-.635,.35,0],[-.26,.94,0],[0,.322,0],[-.635,.35,0]],.021,y)
 ribbon([[0,.322,0],[.457,.697,0],[-.209,.733,0]],.026,y)
 ribbon([[.635,.35,0],[.494,.573,0],[.36,1.12,0],[.27,1.21,0]],.022,y)
 tube([.27,1.21,-.223],[.27,1.21,.223],.023,iron)
 oval(-.27,.96,0,.162,.047,.09,0x674334)
 hoop(0,.322,.053,.102,.013,iron,12)
 both(s=>{tube([0,.322,.061],[.104*s,.322+.097*s,.084*s],.013,iron);box(.104*s,.322+.097*s,.128*s,.092,.041,.126,ink)})
 obstacle(0,0,1.85,.26)
 })
}
function recliner(x,z){
 local(x,z,-.93,()=>{
 both(s=>{
 let u=s*.326
 beam([u,.03,.507],[u,.96,-.56],.045,.042,pine)
 beam([u,.58,.454],[u,.03,-.595],.044,.044,pine)
 })
 for(let i=0;i<9;i++){let u=i*.07-.315,c=i%2?0x7095c0:ivory
 face([u,.41,.352],[u+.07,.41,.352],[u+.07,.254,-.077],[u,.254,-.077],c)
 face([u,.254,-.077],[u+.07,.254,-.077],[u+.07,.946,-.56],[u,.946,-.56],c)
 }
 obstacle(0,0,.68,1.03)
 })
}
function cottageFurniture(kind,d,profile,n){
 if(kind)return storyCabin(kind,d,profile)
 const back=-d+.146
 both(s=>{
 bed(s*1.549,-2.94,[0xe2c889,0x81b3aa,0xb1c08b,0x9aafcc,0xdd9b78][(n+(s>0?2:0))%5],s)
 locker(s*1.53,-1.505,.685,.67)
 })
 table(0,back+.52,1.465,.635,.772,0xbd8a58)
 seat(-.902,back+.58,H)
 flat(0,.019,-2.359,1.941,2.539,ivory)
 flat(0,.021,-2.359,1.868,2.482,[0xe4af49,0xb26854,0x669192,0x98a357][n%4])
 for(let s of [-1,1]){flat(s*.819,.028,-2.36,.039,2.44,0x844330);flat(0,.029,-2.36+s*1.146,1.677,.034,0x844330)}
 detail(()=>{
 plant(.33,1.04,back+.026);mug(-.41,.773,back+.59)
 vessel(-.215,.774,back+.396,0x679eaf,.32);mug(.384,.774,back+.526,0x89b2bc)
 // Open notebook with ruled pages and a pencil across the fold.
 local(.04,back+.595,-.13,()=>{
 box(0,.781,0,.312,.016,.212,0x355768)
 both(s=>{
 box(s*.075,.794,0,.145,.012,.199,ivory)
 for(let i=0;i<5;i++)flat(s*.075,.801,i*.024-.065,.116,.002,0x94aca9)
 })
 tube([-.089,.806,.068],[.052,.806,-.016],.005,0xe38532,.005,5)
 })
 })
 dress(91200+n,()=>{
 if(n%3===0)lampDesk(.557,.773,back+.349,0x518482)
 else if(n%3===1)paperStack(.558,.763,back+.389,3,.186,.231)
 else clockFace(.545,.88,back+.339,.105)
 if(n%2===0)slippers(.873,-2.87,0x498697)
 else paperStack(1.52,.733,-1.51,2)
 },2)
}

function cabin(n,kind=0){
 const mt=kind===1,dv=kind===2,sl=kind===3,un=kind===4
 const shape=mt||n===32?1:dv||n===1?2:kind||n===6||n===2||n===34?0:n%4===2?2:n%4===3?1:0
 const w=shape?6.38:5.64,d=5.15,h=.621,door=mt?-.724:dv?.714:0
 const c=mt?0x82d8a2:dv?0xde975f:sl?0xeedcbc:un?0xe2ac72:pick([0xb7cab4,0xe5bb89,0xeed4af,0xcac6a7])
 const name=[n===3?'Домик Шурика и Электроника':'Домик № '+n,'Домик Ольги Дмитриевны','Домик Алисы и Ульяны','Домик Слави и Жени','Домик Лены и Мику'][kind]
 const ref=['','house_of_mt','house_of_dv','house_of_sl','house_of_un'][kind]
 if(n>=32){
 reserveWalk(rect(0,-d/2+.55,w+1.2,d+3.9),false)
 }else if(n>=9&&n<=11){
 // Keep the seeded clearings stable across the rest of camp. Reserve the
 // real plots separately so no tree can grow in a bedroom or on a stair.
 const dx=(463+(n-7)*27)*S-ox,dz=(141+(n-7)*4.96)*S-oz
 clear(co*dx-si*dz,si*dx+co*dz-d/2+.5,w+.79,d+3.4)
 reserveWalk(rect(0,-d/2+.5,w+.79,d+3.4),false)
 }else if(n===2)clear(0,-d/2+.5,7.17,d+3.4)
 else if(n!==1)clear(0,-d/2+(n>=4&&n<=6||n>=18&&n<=21?-.5:.5),n===6?7.17:w+.79,d+3.4)
 zone(0,-d/2,w,d,name)
 rooms.at(-1).cabinNumber=n
 rooms.at(-1).cabinFront={shape,door,h}
 if(kind){
 spot(name,door*.17,mt?5.374:dv?6.501:5.188,door*.393,0,mt?.129:dv?.091:.081,'Домики','ext_'+ref+'_day')
 spot(name+' · внутри',door*.376,-.112,0,-d,mt?-.143:-.125,'Комнаты','int_'+ref+'_day')
 places.at(-2).cabinNumber=places.at(-1).cabinNumber=n
 }
 both(s=>{for(let i=0;i<3;i++)box(s*(w/2-.242),h/2,-d*.5*i+.132*i-.128,.29,h,.3,0x644839,-5)})
 box(0,h*.41,-d/2,w-.62,h*.82,d-.57,0x514233,-2);deck(0,h,-d/2+.12,w,d+.261,0xb18a57,-2,.17)
 stair(door,.23,1.385,h,3,.276,0xb97f4d)
 both(s=>beam([door+s*.668,h+.076,.175],[door+s*.668,.068,1.15],.087,.112,ivory))
 local(0,0,0,()=>{
 const outline=[]
 if(shape===1)outline.push([w/2,0],[0,5.36])
 else if(shape===2)outline.push([w/2,0],[1.546,3.29],[0,4.021])
 else for(let j=0;j<=10;j++)outline.push([cos(j*PI/20)*w/2,3.374*sin(j*PI/20)])
 function width(y){
 for(let i=1;i<outline.length;i++)if(outline[i][1]>=y){
 let [x0,y0]=outline[i-1],[x1,y1]=outline[i]
 return mix(x0,x1,(y-y0)/(y1-y0))
 }
 return 0
 }
 const roof=pick([0x8294a7,0x99a6b5,0xb5b8ba])
 const lining=kind?[0,50,52,51,51][kind]:-2
 both(s=>{
 for(let i=1;i<outline.length;i++){
 let [a,b]=outline[i-1],[u,v]=outline[i];a*=s;u*=s
 face([a,b,.311],[a,b,-d-.21],[u,v,-d-.21],[u,v,.311],roof,-11)
 const l=(i-1)/(outline.length-1),t=i/(outline.length-1)
 const dy=shape?b/outline.at(-1)[1]:l,dt=shape?v/outline.at(-1)[1]:t
 face([a*.965,b,.16],[u*.965,v,.16],[u*.965,v,-d-.096],[a*.965,b,-d-.096],mt?0x87a4a4:un?0xc39872:dv?0xd1ac73:0xe7bb80,lining,[1,dy,1,dt,0,dt,0,dy])
 for(let z of [.31,.09,-d-.216])beam([a,b,z],[u,v,z],.121,.115,z===.09?0xccb185:0x465264)
 if(kind)detail(()=>{
 const off=.023/hypot(v-b,u-a),dx=s*(v-b)*off,dy=abs(u-a)*off
 for(let z=.217;z>-d-.21;z-=.215)beam([a+dx,b+dy,z],[u+dx,v+dy,z],.029,.041,tone(roof,1.075))
 })
 }
 })
 // Headroom along the sloping walls.
 both(s=>obstacle(s*(w/2-.30),-d/2,shape?.96:.47,d,0,3))
 for(let front of [true,false]){
 let z=front?0:-d,win=front?(mt?.789:dv?-.798:null):(mt?.364:dv?-.387:0)
 let spans=front?[[door-.744,door+.744,0,2.04]]:[]
 if(win!==null)spans.push([win-.536,win+.536,.996,2.018])
 const levels=[0,.996,2.018,2.04,...outline.map(e=>e[1]).filter(v=>v>2.04)]
 for(let i=1;i<levels.length;i++){
 let b=levels[i-1],t=levels[i],l=-width(b),lt=-width(t)
 let section=(r,rt)=>{
 let p=[[l,b,z],[r,b,z],[rt,t,z],[lt,t,z]]
 face(...p,c,-2)
 let surf=p.reverse().map(([x,y,z])=>[x,y,z+(front?-.053:.053)])
 face(...surf,mt?0x8ca9ad:un?0xb39273:dv?0xd6ad71:0xe5b582,lining,surf.flatMap(([x,y])=>[x/w+.5,y/outline.at(-1)[1]]))
 if(t>0&&b<2.1&&r-l>.02)obstacle((l+r)/2,z,r-l,.123,b,t)
 }
 for(let [u,v,low,high] of spans.sort((a,b)=>a[0]-b[0]))if(b>=low&&t<=high){section(u,u);l=v;lt=v}
 section(width(b),width(t))
 }
 if(win!==null)local(win,z,front?0:PI,()=>windowFrame(0,1.505,0,1.074,1.022,0xf2d7a6,!front))
 }
 doors(door,0,1.473,2.03,mt?0xf6e6ad:dv?0xc3784c:0xdbc39a,dv?1:0)
 if(n===2){
 for(const [r,z,col] of [[1,.035,0xf3ce75],[.9,.047,0x75ac47]]){
 face([-1.32,1.36+.55*r,z],[-1.32-.31*r,1.36,z],[-1.32,1.36-.55*r,z],[-1.32+.31*r,1.36,z],col,-2)
 }
 }
 const top=outline.at(-1)[1]
 tube([0,top,-d/2],[0,2.29,-d/2],.015,ink)
 pole(0,2.18,-d/2,.199,.113,0xb57b47,.066,10);oval(0,2.169,-d/2,.073,.076,.073,ivory,7,4,-9)
 glow(0,2.063,-d/2,4.75)
 box(0,2.622,.053,.523,.322,.048,iron);box(0,2.622,.087,.486,.279,.035,0xffe2a0)
 detail(()=>digits(n,0,2.628,.112,.176))
 ribbon([[door,2.226,.165],[door,2.91,.105],[width(2.91)-.061,2.91,.07],[w/2-.085,.112,.042]],.015,ink)
 oval(door,2.298,.178,.065,.118,.061,ivory,6,4,-9)
 glow(door,2.318,.271,kind?4.841:3.1)
 detail(()=>cottageFurniture(kind,d,width,n),kind?1:3)
 },h)
 if(mt){
 cycle(-2.62,.978);recliner(1.63,1.227)
 box(2.588,1.329,.126,.744,.908,.12,red);board(2.588,1.472,.192,.62,.08,ivory)
 lilac(-3.827,.346,1.16);lilac(3.045,.5,1.289)
 for(let j=0;j<11;j++)flat(door,.049,1.222+j*.236,1.54,.226,0xd2bf99,-6)
 for(let j=0;j<8;j++)both(s=>{grass(R(2.77,4.44)*s,R(.328,2.1),R(.41,1.041))})
 }else if(sl||un){
 if(sl){lilac(-3.53,.15,.872);table(-1.839,1.404,1.763,.374,.378,pine);pole(1.475,0,1.236,.143,.32,0xe7b546,.178)}
 else both(s=>shrub(s*2.971,.163,2.109,3.31,2))
 }else if(dv){
 hoop(1.684,1.056,.463,.155,.013,pine,16)
 tube([1.785,.053,.75],[1.684,.918,.466],.027,iron)
 }
}
function digits(num,x,y,z,h){
 let str=String(num)
 ;[...str].forEach((ch,j)=>{
 let k=h/2,u=x+(j-str.length/2+.5)*h*.82
 const lines=[[0,1,1],[.56,.5,0],[.56,-.5,0],[0,-1,1],[-.56,-.5,0],[-.56,.5,0],[0,0,1]]
 for(let q of ['012345','12','01643','01623','5612','05623','056423','012','0123456','012356'][+ch]){
 let [a,b,f]=lines[+q]
 board(u+a*k,y+b*k,z,f?k*1.1:k*.178,f?k*.184:k,ink)
 }
 })
}
function homes(){
 // Numbered from the bottom up, as on map_selected.jpg. Build the named
 // houses in the original visit order to keep saved links and furniture seeds.
 const plots=[]
 const row=(n,count,x,z,dx,dz,a)=>{
 for(let i=0;i<count;i++)plots[n+i]=[x+i*dx,z+i*dz,a]
 }
 row(1,6,447,177,26.5,4.65,-.176)
 row(7,2,463,141,27,4.96,-.18)
 row(9,3,527.3,152.7,23.77,4.285,-.18)
 plots[12]=[599.4,163.4,-.18]
 row(13,4,475,107,21.85,3.2,-.185)
 plots[17]=leaderCabin
 row(18,4,378,319,24.89,4.14,PI-.167)
 row(25,3,352,366,7.01,20.6,1.245)
 row(28,4,348,427,-17.35,11.36,.579)
 for(const id of [1,2,17,4,5,6,7,8,9,10,11,3,13,14,15,16,12,18,19,20,21])at(...plots[id],()=>{
 // The square looks onto the rear windows of the rounded cabins. Their
 // entrances open onto the next residential lane.
 if(id===1){
 // The cabin at the turn faces along the street in ext_houses_day.
 // Retain its little side lawn in the seeded forest, then reserve the door
 // and the new footprint like the other relocated buildings.
 clear(0,-2.075,6.43,8.55)
 local(-9.177,4.66,H-.037,()=>cabin(id))
 }
 // Along the avenue, the four southern porches share a little lane on the forest side.
 else if(id>=4&&id<=6||id>=18&&id<=21)local(0,-5.15,PI,()=>cabin(id))
 else cabin(id,({17:1,13:4,12:3})[id]||0)
 })
 at(391,354,PI-.35,()=>cabin(22))
 at(426,366,.56,()=>cabin(23,2))
 at(397,381,.56,()=>cabin(24))
 for(let n=25;n<=31;n++)at(...plots[n],()=>cabin(n))
 onPlaza(()=>{
 // Additional walk-in cottages at the bend. Keep their dressing independent
 // of the seed used for the rest of the camp.
 dress(324130,()=>{
 local(-41.82,-14.82,-.025,()=>cabin(32))
 local(-51.72,-6.03,PI-.04,()=>cabin(33))
 local(-55.45,2.53,H+.29,()=>cabin(34))
 },0)
 spot('Аллея домиков',-29.26,-9.97,-53.4,-12.14,.179,'Домики','ext_houses_day')
 })
 for(let i=0;i<5;i++)at(449+29*i,194+i*5.11,PI-.172,()=>{if(i%2===0)bench(1.47,0);lamp(0,0)})
 for(let i=0;i<4;i++)at(462+32*i,151+i*5.76,-.176,()=>lamp(0,0))
}

function lilac(x,z,k){
 let prev=seed
 seed=floor(abs(x)*1e7)
 local(x,z,0,()=>{
 obstacle(0,0,1.1,.766)
 for(let i=0;i<16;i++){
 let a=i*2.38,r=R(.23,1.61),u=k*r*sin(a),v=k*r*.64*cos(a),h=k*R(1.676,3.367)-r*.259
 let q=[u*.632,h*.593,v*.61]
 tube([u*.201,0,v*.221],q,R(.027,.053),0x544044,.027,5,-5,false)
 tube(q,[u,h,v],.03,0x614237,.011,5,-5,false)
 crown(u*.823,h*.66,v*.761,R(1.331,2.081),R(1.512,2.482),pick([1,2,4,5]),.797)
 crown(u*.966,h*.885,v,R(.751,1.675),R(1.061,1.631),pick([1,3,8,9]),1.05)
 for(let j=0;j<4;j++){
 let tx=u+R(-.432,.461),tz=v+R(-.447,.447),ty=h+R(-.323,.249)
 crown(tx,ty,tz,R(.375,1.124),R(.461,.915),pick([8,8,9]),R(1.49,2.085))
 }
 }
 for(let i=0;i<35;i++)grass(R(-1.261,1.327),R(.421,1.462),R(.542,.988),i%13===0)
 })
 seed=prev
}


// The key ring and open bedside cabinet appear after the first visit.
function bedside(){
 local(-1.53,-1.505,0,()=>{
 obstacle(0,0,.685,.471,0,.67)
 box(0,.689,0,.706,.042,.493,0x9d694d,-2)
 for(let s of [-1,1])box(s*.331,.334,0,.023,.668,.47,0x6d4835,-2)
 box(0,.335,-.226,.656,.671,.028,0x4a3531)
 for(let j=0;j<2;j++)box(0,.047+.269*j,0,.651,.027,.461,0x96644b,-2)
 for(let j=0;j<4;j++)box(-.119,.365+j*.067,0,.295,.066,.341,[0x4c6d63,0x405579,0x6c3638,0xb0ae8c][j])
 const front=()=>{
 box(.313,.346,0,.647,.634,.051,0x896046,-2)
 tube([.554,.537,.021],[.554,.537,.071],.024,iron,.027,9)
 }
 storyGroup(-2,()=>{
 local(-.315,.25,-1.161,front)
 hoop(.18,.718,.128,.052,.006,iron,16,1)
 for(let i=0;i<2;i++){
 let x=.192+i*.035
 tube([x,.724,.091],[x-.037,.726,-.018],.007,brass)
 box(x-.023,.725,-.021,.032,.014,.033,brass)
 }
 })
 storyGroup(2,()=>local(-.315,.25,0,front))
 })
}
