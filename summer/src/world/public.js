function panel(x,y,z,w,h,id,c=iron){
 box(x,y,z,w+.07,h+.07,.046,c);board(x,y,z+.028,w,h,white,id)
}
function rail(x,z,w,y=.91,c=iron){
 both(s=>box(x,y*(s<0?.34:1),z,w,.056,.056,c))
 let count=Math.ceil(w/.46)
 for(let i=0;i<=count;i++)box(x-w/2+i*w/count,y/2,z,.047,y,.047,c)
 obstacle(x,z,w,.095)
}
function fluorescent(x,z,h,l=1.38){
 both(s=>box(x+s*l*.4,h-.18,z,.017,.36,.017,ink))
 box(x,h-.37,z,l,.077,.191,iron)
 box(x,h-.415,z,l*.94,.035,.14,white,-9);glow(x,h-.49,z,5.36)
}
function hallWall(width,h,door,windows,col,mat,trim,curtain,inner,swing=1){
 let spans=windows.map(([x,w,y=.92,t=2.59])=>[x-w/2,x+w/2,y,t])
 if(door!=null)spans.push([door-.829,door+.829,0,2.213])
 const strip=(l,r,b,t,solidWall)=>{
 if(r<=l+.002||t<=b+.002)return
 let x=(l+r)/2,y=(t+b)/2
 box(x,y,0,r-l,t-b,.154,col,mat)
 if(solidWall)obstacle(x,0,r-l,.17,b,t)
 board(x,y,-.081,r-l,t-b,inner,-6)
 if(b===0){
 box(x,.087,-.103,r-l,.174,.06,0x796351)
 if(trim)board(x,min(1.12,t)/2,-.087,r-l,min(1.12,t),trim,-7)
 }
 }
 let last=-width/2
 for(let [a,b,y,t] of spans.sort((a,b)=>a[0]-b[0])){
 strip(last,a,0,h,true)
 if(y>0){
 strip(a,b,0,y,true);windowFrame((a+b)/2,(y+t)/2,0,b-a,t-y,ivory,curtain,layer===2&&b-a>2.5?3:b-a>2.5?6:2)
 }else doors((a+b)/2,0,b-a,t,mat===-2?0x729192:0xe5ddbf,0,swing)
 strip(a,b,t,h,false)
 last=b
 }
 strip(last,width/2,0,h,true)
}
function roof(w,d,h,rise,c=0x637380){
 if(rise===0){
 box(0,h+.082,-d/2,w+.78,.176,d+.76,c,-11)
 box(0,h-.049,-d/2,w+.46,.126,d+.41,0x44505b)
 return
 }
 both(s=>{
 let x=(w/2+.61)*s,t=h-.61*rise/(w/2)
 face([x,t,.62],[x,t,-d-.58],[0,h+rise,-d-.58],[0,h+rise,.62],c,-11)
 for(let z of [.62,-d-.58])beam([x,t,z],[0,h+rise,z],.198,.147,ivory)
 box(x,t,-d/2,.12,.18,d+1.2,iron)
 for(let i=0;i<=d;i+=1.27)beam([x,t-.043,-i],[0,h+rise-.061,-i],.075,.101,0xba9469)
 })
 box(0,h+rise,-d/2,.116,.143,d+1.37,0xae9f7d)
}
function building({label,sound,w,d,h=3.36,y=.51,door=0,leftEntry=null,front=[],back=[],left=[],right=[],col=0xe0c08b,mat=-6,insideColor=0xe5e0d3,rise=0,roofColor,roofMaker,trim=0,curtain=true,floorMat=-2,floorColor=0xb78a5a,porch=1.1,awning=0,porchWidth=3.4} ,fn){
 clear(0,-d/2+1.79,w+1.65,d+5.49);zone(0,-d/2,w,d,label,sound)
 if(!layer)rooms.at(-1).entrance={door,porch,porchWidth,awning,y,h}
 deck(0,y,-d/2,w+.13,d+.134,floorColor,floorMat,y+.02)
 local(0,0,0,()=>{
 function wall(width,entry,win){hallWall(width,h,entry,win,col,mat,trim,curtain,insideColor)}
 wall(w,door,front)
 local(0,-d,PI,()=>wall(w,null,back))
 both(s=>local(s*w/2,-d/2,s*H,()=>wall(d,s<0?leftEntry:null,s<0?left:right)))
 if(roofMaker)roofMaker(w,d,h,rise)
 else roof(w,d,h,rise,roofColor)
 if(!roofMaker&&rise>0){
 for(let z of [0,-d])face([-w/2,h,z],[w/2,h,z],[0,h+rise,z],null,col,mat)
 }
 flat(0,h-.011,-d/2,w,d,0xddd8c6,-6)
 if(porch){
 deck(door,0,porch/2,porchWidth,porch+.057,0xd4b181,-6,y)
 both(s=>local(door+s*porchWidth/2,porch/2,H,()=>rail(0,0,porch,.945)))
 if(awning){
 for(let s of [-1,1])solid(door+s*(porchWidth/2-.074),awning/2,porch-.082,.127,awning,.123,iron)
 box(door,awning,porch*.571,porchWidth+.471,.123,porch*1.24,0x617271,-11)
 }
 glow(door,2.41,.472,4.44)
 }
 fn()
 },y)
 if(door!=null&&y>.008&&porch)stair(door,porch+.012,1.928,y,max(1,round(y/.155)),.288,0xd2a77c,-6)
}
function windows(n,span,w=1.53,y=.89,t=2.67){return Array.from({length:n},(_,i)=>[(i-(n-1)/2)*span,w,y,t])}
function bookcase(x,z,rot=0,w=1.391,h=2.17){
 local(x,z,rot,()=>{
 solid(0,h/2,0,w,h,.384,pine,-2)
 board(0,h/2,.199,w-.074,h-.092,white,63)
 for(let j=0;j<7;j++)box(0,.038+(h-.076)*j/6,.194,w,.037,.071,0xb28a5a)
 })
}
function notice(x,z,rot=0,id=19){
 local(x,z,rot,()=>{
 both(s=>box(.798*s,1.199,0,.091,2.399,.075,iron))
 panel(0,1.564,0,2.014,1.243,id);obstacle(0,0,2,.19)
 box(0,2.241,0,2.111,.068,.352,iron)
 })
}
function club(second){
 let label=second?'Подсобка кружков':'Клубы'
 let w=second?12.75:19
 building({label,sound:'clubs_inside_day',w,d:8.71,y:.635,h:3.191,front:second?[[-3.65,1.122],[3.59,1.122]]:[[-7.33,1.34],[-3.975,1.145],[4.12,1.33],[7.585,1.34]],back:windows(4,w/4),left:windows(2,3.312),right:windows(2,3.32),porch:1.017,porchWidth:4.059,awning:2.708,col:0xe5dcb8,mat:-4,roofColor:0x537475},()=>{
 if(!second){
 panel(2.052,1.529,.127,1.4,.966,18);panel(-1.311,1.544,.119,.409,.619,19)
 for(let i=0;i<4;i++)box(0,2.746+i*.08,.153,w,.047,.061,iron)
 box(-2.429,1.584,.179,.157,3.226,.196,0xbcbfa3)
 hoop(-3.975,1.755,.127,.234,.028,ink,16)
 both(s=>both(k=>beam([-3.975,1.764+.78*k,.143],[-3.975+s*.552,1.764,.143],.029,.033,iron)))
 pole(-1.261,0,.538,.13,.265,0xe9af2c,.175)
 }
 for(let j of [-1,1])fluorescent(j*3.34,-4.29,3.19,1.79)
 workroom(second)
 if(second){
 for(let i=0;i<6;i++){locker(-5+i*1.87,-8.208,1.67,2.44,0x957357);if(i%2===0)panel(-5+i*1.87,1.493,-7.936,.57,.766,25)}
 for(let j=0;j<8;j++){
 let x=j%2?3.104:-3.104,z=-2.39-floor(j/2)*1.281
 for(let k=0;k<=j%3;k++){box(x,.318+k*.643,z,1.04,.622,.866,0xbb8a59,-2);box(x,.371+k*.643,z,.995,.046,.883,iron)}
 obstacle(x,z,1,.86)
 }
 spot('Склад кружков',.208,-2.976,0,-6.493,-.092,'Комнаты','int_clubs_male2_night')
 return
 }
 spot('Кружок кибернетики',1.646,-2.718,-.691,-6.32,-.136,'Комнаты','int_clubs_male_day')
 table(-.69,-4.982,3.84,1.578,.826,0x988f83)
 for(let i=0;i<8;i++)table(-7.719+i*2.152,-7.984,2.048,.825,.799,0xa46e48)
 for(let j=0;j<4;j++)bookcase(-9.18,-1.512-j*1.685,H)
 locker(6.723,-3.28,1.36,2.16);panel(6.738,1.292,-3.01,1.026,1.313,25)
 both(s=>seat(-.673+s*.88,-3.652,PI))
 for(let x of [-5,2,6]){
 box(x,1.082,-7.91,.625,.517,.482,0xc7b39d)
 panel(x,1.102,-7.656,.493,.398,26);box(x,.851,-7.415,.687,.059,.215,0xe2d4af)
 }
 detail(()=>{
 for(let i=0;i<60;i++){
 let x=R(-2.33,.827),z=R(-5.649,-4.298)
 if(i%4===0)pole(x,.827,z,.04,.134,pick([red,ivory,iron]))
 else box(x,.847,z,R(.046,.233),.04,R(.03,.112),pick([0x567662,ink,red,brass,ivory]))
 }
 box(-.951,1.023,-4.876,.651,.323,.187,0xbc463b)
 both(s=>tube([-.951+s*.217,1.022,-4.781],[-.951+s*.217,1.022,-4.749],.094,iron))
 for(let j=0;j<3;j++)local(-3.16+j*3.421,-4.127,j*.82,()=>{
 let h=2.586
 tube([0,3.19,0],[0,h,0],.008,ink)
 box(0,h,0,.102,.085,1.301,0xa76c3e);box(0,h,.14,2.072,.04,.288,ivory)
 box(0,h,-.585,.695,.038,.226,red);box(0,h+.089,-.56,.039,.221,.193,red)
 for(let i=-9;i<=9;i++)box(i*.11,h+.017,.14,.015,.012,.298,pine)
 })
 })
 })
 if(!second){
 spot('Общие кружки',.157,6.334,0,0,.089,'Лагерь','ext_clubs_day')
 lamp(4.447,2.016);bench(6.591,1.041);shrub(-6,1.212,2.653,2.261,1)
 }
}
function diningPorch(){
 deck(1.073,0,2.202,8.307,4.459,0xceb585,-6,.775)
 // Only the side of the landing opens to the stairs.
 const rail=(x,z,w,angle)=>local(x,z,angle,()=>{
 let n=Math.ceil(w/1.26)
 for(let i=0;i<=n;i++)pole(-w/2+w*i/n,.021,0,.032,.911,0x275145)
 for(let i=0;i<3;i++){
 let h=.324+i*.289,l=w/2
 ribbon([[-l,h-.144,0],[-l,h-.044,0],[.059-l,h,0],[l-.059,h,0],[l,h-.044,0],[l,h-.137,0]],i===2?.037:.021,0x245344)
 }
 obstacle(0,0,w,.08,0,1.02)
 })
 rail(1.075,4.396,8.207,0)
 rail(5.187,2.206,4.379,H)
 rail(-3.041,.388,.701,H)
 rail(-3.041,3.685,1.399,H)
 for(let x of [-1.851,5.037])solid(x,1.578,4.241,.234,3.167,.243,0x979385)
 box(1.027,3.241,2.249,8.879,.15,4.877,0x566978,-11)
 box(1.029,3.139,2.29,8.706,.064,4.667,0xb29b7a,-2)
 for(let z of [.434,4.202])box(1.029,3.022,z,8.46,.186,.191,0x94896f)
 for(let x of [-2.983,5.13])box(x,3.035,2.264,.146,.164,4.687,0xa1977b)
 glow(.321,2.592,1.444,4.424)
 dress(4683,()=>{
 bench(-1.737,3.611,-H,1.296)
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(-3.416-i*.38,.539+j*.218,.161,.041,.253,.057,iron)
 for(let i of [-4.203,-3.81]){
 ribbon([[i,.431,.186],[i,.18,.186],[i,-.213,.287],[i,-.73,.287]],.041,0x8f7857)
 pole(i,-.367,.287,.098,.189,0xa18559)
 tube([i,-.207,.291],[i,-.207,.437],.028,iron)
 hoop(i,-.207,.438,.091,.014,0x714531,12)
 }
 ribbon([[-3.462,2.692,.111],[-3.462,2.932,.627],[-3.462,2.756,.823]],.028,0x504031)
 pole(-3.462,2.552,.819,.067,.216,0xffdbc4,.082,8,-9)
 pole(-3.462,2.721,.819,.148,.077,0x53525b,.052,10)
 for(let i=0;i<5;i++){
 let x=-11.962+i*2.24
 box(x,3.553,.143,.113,.362,.067,0x595046)
 }
 for(let z of [3.125,4.154])box(-3.361,-.528,z,.083,.452,.095,0x574642)
 box(-3.387,-.326,3.641,.266,.055,1.453,0x82513d,-2)
 pole(-3.67,-.705,2.998,.139,.241,0xd49a30,.171,12)
 pole(-3.67,-.467,2.998,.154,.01,0x5c4942,.154,12)
 hoop(-3.67,-.469,2.998,.161,.009,iron,14,2)
 })
}
function dining(){
 building({label:'Столовая',sound:'dining_hall_empty',w:25.6,d:19.24,y:.775,h:3.816,front:[-10.8,-8.02,-5.25,5.21,8.01,10.81].map(x=>[x,1.56,1.062,2.98]),back:windows(6,4.143,2.25,.941,3.201),left:windows(5,3.62,2.258,.94,3.2),right:windows(5,3.62,2.258,.94,3.2),col:0xe6ca91,mat:-4,trim:0x9ba9af,floorMat:-7,floorColor:0x76a9ad,porch:0},()=>{
 diningDetails()
 spot('Обеденный зал',-9.246,-4.383,-5.814,-12.182,-.049,'Комнаты','int_dining_hall_day')
 panel(0,2.754,.134,2.148,.417,61)
 panel(-3.716,1.453,.11,1.375,1.642,19)
 bench(2.428,.7)
 diningPorch()
 for(let i=0;i<3;i++)box(0,3.45+i*.104,.113,25.62,.045,.059,iron)
 ribbon([[-2.867,.057,.203],[-2.867,4.161,.203],[-2.867,4.341,.106],[-2.867,4.384,-.083],[-2.867,4.384,-2.38]],.129,ivory,10)
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
 let x=(i-2.5)*3.69,z=-2.241-j*3.033
 table(x,z,1.837,.856,.761,0xe8debe)
 if(i===0&&j===1&&typeof winterLunch==='function')winterLunch(x+.52,z,.761)
 for(let s of [-1,1])for(let t of [-1,1])seat(x+t*.52,z+s*.682,s===1?PI:0,0x855c48)
 detail(()=>{mug(x+.17,.767,z);pole(x,.76,z,.046,.159,ivory);box(x-.159,.842,z,.146,.166,.07,white)})
 }
 for(let x of [-7.37,0,7.37])for(let z of [-3.76,-9.806,-15.921]){
 if(x!==0){solid(x,1.909,z,.504,3.818,.519,0xf4e3cb);box(x,.597,z,.529,1.197,.54,0x969b9a,-7);box(x,2.582,z+.351,.287,.45,.192,ink)}
 fluorescent(x+1.677,z,3.816)
 }
 for(let j=0;j<5;j++)panel(-8.284+j*4.143,2.189,-19.119,1.21,1.622,32+j%3)
 solid(0,.537,-17.233,15.337,1.075,1.044,0x9bbfc3,-7)
 for(let i=0;i<12;i++){
 let x=-6.753+1.233*i
 pole(x,1.083,-17.256,.178,.105,ivory);pole(x,1.177,-17.256,.193,.026,white)
 }
 })
 spot('Столовая',-8.494,11.326,-2.711,-.856,.067,'Лагерь','ext_dining_hall_away_day')
 spot('Крыльцо столовой',-8.437,3.141,-1.062,2.46,.076,'Лагерь','ext_dining_hall_near_day')
 approach('Столовая',[[-5.282,1.866],[-2.274,1.866],[0,1.866],[0,-.872]])
 local(-3.073,1.866,-H,()=>stair(0,.013,2.041,.775,5,.278,0xdbb987,-6))
 flat(-4.894,.058,2.384,3.81,3.218,0xe0cdaf,-3)
 flat(.412,.052,5.951,9.327,3.553,0xc9b69d,-3)
 lamp(-10.643,3.679)
 car(2.822,5.875,-1.869,0x546669)
}
function car(x,z,a,c=0x749694){
 local(x,z,a,()=>{
 solid(0,.612,0,1.755,.633,4.245,c);box(0,1.098,-.244,1.548,.679,2.283,0x33485a)
 box(0,1.467,-.244,1.618,.091,2.359,c)
 for(let s of [-1,1]){
 for(let k of [-1,1]){
 tube([s*.741,.341,k*1.393],[s*.92,.341,k*1.393],.356,ink,.356,14)
 tube([s*.921,.341,k*1.393],[s*.936,.341,k*1.393],.204,0x93a7ab,.204,12)
 box(.749*s,1.154,-.244+1.109*k,.082,.517,.078,c)
 }
 box(.758*s,1.189,-.29,.066,.537,.086,c)
 tube([s*.664,.713,2.121],[s*.664,.713,2.169],.133,ivory,.133,12,-9)
 box(s*.799,.668,-2.134,.137,.207,.046,red)
 }
 box(0,.391,2.157,1.852,.095,.139,0xbababa);box(0,.713,2.132,.896,.216,.065,iron)
 for(let i=-7;i<=7;i++)box(.057*i,.711,2.171,.023,.213,.023,0xbac2b9)
 })
}

function library(){
 building({label:'Библиотека',sound:'library_day',w:18.36,d:10.83,y:.178,h:3.638,door:5.634,front:[[-7.333,1.429,.641,3],[-3.942,1.429,.641,3],[-.654,1.429,.641,3],[2.475,1.429,.641,3]],left:windows(3,3.23,1.75,.86,3.05),right:windows(3,3.28,1.72,.86,3.05),back:windows(4,4.19,2.03,.86,3.08),col:0xf1c37b,trim:0x416570,insideColor:0x768694,porch:.512,porchWidth:2.89},()=>{
 readingRoomDetails()
 spot('Читальный зал',.052,-.524,.091,-7.831,-.092,'Комнаты','int_library_day')
 panel(5.63,2.807,.134,2.392,.579,60)
 for(let i=0;i<5;i++){
 let x=(i-2)*2.139,offset=i===0||i===4?3.068:1.549
 for(let j=0;j<(offset>2?2:3);j++)both(s=>bookcase(x+s*.197,-5.351-offset-j*1.459,s*H,1.444,2.292))
 panel(x,1.328,-4.551-offset,.741,i===2?1.67:1.112,[21,22,20,21,24][i])
 dress(119+i,()=>{plant(x,2.294,-5.297-offset);plant(x+.16,2.294,-5.598-offset);paperStack(x-.128,2.296,-5.896-offset,3);paperStack(x+.134,2.296,-5.863-offset,2)})
 fluorescent(x,-6.74,3.638)
 }
 for(let s of [-1,1])for(let i=0;i<3;i++){
 let x=s*6.872,z=-3.342-i*2.543
 table(x,z,1.862,.994)
 both(t=>seat(x+t*1.15,z,-t*H))
 detail(()=>{for(let k=0;k<6;k++)box(x+R(-.2,.23),.786+k*.042,z,.337,.039,.243,pick([red,ink,brass,0x849e80]))})
 }
 table(-5.947,-1.087,3.029,.974)
 seat(-5.935,-1.891,0)
 oval(-6.945,1.196,-1.08,.246,.246,.246,0x4e9cab,14,8)
 hoop(-6.945,1.196,-1.08,.273,.014,brass)
 pole(-6.945,.761,-1.08,.058,.296,brass)
 pole(-5.012,.761,-1.012,.06,2.677,brass)
 board(-5.618,2.321,-1.012,1.202,1.798,red);board(-5.605,2.549,-.997,.843,.579,white,22)
 locker(2.132,-1.628,1.392,.984)
 dress(972,()=>{plant(1.712,1.029,-1.618);paperStack(2.306,1.031,-1.595,6);lampDesk(-6.264,.774,-1.146);for(let j=0;j<6;j++)paperStack(-5.982+j*.293,.767,-1.237,3+j%4);for(let s of [-1,1])for(let i=0;i<3;i++)cloth(5.901*s,3.546,-1.33-i*.054,.971,.463+i*.074,0x9b3f32)})
 for(let i=0;i<6;i++)panel(-7.413+i*2.94,3.238,-10.701,.588,.702,36+i%2)
 })
 spot('Библиотека',-15.705,8.137,-7.124,-1.019,.053,'Лагерь','ext_library_day')
 bench(-4.329,.956);bench(1.418,.971);lamp(8.369,2.137)
 tree(-9.481,1.814,0,1.11);shrub(-8.939,.434,1.251,3.184,1)
 // Narrow upright timber boards and a paved reader's terrace facing the alley.
 for(let i=-37;i<=37;i++){
 let x=i*.246,door=x>4.753&&x<6.514
 let win=[-7.333,-3.942,-.654,2.475].some(z=>abs(z-x)<.782)
 let h=win?3.219:door?2.453:.24
 box(x,(h+3.711)*.5,.085,.014,3.711-h,.014,0xa47a43)
 if(!door)box(x,.482,.086,.014,.622,.017,0x956144)
 }
 for(let [a,b] of [[-9.195,4.785],[6.482,9.192]]){
 box((a+b)/2,.421,.091,b-a,.49,.025,0x976240,-2)
 box((a+b)/2,.691,.108,b-a,.073,.05,0xb68955)
 }
 box(5.63,3.429,.647,3.423,.139,1.532,0x42576b,-11)
 both(s=>beam([5.63+s*1.478,2.608,.116],[5.63+s*1.478,3.422,1.098],.041,.071,iron))
 flat(.05,.053,2.078,18.332,3.946,0xb69f88,-3)
 flat(5.607,.054,4.984,3.197,2.347,0xccaf92,-3)
 box(-2.636,.069,4.026,12.944,.119,.141,0xc7b29d,-6)
 flat(-10.41,.053,-4.512,2.373,10.072,0xba9f80,-3)
 dress(1301,()=>{
 bench(-11.664,-3.325,H,2.542)
 lamp(-12.242,-4.896,4.353)
 for(let i=0;i<8;i++){
 let x=-9.19+.057*i,y=3.737,z=.143+.037*sin(i)
 for(let j=0;j<18;j++){
 let a=x+R(-.073,.071),b=y-R(.095,.194)
 tube([x,y,z],[a,b,z],.012,0x305744,.009,4)
 let s=(i+j)%2?1:-1
 face([x,y,z],[a+.158*s,y+.053,z+.096],[a+.184*s,b-.094,z+.102],[a,b,z],pick([0x427639,0x355e38,0x637a31,0x729447]))
 x=a;y=b
 }
 }
 })

}
function clinicRoof(w,d,h,rise){
 local(-w/2,-d/2,-H,()=>{
 roof(d,w,h,rise,0xabc3c4)
 for(let z of [0,-w])face([-d/2,h,z],[d/2,h,z],[0,h+rise,z],null,0xe7b270,-2)
 for(let s of [-1,1]){
 let k=d/2+.609
 for(let j=0;j<=12;j++){
 let z=.411-j*1.055
 beam([s*k,h-.609*rise/(d/2)+.025,z],[0,h+rise+.026,z],.036,.054,0x718489)
 }
 for(let x of [.051,-11.837])beam([s*(d/2+.198),h-.041,x],[0,h+rise-.067,x],.108,.119,0x99643e,-2)
 }
 for(let z of [.616,-w-.61])box(0,h+rise+.04,z,.028,.323,.048,iron)
 })
}
function clinicExterior(){
 // Side gable, drainpipes and a narrow porch in front of the examination room.
 local(-5.92,-4.441,-H,()=>{
 for(let x of [-3.105,-1.035,1.035,3.105]){
 let top=abs(x)<2?3.736:3.165
 both(s=>box(x+.591*s,(top+1.346)/2,.103,.074,top-1.346,.051,0x946241,-2))
 box(x,1.431,.134,1.373,.065,.125,0xd6b782)
 }
 for(let i=0;i<7;i++)for(let s of [-1,1]){
 let y=3.899+i*.258,l=(5.926-y)*2.11
 box(s*l*.5,y,.014,l,.018,.024,0xb78252)
 }
 })
 for(let x of [-5.917,5.848])ribbon([[x,3.599,.482],[x,3.031,.163],[x,.381,.159],[x,.212,.326]],.058,0x908f83)
 for(let i=1;i<13;i++)for(const [a,b] of [[-5.89,-5.318],[-4.11,-3.27],[-1.92,-.961],[.238,1.458],[3.22,4.292],[5.366,5.89]])box((a+b)*.5,.66+i*.239,.087,b-a,.018,.009,0xa36f3f)
 for(let x of [-5.982,5.98])box(x,2.182,.003,.135,3.181,.21,0xa67945,-2)
 for(let s of [-1,1]){
 const x=2.339+s*1.632
 box(x,1.847,1.47,.138,2.394,.146,0x825c40,-2)
 box(x,1.417,1.474,.181,.203,.166,0x805e45)
 box(x,2.127,1.47,.12,1.284,.131,0x755336)
 for(let i=0;i<8;i++)pole(x+.073*s,.665,.149+.174*i,.031,.898,0x905d3a)
 box(x+.066*s,1.596,.774,.122,.055,1.513,0xae7952)
 box(x-.339*s,1.571,1.566,.749,.096,.097,0x805833,-2)
 for(let i=1;i<=3;i++)pole(x-s*.172*i,.664,1.564,.036,.904,0x805833)
 }
 // A small Red Cross flag, both faces with a crease in the fabric.
 local(-6.012,-4.449,.447,()=>{
 pole(0,5.747,0,.024,1.28,iron)
 for(let i=0;i<9;i++)for(let j=0;j<7;j++){
 let p=(i,j)=>[i*.084,6.967-j*.083-.014*i+.011*sin(i*.81),.08*sin(.78*i+.171*j)]
 face(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),((abs(i-4)<=2&&j===3)||(abs(j-3)<=2&&i===4))?red:ivory,-10)
 }
 })
}
function infirmary(){
 building({label:'Медпункт',sound:'medstation_inside_day',w:11.81,d:8.881,y:.652,h:3.172,door:2.339,front:[[-4.715,1.187],[-2.595,1.317],[-.361,1.17],[4.831,1.023,1.387,2.53]],left:[[-3.105,1.147,.807,2.48],[-1.035,1.176,.807,3.097],[1.035,1.176,.807,3.097],[3.105,1.147,.807,2.48]],right:windows(2,3.65),back:windows(3,3.778,1.752),rise:2.114,roofMaker:clinicRoof,mat:-2,col:0xeab86f,trim:0x78ab9e,floorColor:0x729e94,floorMat:-7,porch:1.554,awning:2.42},()=>{
 clinicDetails()
 spot('Кабинет врача',.863,-2.264,-.608,-7.695,-.067,'Комнаты','int_aidpost_day')
 panel(2.339,2.504,.116,1.621,.348,59)
 box(-1.571,2.037,.095,.741,.226,.077,red);box(-1.571,2.037,.096,.236,.73,.078,red)
 bed(-3.53,-6.576,0xd9d7c1,-1,true);bed(4.394,-6.473,0xe7dabf,1,true)
 table(.166,-6.036,2.634,1.054,.814,0xcdb48c);seat(.255,-5.078,PI)
 locker(1.003,-6.032,.688,.753);panel(1.003,.386,-5.462,.654,.647,31)
 panel(1.977,2.164,-8.761,.921,1.269,28);panel(-1.89,2.011,-8.765,.721,1.199,29)
 panel(-5.23,1.964,-8.76,.78,1.283,30)
 for(let i=-1;i<=1;i++)for(let j=0;j<12;j++)box(i*3.778+(j-6)*.106,.47,-8.632,.073,.724,.196,iron)
 for(let j=0;j<2;j++)fluorescent(-2.712+5.404*j,-4.527,3.172,1.737)
 for(let i=0;i<3;i++){
 let x=-4.884+i*1.267
 locker(x,-.554,1.237,.822,0xc9bd9c)
 for(let j=0;j<3;j++){
 shelf(x,1.108+j*.392,-.344,1.19,0)
 for(let k=0;k<6;k++)vessel(x-.464+k*.173,1.136+j*.392,-.33,pick([ivory,0x96c6d4,0xc68148]),R(.145,.291))
 }
 }
 for(let i=0;i<6;i++)vessel(.09+i*.159,.815,-6.182,i%2?0x709e9b:0xf6dfc5)
 box(-.677,1.071,-6.117,.454,.395,.311,0xb7baab);panel(-.677,1.085,-5.94,.353,.268,26)
 pole(-1.065,.83,-5.85,.088,.438,iron,.019);pole(-1.065,1.273,-5.85,.126,.127,0x436e99,.048)
 solid(3.002,.134,-7.72,.721,.273,.693,0x47709a)
 dress(73,()=>{lampDesk(1.277,.821,-5.91);paperStack(-.313,.818,-5.894,4);plant(.594,.941,-8.641);cabinet(-5.431,-5.718,H,0xbac7be);clockFace(1.896,2.969,-8.762,.147);slippers(-3.106,-5.129,0x8dabb9)})
 pole(3.002,0,-7.948,.03,1.363,iron);box(3.002,1.366,-7.948,.603,.137,.21,ivory)
 })
 lamp(5.363,1.093);notice(-5.612,-9.981,-.309,29);shrub(-6.584,-8.64,2.371,2.697)
 spot('Медпункт',-12.112,5.759,1.281,-3.751,.116,'Лагерь','ext_aidpost_day')
 clinicExterior()
 span([-12.92,6.21],[1.841,2.826],l=>{
 flat(0,.059,0,2.157,l,0xecd8b1,-3)
 both(s=>box(s*1.062,.082,0,.131,.117,l,0xd6c2a5,-6))
 })
 flat(2.356,.054,2.869,2.155,1.29,0xe3c998,-3)
}
function piano(x,z,a){
 local(x,z,a,()=>{
 const black=0x171b28,edge=0x30232b
 obstacle(0,-.293,1.562,1.538)
 obstacle(-.239,-1.611,1.091,1.079)
 for(const [x,z] of [[-.662,.21],[.661,.21],[-.326,-1.872]]){
 pole(x,.107,z,.046,.581,black,.079,8)
 pole(x,.078,z,.046,.096,brass,.044)
 pole(x,.608,z,.093,.079,black,.091)
 for(let k of [-1,1])oval(x+k*.017,.046,z,.021,.046,.036,0x745132)
 }
 const rim=[[-.776,.271],[.776,.271],[.776,-.497],[.701,-.751],[.512,-.894],[.302,-.983],[.214,-1.127],[.184,-1.626],[.162,-1.79],[.128,-1.934],[.043,-2.056],[-.083,-2.133],[-.29,-2.171],[-.496,-2.145],[-.684,-2.064],[-.776,-1.943]]
 const lid=(x,z)=>[x,.998+(x+.776)*.477,z]
 const hinge=[-.669,-.373]
 for(let j=0;j<rim.length;j++){
 const [x,z]=rim[j],[u,v]=rim[(j+1)%rim.length]
 face([x,.661,z],[u,.661,v],[u,.986,v],[x,.986,z],black)
 for(let y of [.659,.953])face([x,y,z],[u,y,v],[hinge[0],y,hinge[1]],null,y>.7?edge:black)
 face(lid(x,z),lid(u,v),lid(...hinge),null,tone(edge,1.068),-5)
 beam(lid(x,z),lid(u,v),.038,.036,black)
 beam([x,.691,z],[u,.691,v],.016,.011,0x59402c)
 beam([x,.979,z],[u,.979,v],.026,.018,black)
 }
 // A folding fly lid, soundboard, strings, prop and cast iron harp.
 both(s=>beam(lid(-.776,.211+s*.033),lid(.776,.211+s*.033),.047,.041,0x232535))
 for(let i=0;i<37;i++){
 const x=(i-18)*.037,z=-.617-min(1.341,(36-i)*.046)
 tube([x,.973,.081],[x*.582-.308,.968,z],.002,0xdea858,.002,3,0,false)
 }
 for(let x of [-.599,-.103,.414])beam([x,.971,-.116],[x*.37-.161,.971,-1.682],.023,.018,brass)
 beam([.683,.923,-.462],lid(.677,-.518),.024,.024,0x796346)
 for(let i=0;i<4;i++)box(-.761,.998,.041-i*.561,.079,.024,.131,brass)
 box(0,.766,.361,1.579,.109,.253,black)
 both(s=>box(s*.746,.829,.356,.086,.134,.221,black))
 for(let i=0;i<52;i++){
 let u=(i-25.5)*.0264
 box(u,.833,.357,.025,.042,.209,ivory)
 if(i!==51&&![1,4].includes(i%7))box(u+.013,.867,.323,.014,.031,.127,0x171528)
 }
 beam([-.781,.739,.489],[.781,.739,.489],.022,.018,0x82614e)
 box(0,.928,.283,.195,.022,.01,brass)
 // A score standing open on the music desk.
 box(0,1.044,.322,.632,.047,.114,black)
 for(let s of [-1,1]){
 let p=(x,y)=>[s*(.006+x),1.066+y,.362-y*.301-.176*x]
 face(p(0,0),p(.247,0),p(.247,.319),p(0,.319),ivory)
 for(let i=0;i<15;i++){
 let v=.049+floor(i/5)*.091+(i%5)*.012
 beam(p(.021,v),p(.219,v),.003,.003,ink)
 }
 for(let i=1;i<24;i++){
 let k=i%3,v=.069+k*.091+.017*sin(i*7),[x,y,z]=p(.039+.024*floor(i/3),v)
 box(x,y,z+.003,.009,.011,.005,ink)
 }
 }
 for(let i=-1;i<=1;i++)box(i*.059,.082,.117,.036,.029,.231,brass)
 both(s=>{
 box(s*.097,.41,.018,.031,.657,.037,0x42343b)
 beam([s*.101,.133,0],[s*.368,.639,-.483],.014,.019,black)
 })
 box(0,.12,0,.249,.058,.106,black)
 // Spindle stool with four splayed feet.
 obstacle(0,1.005,.347,.347,0,.501)
 pole(0,.066,1.005,.036,.409,iron,.028,12)
 pole(0,.456,1.005,.175,.041,0x946340,.179,22)
 pole(0,.493,1.005,.181,.028,0xdfa36b,.163,22)
 for(let j=0;j<4;j++){
 let x=.204*cos(j*H),z=1.005+.204*sin(j*H)
 beam([0,.18,1.005],[x,.061,z],.027,.034,0x623628)
 oval(x,.043,z,.029,.04,.029,0x432923)
 }
 })
}
function guitar(x,z,c){
 oval(x,.258,z,.187,.215,.069,c,12);oval(x,.49,z,.137,.144,.059,c,12)
 box(x,.828,z,.062,.808,.057,pine);box(x,1.251,z,.092,.164,.068,pine)
 board(x,.335,z+.073,.163,.093,ink)
 tube([x,.435,z+.065],[x,.435,z+.074],.061,ink,.062,13)
 box(x,.864,z+.066,.069,.791,.017,0x462e31)
 for(let i=0;i<18;i++)box(x,.576+i*.033,z+.076,.072,.006,.009,brass)
 for(let i=-2;i<=2;i++)box(x+.009*i,.781,z+.081,.002,.972,.004,ivory)
 for(let j=0;j<3;j++)both(s=>box(x+.053*s,1.209+j*.042,z+.016,.037,.018,.027,iron))
}
function music(){
 // Enter through the long veranda. The south-facing glazed gable is on the right
 // when looking from the side entrance toward the grand piano.
 building({label:'Музкружок',sound:'music_club_day',w:9.23,d:12.374,y:.51,h:3.346,door:null,leftEntry:4.504,front:[[0,7.384,.258,3.102]],left:[[-2.75,1.276,.893,2.674],[.321,1.276,.893,2.674]],right:[[-3.974,2.373,.878,2.81],[.302,2.373,.878,2.81]],rise:1.683,mat:-2,col:0xf4c779,porch:0},()=>{
 local(-4.615,-4.351,-H,()=>{
 spot('Рояль',.245,-1.618,-.044,-7.052,-.106,'Комнаты','int_musclub_day')
 musicDetails()
 })
 local(-4.731,-3.817,-H,()=>{
 panel(0,1.684,0,1.922,1.253,18)
 panel(2.087,2.589,0,1.521,.293,62)
 glow(2.2,2.531,.422,4.43)
 })
 for(let i=-2;i<=2;i++)box(i*1.229,1.566,.012,.054,2.932,.166,ivory)
 for(let i=-5;i<=5;i++)if(i%2!==0)box(i*.615,1.606,.011,.025,2.723,.104,ivory)
 box(.002,1.041,.034,7.404,.042,.11,ivory)
 })
 deck(-6.127,.51,-6.1,3.048,12.239,0xbc9464,-2,.51)
 stair(-6.069,.027,2.451,.51,3,.288,0xbb8b5a)
 const left=-7.88,right=-4.623,atWall=3.843,atRim=2.684
 face([left,atRim,.622],[right,atWall,.622],[right,atWall,-12.99],[left,atRim,-12.99],0x61748a,-11)
 beam([left,atRim,.622],[left,atRim,-12.99],.146,.147,0x53647c)
 for(let i=0;i<6;i++){
 let z=-2.432*i
 solid(-7.473,1.654,z,.124,2.347,.135,0x6e7a7a)
 beam([left,atRim-.061,z],[right,atWall-.061,z],.117,.121,0xa88e6d)
 }
 beam([left,atRim,.612],[right,atWall,.612],.156,.132,ivory)
 local(-7.456,-6.143,H,()=>rail(0,0,12.144),.51)
 local(-6.144,-12.147,0,()=>rail(0,0,2.614),.51)
 clear(-6.1,-5.919,4.029,13.27)
 bench(.132,.988);lamp(5.72,1.341)
 // Join the steps to the avenue without moving the established tree line.
 const walk=[[1.167,.03],[1.059,1.765],[1.128,3.618],[1.257,5.838],[1.407,6.474]]
 for(let i=1;i<walk.length;i++){
 let [r,z]=walk[i-1],[a,b]=walk[i],x=-6.07+(z-.031)*.774,u=-6.07+(b-.031)*.774
 face([x-r,.044,z],[u-a,.044,b],[u+a,.044,b],[x+r,.044,z],0xdac396,-3)
 }
 dress(673,()=>{
 for(let j=0;j<52;j++){
 let z=.836+R(0,4.553),x=-6.07+(z-.031)*.774+(j%2?-1:1)*R(1.481,1.965)
 grass(x,z,R(.231,.589),j%5===1)
 }
 for(let i=0;i<4;i++)for(let j=0;j<8;j++){
 let z=-.211-i*2.432-j*.281
 beam([-7.407,.661,z],[-7.406,1.373,z+.209],.042,.05,0x6f888b)
 }
 })
 spot('Музкружок',-8.354,10.87,-1.858,-1.895,.085,'Лагерь','ext_musclub_day')
}

function campus(){
 at(340,284,-.116,()=>{
 // The gate to the clubhouse porch is about fifty metres (day 1).
 local(8.787,-3.82,0,()=>club(false))
 exclusions[exclusions.length-1]=rect(0,-8.71/2+1.79,20.65,14.2)
 })
 at(284,301,PI-.116,()=>club(true))
 at(613,320,-.164,dining)
 at(690,171,PI+.411,library)
 at(616,217,PI+.562,infirmary)
 at(369,172,-1.246,()=>{
 local(-8.932,-1.56,0,music)
 // Preserve the old clearing between the avenue and the moved music club.
 exclusions[exclusions.length-2]=rect(0,-12.374/2+1.79,10.88,17.864)
 exclusions[exclusions.length-1]=rect(-6.1,-5.919,4.029,13.27)
 })
 if(typeof activities==='function')activities()
 if(typeof support==='function')support()
 for(let i=0;i<14;i++){
 let x=276+i*46,z=282+(x-248)*.121+max(x-399,0)*.065
 if(i!==5){
 if(i<11)onAvenue(()=>onVerge([-144,-119,-99,-82.4,-62,0,-22.24,-9.1,9,29,47][i],3.432,()=>lamp(0,0)))
 else at(x,z+10,0,()=>lamp(0,0))
 }
 }
}

function stage(){
 clear(0,2,22,26)
 zone(0,-2,13.8,5.7,'Эстрада','camp_center_day')
 deck(0,1.267,-1.915,14.06,6.75,0xbd8546,-2,1.27)
 for(let i=-35;i<=35;i++){
 box(i*.197,.668,1.49,.185,1.301,.086,tone(0xe69939,R(.77,1.28)),-5)
 both(s=>box(i*.197,.69+s*.524,1.54,.033,.042,.038,iron))
 }
 const ribs=[[6.986,1.26],[6.066,4.846],[2.608,8.363],[-2.608,8.363],[-6.066,4.846],[-6.986,1.26]]
 const knots=[0,3,6,10,13,16]
 function P(j,z){
 const k=knots.findIndex(h=>j<=h&&h>0),q=(j-knots[k-1])/(knots[k]-knots[k-1])
 return [mix(ribs[k-1][0],ribs[k][0],q),mix(ribs[k-1][1],ribs[k][1],q),z]
 }
 for(let j=0;j<16;j++){
 face(P(j,1.286),P(j,-5.28),P(j+1,-5.28),P(j+1,1.286),0x3f4357,-2)
 face([0,1.256,-5.27],P(j,-5.27),P(j+1,-5.27),null,0x353b50)
 for(let z of [1.289,-2,-5.283])beam(P(j,z),P(j+1,z),.174,.177,z>0?0xf5b43b:iron)
 }
 obstacle(0,-5.27,14,.143)
 both(s=>{
 obstacle(s*6.763,-2.735,.424,5.114)
 local(7.01*s,.621,s*H,()=>stair(0,0,1.571,1.267,6,.257))
 local(6.772*s,1.669,0,()=>{for(let k=0;k<2;k++)box(-k*.248*s,.673,0,.232,1.285,.071,0xd78c3a,-5)})
 solid(s*5.213,1.899,1.092,.726,1.26,.541,ink)
 for(let y of [1.639,2.164])tube([s*5.213,y,1.362],[s*5.213,y,1.398],.216,0x555564,.216,12)
 })
 // Upright piano along the rear wall and hinged maintenance panel in the apron.
 local(-2.811,-3.988,.044,()=>{
 solid(0,.649,-.21,1.724,1.296,.407,0x232837)
 box(0,1.321,-.202,1.746,.05,.442,0x343b51)
 box(0,.763,.097,1.711,.105,.263,0x252b37)
 for(let i=-23;i<=23;i++){
 box(i*.031,.822,.11,.028,.019,.153,ivory)
 if(i%7!==0&&i%7!==-3&&i%7!==3)box(.011+i*.031,.843,.062,.013,.026,.096,ink)
 }
 both(s=>box(.797*s,.407,.18,.071,.817,.087,iron))
 },1.268)
 for(let x of [5.071,6.378])box(x,.658,1.57,.023,1.26,.022,ink)
 box(5.731,1.273,1.561,1.346,.028,.029,iron)
 for(let h of [.291,.965])box(6.376,h,1.642,.189,.076,.03,iron)
 hoop(5.104,.552,1.646,.067,.014,iron,13)
 box(5.107,.464,1.642,.125,.117,.053,0x78583a)
 for(let i=0;i<22;i++)both(s=>{let t=i/22;box((6.984-.915*t)*s,1.262+3.581*t,-2.08,.028,.026,6.378,0x32364b)})
 for(let j of [0,3,6,10,13,16])beam(P(j,-5.324),P(j,1.276),.15,.18,0x637187)
 dress(1145,()=>{
 for(let j=0;j<74;j++){
 let x=R(-6.956,6.755)
 grass(x,R(1.752,1.961),R(.218,.542))
 }
 both(s=>{for(let i=0;i<11;i++)grass(s*R(7.241,9.762),R(1.791,4.661),R(.381,1.006))})
 for(let i=0;i<3;i++){
 let x=4.122+.284*i
 pole(x,1.29,-1.844,.091,.526,0x953b28,.091)
 pole(x,1.824,-1.844,.048,.109,iron)
 box(x,1.943,-1.844,.191,.053,.047,iron)
 }
 })
 local(3.228,-2.774,0,()=>table(0,0,2.453,.81),1.267)
 for(let i=0;i<8;i++)box(2.459+i*.167,2.124,-2.799,.128,.166,.409,iron)
 box(0,5.294,-5.161,6.256,1.28,.097,0x81879a)
 pole(0,1.268,.124,.018,1.546,0xaaaa9c)
 for(let i=0;i<3;i++)tube([0,1.524,.124],[sin(i*TAU/3)*.311,1.275,.124+.31*cos(i*TAU/3)],.015,iron)
 tube([0,2.811,.124],[0,2.844,.262],.041,ink)
 oval(0,2.85,.287,.057,.057,.057,0x757887)
 for(let i=-3;i<=3;i++){let h=P(i+8,0)[1];pole(i*1.257,h-.843,.55,.158,.25,ink);pole(i*1.257,h-.611,.55,.019,.592,ink);glow(i*1.257,h-.876,.55,6.44)}
 for(let i=0;i<6;i++)both(s=>{
 let z=6.374+i*1.424
 table(s*3.795,z,5.671,.43,.468,0xd6a251)
 })
 notice(8.961,3.014,-.941)
 spot('Эстрада',-1.347,5.402,2.316,.612,.166,'Лагерь','ext_stage_normal_day')
 spot('На сцене',0,-1.138,0,9,-.125)
 const wings=s=>[[s*9.02,.621],[s*7.692,.621],[s*6.38,.621],[s*6.018,-.612]]
 approach('Эстрада',wings(-1),.83,wings(1))
}
function wash(){
 zone(0,0,10,6,'Умывальники','forest_day')
 flat(0,.078,0,10.18,4.513,0x9e8779,-7)
 both(s=>both(k=>box(4.871*s,1.609,k*2,.132,3.212,.132,iron)))
 box(0,3.191,0,10.827,.134,4.938,0x798a8c,-11)
 solid(0,.682,0,9.122,.392,1.191,0xcd5943,-7)
 box(0,.256,0,8.946,.516,.608,0x81332d,-7)
 both(s=>box(s*4.412,.26,0,.304,.52,1.191,0xa54337,-7))
 for(let i=-8;i<=8;i++)box(i*.578,3.092,0,.037,.113,4.825,0x50566a)
 for(let z of [-1.901,1.923])box(0,3.128,z,10.691,.117,.082,0x4b5461)
 for(let x of [-4.87,4.87]){
 tube([x,.048,0],[x,3.119,0],.061,0x88352d)
 box(x,1.821,.011,.142,2.617,.143,0xa45441,-5)
 }
 dress(71075,()=>{
 for(let x of [-6.18,6.18])for(let j=0;j<27;j++)grass(x+R(-.89,.82),R(1.361,2.329),R(.444,.911),j%8===0)
 for(let j=0;j<93;j++){
 let x=R(-4.419,4.44),z=R(.629,1.885),r=R(.039,.25),h=.083+j*.000017,c=pick([0xa6a9a2,0x84a2a6,0x868883,0xafa88d])
 const edge=k=>[x+sin(k*TAU/9)*r*(.83+.22*sin(j+k*4)),h,z+cos(k*TAU/9)*r*.61]
 for(let k=0;k<9;k++)face([x,h,z],edge(k),edge(k+1),null,c,-6)
 }
 })
 flat(0,.872,0,8.886,1.059,0x74b0c6,-8)
 both(s=>box(0,.916,s*.575,9.074,.128,.082,0xe4a665,-7))
 for(let j=-4;j<=4;j++){
 let x=j*.994
 pole(x,.884,0,.04,.703,iron)
 both(s=>{
 ribbon([[x,1.574,0],[x,1.643,.106*s],[x,1.643,.239*s],[x,1.546,.342*s],[x,1.431,.342*s]],.028,0xb5bcaa)
 box(x,1.142,.068*s,.139,.053,.106,brass)
 if(j%3===1&&s===1)dress(619,()=>washFlow(x,1.431,.342,.558))
 })
 }
 for(let x of [-6.131,6.131]){
 solid(x,.49,.716,1.101,.984,1.095,0xd07441,-7)
 flat(x,.99,.716,.943,.938,0x79afba,-8)
 both(s=>{box(x+s*.503,1.003,.716,.087,.112,1.112,brass,-7);box(x,1.003,.716+s*.506,1.113,.112,.087,brass,-7)})
 ribbon([[x,.991,.257],[x,1.566,.257],...Array.from({length:11},(_,i)=>[x,1.566+.222*sin(i*PI/10),.479-.222*cos(i*PI/10)]),[x,1.536,.701]],.029,0xa5b3b1)
 dress(349,()=>{washFlow(x,1.537,.701,.548);box(x,1.08,.321,.079,.136,.132,iron);box(x,1.161,.347,.191,.04,.046,brass)})
 }
 spot('Умывальники',4.537,6.57,1.136,0,.055,'Лагерь','ext_washstand_day')
 spot('У крана',6.886,1.836,6.134,.642,-.332,'Лагерь','ext_washstand2_day')
}
function sport(){
 at(852,315,-.182,()=>{
 clear(0,0,44,34)
 local(8.635,-11.934,0,()=>{
 zone(0,0,43,33,'Футбольное поле','forest_day')
 flat(0,.052,0,42,31,0x87c850,-1)
 for(let i=0;i<10;i++)flat(-17.55+i*3.9,.065,0,3.9,26,tone(0x8cc754,i%2?1:.942),-1)
 both(s=>{
 flat(0,.083,s*13,39,.109,white)
 flat(s*19.5,.083,0,.109,26,white)
 flat(s*13.8,.083,0,.112,13,white)
 both(k=>flat(s*16.65,.083,6.493*k,5.763,.112,white))
 local(s*19.494,0,-s*H,()=>{
 both(k=>{
 pole(k*2.619,.081,0,.062,2.414,ivory);obstacle(k*2.619,0,.14,.14)
 tube([k*2.619,2.487,0],[k*2.619,.084,-1.658],.041,iron)
 })
 tube([-2.619,2.49,0],[2.619,2.49,0],.064,ivory)
 for(let i=-17;i<=17;i++)tube([i*.153,2.47,0],[i*.153,.071,-1.646],.009,0x7f867b,.009,3)
 for(let i=0;i<18;i++)box(0,2.465-i*.138,-i*.096,5.264,.014,.014,0x828c7b)
 obstacle(0,-1.312,5.273,.55)
 })
 // Scuffed soil on the goal line and the taller ball stop behind it.
 const rim=(i,t=1)=>[s*(18.577+.922*cos(i*TAU/23)*t*(1+.214*sin(i*2.17))),.072,.043+3.799*sin(i*TAU/23)*t]
 for(let i=0;i<23;i++)face([s*18.542,.072,.013],rim(i),rim(i+1),null,tone(0xc2b779,.941+.035*cos(i*3)),-6)
 for(let i=0;i<11;i++)pole(s*21.72,.04,i*3.122-15.61,.043,4.59,iron)
 detail(()=>{
 for(let i=1;i<120;i++)if(i%12)box(s*21.72,2.29,-15.61+i*.2602,.014,4.468,.013,0x455d4e)
 })
 for(let i=0;i<18;i++)box(s*21.72,.053+i*.253,0,.018,.016,31.22,iron)
 obstacle(s*21.72,0,.126,31.22)
 })
 flat(0,.083,0,.109,26,white)
 hoop(0,.084,0,4.61,.056,ivory,36,1)
 summerOnly(()=>oval(-.346,.195,.19,.132,.132,.132,white,10,6))
 dress(173853,()=>{
 both(s=>{
 bench(s*11.31,-16.79,0,3.49)
 bench(s*6.37,-16.79,0,3.49)
 })
 },0)
 spot('Футбольное поле',14.474,13.108,13.784,-6.327,.084,'Спорт','ext_playground_day')
 })
 })
 at(726,310,-.17,()=>{
 clear(0,0,19,25)
 flat(0,.044,0,15,22,0xe4c381,-3)
 both(s=>{flat(0,.062,s*9,9,.095,white);flat(s*4.5,.062,0,.095,18,white);pole(s*5.037,.04,0,.065,2.593,iron)})
 for(let i=0;i<12;i++)box(0,2.469-i*.089,0,10.075,.013,.015,i?iron:white)
 for(let i=-50;i<=50;i++)box(i*.1,1.963,0,.014,1.002,.014,ink)
 obstacle(0,0,10,.14);bench(6.178,.945,-H);spot('Волейбол',1.295,8.485,0,0,0,'Спорт')
 })
 at(798,243,.792,()=>{
 clear(0,0,12,22)
 local(-12.941,-11.817,-.744,()=>{
 flat(0,.053,0,10.276,19.965,0xc89b6e,-3)
 both(s=>{pole(s*3.791,0,0,.047,1.693,iron);flat(0,.064,8.621*s,6.149,.066,white);flat(3.046*s,.064,0,.066,17.21,white)})
 for(let i=0;i<9;i++)box(0,.913+i*.083,0,7.528,.015,.016,white)
 for(let j=-32;j<=32;j++)box(j*.116,1.258,0,.011,.694,.011,iron)
 obstacle(0,0,7.611,.123);spot('Бадминтон',0,6.54,0,0,.06,'Спорт')
 })
 })
 at(778,315,-.174,()=>{
 clear(0,1,17,26)
 local(0,-6.47,0,()=>{
 for(let j=0;j<5;j++){
 let z=j*3.103-8.792,h=1.672+j*.133
 for(let i=0;i<=4;i++){pole(i*2.338-4.675,0,z,.06,h,0x466664);obstacle(i*2.338-4.675,z,.158,.158)}
 tube([-4.68,h,z],[4.68,h,z],.044,iron)
 }
 spot('Спортгородок',3.618,8.83,-1.849,-1.071,.061,'Спорт')
 })
 })
}
function activities(){
 at(636,68,.38,stage)
 at(417,270,-.176,()=>{
 clear(0,0,14,11)
 local(0,-13.9,0,wash)
 })
 sport()
}

function support(){
 at(471,251,-.175,()=>{
 building({label:'Администрация',w:18.371,d:15.28,front:[[-6.885,1.512],[-3.762,1.52],[3.762,1.52],[6.885,1.532]],back:windows(5,3.44),left:windows(4,3.55),right:windows(4,3.55),rise:1.725,col:0xd4b088,porch:1.64,awning:2.85},()=>{
 for(let k of [-1,1]){
 for(let i=0;i<3;i++){
 let x=k*5.102,z=-3.223-i*4.06
 table(x,z,3.217,1.269);seat(x,z-1.037,0);box(x,.789,z,.337,.03,.449,white);mug(x+.65,.764,z)
 fluorescent(x,z,3.36)
 }
 for(let i=0;i<4;i++)locker(k*(1.446+i*1.94),-14.765,1.653,2.23)
 }
 panel(0,1.941,-15.171,1.108,1.457,21)
 })
 flag(-3.161,2.377,6.928,red);notice(4.723,2.411,0,18)
 spot('Администрация',.131,7.255,0,0,.137)
 })
 at(674,329,-.176,()=>{
 building({label:'Склад',w:10.45,d:16.49,y:.359,h:3.143,front:[[-3.18,1.316,1.934,2.787],[3.18,1.316,1.934,2.787]],back:windows(3,3.25,1.57,1.82,2.65),col:0xaf8962,mat:-2,rise:1.701,curtain:false},()=>{
 for(let j=0;j<5;j++){
 fluorescent(0,-2.75*j-1.81,3.143)
 both(s=>{for(let k=0;k<3;k++){
 let x=s*(1.86+k*1.023),z=-2.262-j*2.872
 for(let i=0;i<=k;i++){box(x,.34+i*.672,z,.98,.661,1.275,0xb98651,-2);box(x,.34+i*.672,z,1,.085,1.283,iron)}
 obstacle(x,z,1.045,1.329)
 }})
 }
 })
 spot('Склад',0,6.749,0,0,.141)
 })
 at(787,353,-.186,()=>{
 building({label:'Раздевалка и душ',w:17,d:5.578,y:.27,front:windows(4,3.722,1.177,1.97,2.715),back:windows(5,3.154,1.649,1.973,2.71),trim:0x86b7bb,floorMat:-7,floorColor:0x86abb0},()=>{
 for(let i=0;i<12;i++)locker(-7.561+i*.551,-5.161,.543,1.821,0x6c998e)
 for(let i=0;i<5;i++){
 let x=1.538+i*1.402
 solid(x,1.012,-4.608,.084,2.023,1.682,0x8cb1b2,-7)
 ribbon([[x+.73,.96,-5.4],[x+.73,2.164,-5.4],[x+.73,2.164,-4.97]],.025,iron)
 pole(x+.73,2.097,-4.978,.108,.068,iron,.032)
 }
 bench(-4,-2.502,PI,5)
 })
 spot('Раздевалка',-.029,5.917,0,0,.07,'Спорт')
 })
 for(let [x,z,a] of [[342,225,1.27],[321,408,1.162],[655,216,PI+.49],[836,372,-.164]])at(x,z,a,()=>{
 building({label:'Санузел',w:6.331,d:4.197,y:.189,h:2.711,back:windows(3,1.889,1,1.66,2.286),col:0xc1ccba,trim:0x979e8b,floorMat:-7,floorColor:0x96a190,porch:.464},()=>{
 for(let i=-2;i<=2;i++){
 solid(i*1.241+.587,1.022,-3.354,.064,1.89,1.572,0x98b4ab)
 box(i*1.241,.627,-3.902,.435,.692,.303,ivory)
 pole(i*1.241,0,-3.577,.169,.427,ivory,.23)
 }
 fluorescent(0,-1.87,2.711)
 })
 })
 at(433,298,-.171,()=>{
 building({label:'Котельная',w:8.14,d:5.816,y:.213,h:3.005,col:0xb66142,mat:-4,front:[[-2.645,1.064],[2.645,1.062]],porch:.331},()=>{
 both(s=>{pole(s*2.001,0,-3.958,.935,2.37,iron);obstacle(s*2.001,-3.958,1.878,1.878);hoop(s*2.001,1.327,-2.859,.34,.027,red)})
 })
 for(let j=0;j<9;j++)pole(3.079,j*1.304,-4.656,.646-j*.039,1.305,j%2?ivory:0xb75c44,.606-j*.039,12)
 spot('Котельная',-1.645,5.675,0,0,.174)
 })
 at(246,403,.684,()=>{
 building({label:'Баня',w:7.399,d:9.274,front:[[-2.136,1.043,1.342,2.247],[2.136,1.043,1.342,2.247]],left:[[-.813,1.022,1.408,2.281]],mat:-2,col:0x9c704b,rise:2.342,porch:1.643},()=>{
 dress(3922,()=>{
 for(let i=0;i<15;i++)both(s=>{
 let y=.115+i*.221,c=tone(0xa57750,R(.84,1.212))
 if(s>0||y<1.349||y>2.332)tube([s*3.744,y,.294],[s*3.744,y,-9.613],.141,c,.141,9,-2)
 else{
 tube([s*3.744,y,.294],[s*3.744,y,-4.892],.141,c,.141,9,-2)
 tube([s*3.744,y,-6.005],[s*3.744,y,-9.613],.141,c,.141,9,-2)
 }
 tube([s*3.744,y,.296],[s*3.744,y,.302],.111,0xd8ab6a,.111,9)
 let intervals=y<1.31||y>2.274?[[1.016,3.974]]:[[1.017,1.57],[2.704,3.974]]
 for(let [a,b] of intervals)tube([s*a,y,.076],[s*b,y,.076],.133,c,.133,9,-2)
 })
 // Porch truss, stacked split logs and a chopping block.
 both(s=>{
 for(let i=0;i<6;i++)tube([s*1.777,.101+i*.197,.241],[s*1.777,.101+i*.197,1.927],.111,0x9a6845,.111,8,-2)
 pole(s*1.787,1.081,1.724,.113,1.764,0xa36e42,.119,9,-5)
 pole(s*1.787,2.779,1.724,.107,1.757,0x91643e,.117,10,-5)
 beam([s*1.814,2.548,1.732],[s*1.179,3.361,1.732],.125,.137,0xa47a44,-2)
 })
 for(let i=0;i<4;i++){
 let y=3.291+i*.235,x=3.829-i*.368
 tube([-x,y,1.737],[x,y,1.737],.143,0x93613a,.143,10,-5)
 }
 for(let t of [-1,1])beam([0,4.041,1.79],[1.641*t,5.436-1.033,1.788],.172,.188,0xa26e42,-2)
 box(0,2.689,.116,.169,.276,.137,iron)
 oval(0,2.68,.195,.063,.112,.057,ivory,8,5,-9)
 glow(.156,2.669,.237,2.464)
 for(let j=0;j<6;j++)for(let i=0;i<9-j;i++){
 let z=-5.12+j*.124+.265*i,y=-.383+j*.225,x=-3.972
 tube([x,y,z],[x-.823,y,z],.134,pine,.134,7,-5)
 tube([x-.826,y,z],[x-.84,y,z],.112,0xe5b16e,.112,8)
 }
 obstacle(-4.43,-4.019,1.093,2.481,-.52,1.121)
 pole(-4.831,-.511,-1.641,.328,.61,0x89593a,.296,12,-5)
 tube([-4.876,.146,-1.604],[-5.328,.755,-1.473],.032,pine)
 box(-4.856,.178,-1.609,.268,.14,.067,iron)
 glow(-2.919,5.968,-1.077,8.196,false)
 glow(-2.23,1.908,-5.416,4.466)
 both(s=>{
 beam([0,5.722,2.189],[4.301*s,2.977,2.189],.188,.182,0xa39a7c,-2)
 face([0,5.704,2.196],[0,5.704,.41],[4.296*s,2.975,.41],[4.296*s,2.975,2.196],0x717c8f,-11)
 for(let j=0;j<8;j++)tube([s*3.75,.14+j*.208,.355],[s*3.75,.14+j*.208,1.871],.116,0x91603f,.116,9,-2)
 pole(s*3.75,1.661,1.723,.111,1.624,0x82553c,.118,9,-5)
 for(let j=0;j<6;j++)tube([1.812*s,.119+j*.216,1.716],[s*3.96,.119+j*.216,1.716],.116,0x895736,.116,9,-2)
 obstacle(2.885*s,1.702,2.235,.236,-.539,1.446)
 box(s*2.796,-.236,1.699,2.137,.532,.312,0x6b716b,-4)
 box(s*3.731,-.209,.832,.317,.449,1.672,0x6b716b,-4)
 for(let j=0;j<6;j++){
 let u=s*(3.192-j*.341)
 beam([u,3.497+j*.203,-.117],[u,3.497+j*.203,1.782],.153,.161,pine)
 }
 })
 box(0,4.674,1.752,.257,1.621,.316,0x624c39,-2)
 tube([-3.991,1.923,-5.411],[-4.031,1.923,-5.411],.136,0xf6d39d,.119,11,-9)
 beam([0,4.215,1.941],[0,5.638,1.941],.095,.137,0xd4ad79)
 pole(.719,.044,1.562,.118,.212,iron)
 pole(.719,.241,1.562,.079,.227,ivory,.084,9,-9)
 pole(.719,.465,1.562,.117,.088,ink,.039,8)
 glow(.719,.382,1.577,3.461)
 for(let i=0;i<19;i++)grass(R(-5.347,-2.25),R(1.9,2.247),R(.443,.751))
 for(let k=0;k<4;k++)shrub(4.163+R(0,1.33),R(1.078,2.937),R(2.215,3.895),R(2.495,4.088),2)
 for(let j=0;j<5;j++)for(let k=0;k<6-j;k++){
 let x=-3.818+.227*k,y=-.391+j*.197
 tube([x,y,1.742],[x,y,2.349],.109,0x78543a,.107,7,-5)
 tube([x,y,2.353],[x,y,2.359],.092,0xd0a160,.092,8)
 }
 obstacle(-3.238,2.054,1.414,.616,-.529,.591)
 })
 for(let j=0;j<3;j++)deck(-1.801-j*.69,.379+j*.343,-5.227,.708,6.837,0xbe8850,-2,.385+j*.338)
 solid(2.46,.699,-7.423,1.62,1.399,1.538,0x9a5843,-4)
 pole(2.425,1.401,-7.438,.227,5.107,iron)
 for(let j=0;j<28;j++)oval(R(1.92,3.04),1.515,R(-8.019,-6.871),.186,.188,.185,0x60595a)
 for(let j=0;j<3;j++)pole(2.532,0,-1.978-1.134*j,.451,.756,pine,.497,14,-2)
 })
 spot('Баня',-5.631,5.873,-.961,-1.263,.189,'Лес','ext_bathhouse_night')
 })
 opening([246,403],[257,417],2.25)
 opening([257,417],[276,435],2.25)
 opening([276,435],[300,459],2.25)
 opening([300,459],[309,465],2.25)
}


// The small bath block by the boiler house on the illustrated map.
// Its tiled interior is inferred; the story shows only the outdoor basins.
function showers(){
 building({label:'Душевая',w:9.86,d:6.681,h:2.969,y:.185,porch:.821,awning:2.578,porchWidth:3.339,
  front:[[-2.986,1.802,1.745,2.433],[2.986,1.802,1.745,2.433]],back:windows(4,2.348,1.641,2.118,2.599),left:windows(3,2.103,1.172,1.794,2.362),right:windows(3,2.103,1.172,1.794,2.362),
  floorColor:0x7ba7a4,floorMat:-7,col:0xe6cc9e,trim:0x9ec6c0,insideColor:0xe3e9da,curtain:false,roofColor:0x537977},()=>{
 both(s=>{
 fluorescent(s*2.464,-3.153,2.969,1.548)
 for(let i=0;i<5;i++){
 let x=s*(1.663+i*.638)
 local(x,-.418,PI,()=>locker(0,0,.627,1.746,s===1?0x619597:0x628987))
 }
 bench(s*3.068,-2.019,PI,2.987)
 local(s*4.727,-3.04,-s*H,()=>{
 box(0,1.636,0,2.166,.094,.097,pine,-2)
 for(let j=-2;j<=2;j++){
 let u=j*.422;box(u,1.636,.093,.05,.045,.102,iron)
 if(j===s||j===-2){
 box(u,1.206,.169,.342,.819,.054,j===s?0x9ec0ce:ivory,-6)
 for(let k=0;k<2;k++)box(u,.856+k*.061,.201,.342,.026,.003,s>0?0x4b8a91:0xb67e5e)
 }
 }
 })
 })
 for(let j=0;j<=6;j++){
 const u=(j-3)*1.536
 solid(u,1.066,-5.459,.1,2.026,1.966,0xb8d7cc,-7)
 box(u,2.096,-5.459,.096,.047,1.966,0x728c87)
 if(j===6)break
 local(u+.768,-6.438,0,()=>{
 ribbon([[0,.269,0],[0,2.241,0],[0,2.241,.532],[0,2.183,.55]],.023,0x8c8981)
 pole(0,2.119,.551,.122,.078,iron,.048,10)
 box(0,1.136,.066,.538,.117,.134,0x969386)
 both(s=>{box(.191*s,1.14,.162,.109,.066,.081,s<0?0xa65742:0x5a87a2)})
 flat(0,.009,.564,.209,.235,0x374650)
 for(let k=-2;k<3;k++)box(0,.014,.564+k*.049,.201,.009,.013,0x919d99)
 for(let k=0;k<6;k++)box(0,.043,1.87+.127*k,1.259,.068,.107,k%2?0xb6845a:0xbc905f,-2)
 })
 }
 tube([-4.62,.334,-6.474],[4.624,.334,-6.474],.041,0x907968)
 })
 spot('Душевая',-.816,5.569,0,-.3,.055)
}

