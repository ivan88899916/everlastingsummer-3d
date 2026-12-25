function pier(x,z,w,d,y=.11,c=0xbf894a){
 deck(x,y,z,w,d,0x865b3a,-2,.233)
 const l=max(w,d),n=Math.ceil(l/.258)
 for(let i=0;i<n;i++){
 let u=l*((i+.5)/n-.5)
 box(x+(w>d?u:0),y+.012,z+(w>d?0:u),w>d?l/n-.012:w,.039,d>=w?l/n-.012:d,tone(c,R(.85,1.151)),-2)
 }
 for(let i=0;i<=ceilDiv(l,3);i++)both(s=>{
 let t=l*(i/ceilDiv(l,3)-.5)
 pole(x+(w>d?t:s*w*.466),-2,z+(w>d?s*d*.471:t),.096,2.14+y,0x614537)
 })
}
function ceilDiv(x,y){return Math.ceil(x/y)}
function skiff(x,z,a,c=0x8ec3c7){
 local(x,z,a,()=>{
 if(!hinge&&typeof mooredBoats!=='undefined')mooredBoats.push([ox,oz,a0])
 const edges=[[-2.112,0],[-1.686,.452],[-1.002,.603],[.135,.666],[1.111,.615],[1.932,.459]]
 for(let i=1;i<edges.length;i++)both(s=>{
 let [z,w]=edges[i-1],[u,v]=edges[i],A=[s*w,-.392,z],B=[s*v,-.392,u]
 face(A,B,[s*v*.732,-.956,u],[s*w*.732,-.956,z],c,-2)
 face([0,-.851,z],[0,-.851,u],[s*v*.76,-.851,u],[s*w*.76,-.851,z],0x6b969c)
 beam(A,B,.07,.066,ivory)
 })
 box(0,-.665,1.923,.926,.547,.067,c)
 for(let t of [-1,.041,1.126])box(0,-.563,t,1.149,.057,.337,ivory,-2)
 both(s=>{tube([.469*s,-.462,.732],[.223*s,-.363,-1.355],.026,pine);beam([.223*s,-.363,-1.355],[.208*s,-.36,-1.828],.111,.038,0xdba35e)})
 })
}
function pierRoof(w,d,h,rise){
 // A low, white metal roof with a small gabled porch on both sides.
 const z=-d*.5
 for(let s of [-1,1]){
 const e=z+s*(d*.5+1.37),u=w*.5+.683
 face([-u,h-.261,e],[u,h-.261,e],[u,h+rise,z],[-u,h+rise,z],0xe4d899,-11)
 box(0,h-.26,e,u*2,.124,.126,0xf4e8c4,-6)
 box(0,h-.327,e-.217*s,u*2-.188,.085,.097,0x497a93)
 for(let k=-28;k<=28;k++){
 let a=k*.342
 beam([a,h-.243,e],[a,h+rise+.023,z],.016,.022,0xb6a875)
 }
 for(let x of [-9.153,9.153]){
 face([x,h-.197,z+s*d/2],[x,h-.197,z],[x,h+rise,z],null,0xaccbd0,-2)
 beam([x*1.078,h-.296,e],[x*1.078,h+rise,z],.088,.141,ivory)
 }
 let nose=e+s*.512
 for(let k of [-1,1]){
 face([k*1.659,h-.217,nose],[0,h+.594,nose],[0,h+.594,nose-s*3.791],[k*1.659,h-.217,nose-s*3.791],0xc2bf9f,-11)
 face([k*1.494,h-.214,nose-s*.068],[0,h+.464,nose-s*.068],[0,h-.214,nose-s*.068],null,0x69929d,-2)
 beam([k*1.694,h-.236,nose],[0,h+.582,nose],.086,.139,ivory)
 }
 for(let x of [-8.671,-4.135,-1.392,1.392,4.135,8.671]){
 pole(x,-.196,e-s*.138,.041,h-.067,0x588196,.048)
 beam([x,h-.277,e],[x,h-.746,e-s*1.231],.041,.039,0xaac3b9)
 }
 }
 box(0,h+rise,z,w+1.472,.147,.203,0xe3cfa4)
}
function station(){
 at(514,456,PI,()=>{
 // In this local frame +Z faces shore, -Z faces open water.
 pier(0,10.26,3.66,23.022)
 pier(0,.043,24.82,3.083)
 pier(0,-6.897,22.76,10.81,.348,0xc69360)
 both(s=>{
 for(let k=0;k<6;k++){
 let z=k*2.991+2.67
 pole(s*1.698,.109,z,.046,1.056,iron)
 }
 for(let h of [.562,1.151])box(s*1.698,h,10.2,.049,.048,15.156,iron)
 pier(s*13.125,-2.21,1.674,19.65)
 for(let i=0;i<3;i++)skiff(s*15.963,-8.759+i*3.712,s*H,pick([0x93d4dc,0x6499b3,0x6dafa2]))
 for(let j=0;j<6;j++){
 let x=(2.023+j*1.691)*s
 pole(x,.357,-1.776,.036,.935,iron)
 }
 for(let y of [.76,1.284])box(s*6.329,y,-1.776,8.676,.04,.044,iron)
 for(let i=0;i<4;i++){
 let x=(2.639+i*2.204)*s
 hoop(x,-.314,-1.403,.409,.088,ink,18)
 }
 box(10.945*s,-.327,-6.98,.502,1.206,10.813,0xe8c795,-4)
 })
 for(let i=0;i<3;i++)box(0,.211-i*.073,-1.464+i*.21,3.25,.279-i*.07,.24,0xbf8143)
 local(0,-3.116,0,()=>{
 building({label:'Лодочная станция',sound:'boat_station_day',w:18.36,d:7.759,h:3.122,y:.579,mat:-2,col:0x8fbfcd,rise:.946,roofMaker:pierRoof,front:[-7.631,-5.37,-3.063,3.063,5.37,7.631].map(x=>[x,1.104,.794,2.659]),back:windows(6,2.806),left:windows(2,3.15),right:windows(2,3.15),porch:.692,porchWidth:2.6,curtain:false},()=>{
 for(let i=-3;i<=3;i++){let x=i*2.31
 locker(x,-7.173,1.324,1.639,0x82abb0)
 hoop(x,2.202,-7.328,.333,.081,red)
 for(let j=0;j<4;j++)box(x+.329*sin(j*H),2.202+.329*cos(j*H),-7.323,.158,.169,.167,white)
 }
 for(let i of [-1,1]){
 table(i*3.473,-3.929,2.598,1.055)
 seat(i*3.496,-4.824,0)
 for(let k=0;k<6;k++)beam([i*8.476,.066,-5.607+.609*k],[i*8.976,2.509,-5.607+.609*k],.076,.083,pine)
 }
 fluorescent(0,-3.1,3.122)
 })
 })
 pole(0,4.191,-6.938,.171,2.313,ivory,.087);flag(-8.241,-3.098,5.829,red)
 dress(567,()=>{
 // Mooring equipment along the pier.
 for(let s of [-1,1]){
 for(let i=0;i<4;i++){
 let x=s*(2.646+i*2.204)
 hoop(x,-.213,1.622,.392,.085,ink,20)
 both(t=>tube([x+t*.139,-.031,1.597],[x+t*.23,.14,1.419],.024,0xa57f47))
 }
 for(let i=0;i<2;i++){
 let x=(4.456+i*4.137)*s
 skiff(x,2.737,H+.038*i, i===0?0x87bdcc:0xc2d8cc)
 ribbon([[x+1.644,-.402,2.623],[x+1.966,-.427,1.936],[x+2.151,.17,1.465]],.018,0x926d42)
 }
 let x=7.111*s
 hoop(x,1.857,-2.936,.38,.089,red,22)
 for(let j=0;j<4;j++)box(x+.378*sin(j*H),1.857+.378*cos(j*H),-2.927,.171,.179,.181,ivory)
 pole(s*8.719,.309,-1.929,.055,3.393,0x73979a)
 for(let i=0;i<3;i++)tube([s*8.707,-.349,-1.738],[s*8.707,-.349-.187*i,-1.792],.042,iron)
 }
 for(let x of [-8.69,-6.54,-4.32,-2.12,0,2.12,4.32,6.54,8.69]){
 pole(x,.399,-12,.029,.962,iron)
 }
 for(let y of [.673,1.298])box(0,y,-12,17.547,.046,.046,iron)
 obstacle(0,-12,17.457,.074,.3,1.338)
 for(let x of [-10.71,10.71]){
 for(let j=0;j<5;j++){
 let z=-2.224-j*2.379
 pole(x,.341,z,.033,.969,iron)
 box(x,.699,z,.056,.056,.063,brass)
 }
 for(let y of [.759,1.261])box(x,y,-6.979,.046,.044,9.628,iron)
 obstacle(x,-6.979,.066,9.628,.285,1.281)
 }
 for(let i=0;i<2;i++){
 const z=4.396+1.617*i
 skiff(-8.564,z,H-.019*i,i?0x65b1ad:0xaae1d9)
 ribbon([[-10.17,-.41,z-.223],[-11.311,-.436,z-.424],[-12.377,.24,z-.666]],.018,0x926d42)
 }
 for(let i=-9;i<=9;i++){
 box(i*1.113,.046,-12.184,.085,1.514,.219,0x496273)
 box(i*1.113,.247,-1.649,.116,.234,.192,0x719aa1)
 }
 for(let s of [-1,1]){
 for(let t of [-1,1]){
 const z=t<0?-11.019:-3.065
 for(let j=0;j<4;j++)box(s*(1.713+j*2.274),1.576,z,.077,2.973,.072,0xb9dcd8)
 }
 for(let z of [-7.865,-5.226])hoop(9.274*s,1.833,z,.332,.072,red,19,2)
 }
 beam([0,4.822,-7.03],[0,4.822,-7.652],.359,.166,0xd5af79)
 pole(0,6.501,-6.938,.28,.092,ivory)
 })
 spot('Лодочная станция',-13.323,7.298,-5.861,-3.174,.028,'Берег','ext_boathouse_day')
 spot('Причал',0,-11.429,0,-20,-.094,'Берег')
 spot('Лодки на Ближний',12.95,-6.759,15.64,-6.2,-.398,'Берег')
 spot('Лодки на Длинный',-13.02,-6.82,-15.64,-6.2,-.398,'Берег')
 link(12.99,-6.4,'На остров Ближний','Остров Ближний',3.146)
 link(-12.99,-6.4,'На остров Длинный','Остров Длинный',3.146)
 })
 at(531,400,-.076,()=>{
 building({label:'Будка у пристани',w:3.37,d:3.43,y:.171,h:2.65,col:0xacb991,mat:-2,rise:1.187,back:[[0,1.21,1.02,2.05]],porch:.39},()=>{table(0,-2.532,1.852,.72);seat(0,-1.826,PI)})
 })
}
function beach(){
 inCove(()=>{
 clear(0,0,67,17)
 spot('Пляж',20.883,-2.884,22.257,18.18,-.062,'Берег','ext_beach_day')
 zone(0,5.31,65,23,'Пляж','lake_shore_day')
 approach('Пляж',inletPoints.filter((_,i)=>i%3===0&&i<61),2.48)
 both(s=>{
 const left=s>0,bank=left?-.4:1.61
 for(let j=0;j<6;j++)pole(30.436*s,-1.38,4.225+j*2.058,.045,left?2.57:3.61,iron)
 for(let i=0;i<12;i++)box(30.436*s,.11+i*(left?.086:.168),9.29,.018,.017,10.27,iron)
 obstacle(30.436*s,9.29,.121,10.26,-1.38,left?1.19:2.23)
 tree(31.946*s,bank,0,1.31,coveY(31.946*s,bank))
 if(left){
 dress(712,()=>{
 tree(31.43,13.41,0,.833,coveY(31.43,13.41),false,true)
 shrub(34.6,11.69,3.84,2.21,3,coveY(34.6,11.69))
 },0)
 dress(851,()=>{
 for(let j=0;j<112;j++){
 const x=R(29.421,36.37),z=R(7.84,14.41),y=coveY(x,z)
 if(y>-.65)grass(x,z,R(.41,.95),false,y)
 }
 },2)
 }else{
 dress(712,()=>{tree(29.883*s,6.582,0,.887,-.516);shrub(29.354*s,6.328,3.638,2.953,3,-.704);for(let i=0;i<23;i++)grass(s*R(28.969,31.391),R(4.224,6.264),R(.782,1.383),i%3===0,-.312)})
 }
 })
 summerOnly(()=>{
 const buoyZ=16.9
 for(let i=0;i<27;i++){
 let t=i*PI/26,x=30.5*cos(t),z=buoyZ+30*sin(t)
 oval(x,-.834,z,.318,.338,.318,red,10,6)
 pole(x,-.782,z,.327,.082,ivory,.311)
 if(i)tube([x,-.868,z],[30.5*cos((i-1)*PI/26),-.868,buoyZ+30*sin((i-1)*PI/26)],.021,white)
 }
 })
 for(let i=-2;i<3;i++)recliner(15.87+i*1.71,-3.526)
 })
 at(406,569,-.245,()=>{
 clear(0,0,10,7)
 spot('Остров Ближний',-3.39,-3.503,6.789,-10.143,-.073,'Берег','ext_island_day')
 link(-1.52,-4.105,'Вернуться к станции','Лодки на Ближний',3.1)
 skiff(1.36,-8.18,H)
 dress(410651,()=>{
 // The gravel and the tree bases follow the same shore function used by the player.
 const y=(x,z)=>{const [u,_,v]=xyz([x,0,z]);return ground(u,v)}
 for(let j=0;j<497;j++){
 let x=R(-4.6,13.57),z=R(-9.51,-4.23),h=y(x,z)
 if(h<-.913||h>-.04)continue
 let r=R(.033,.134)
 oval(x,h+.017,z,r,r*.472,r*.811,pick([0x9e7050,0xbd966d,0xf2cca1,0x887363,0x7b7467,0xe7c288]),6,3,-6)
 }
 for(let [x,z,a,k] of [[2.968,-4.275,-.179,.765],[4.062,-4.926,-.34,.663],[7.603,-4.843,.193,.862],[9.365,-4.915,-.163,.733],[5.594,-2.409,.097,.91]]){
 let h=y(x,z)
 obstacle(x,z,.244,.297,h,h+4.473)
 for(let j=0;j<7;j++){
 let f=j*.9*k,g=f+.9*k,r=.128-.011*j
 tube([x+f*a,h+f,z],[x+g*a,h+g,z],r,0xf1ead5,r-.011,8,-12,false)
 if(j%2)tube([x+g*a,h+g,z],[x+g*a+.75,h+g+1.11,z+.24],r*.591,0x554037,.017,6,-5,false)
 }
 for(let j=0;j<5;j++){
 let x1=x+6.3*k*a+1.042*sin(j*1.273),z1=z+.983*cos(j*1.273)
 crown(x1,h+5.64*k+R(-.651,.943),z1,R(2.491,4.281),R(2.411,3.904),pick([1,2,3,6]))
 }
 shrub(x,z,1.61,1.094,3,h)
 }
 for(let j=0;j<126;j++){
 let x=R(.772,11.149),z=R(-7.5,-4.133),h=y(x,z)
 if(h>-.176)grass(x,z,R(.371,.791),j%7===0,h)
 }
 })
 tree(-4.61,-.71,2,.86);tree(4.941,-.03,0,.871)
 for(let i=0;i<32;i++){
 let x=R(1.66,4.72),z=R(.34,3.32)
 grass(x,z,.416)
 oval(x,.19,z,.035,.057,.035,red,6,4)
 }
 })
 at(613,599,.19,()=>{
 clear(0,0,12,9)
 spot('Остров Длинный',0,-.04,-1.5,-8,-.043,'Берег')
 link(0,-1.29,'Вернуться к станции','Лодки на Длинный',3.144)
 skiff(.742,-12.21,H)
 })
 // World metres. Keep the whole viaduct beyond both islands and the playable
 // shoreline (z <= 293). Only visual meshes, no decks, destinations or links.
 named('Мост',()=>detail(()=>local(270,875,-.10,distantRailway),horizonLOD))
}
function distantRailway(){
 const span=48,deckY=9,west=-6,east=12
 const mid=(west+east)*span/2,length=(east-west)*span
 box(mid,deckY-1,0,length,2,7,0x687988,-20)
 for(let i=west;i<=east;i++){
 const x=i*span
 box(x,2,0,4,11,6,0x88969a,-20)
 box(x,6.5,0,7,1,6,0x718392,-20)
 box(x,deckY+4,2,1.16,8,1.16,0x38465a,-20)
 }
 box(mid,deckY+7.6,2,length,1.1,1.1,0x808c99,-20)
 // The right of the beach view opens onto water just before the Long Island trees.
 for(let i=0;i<4;i++){
 const x=-184+24*i
 box(x,deckY+2.35,0,23.5,4.1,3.4,0x255a54,-20)
 box(x,deckY+.42,0,23.7,.84,3.6,0x192737,-20)
 box(x,deckY+4.65,0,23.6,.57,3.6,0x657580,-20)
 for(let j=-5;j<=5;j++)box(x+1.86*j,deckY+2.94,-1.77,1.36,1.52,.16,0x142638,-21)
 }
 // Low embankments close the spans on the distant shores.
 for(const x of [west*span-24,east*span+24])oval(x,-3,0,102,13,49,0x526f61,16,6,-22)
}
function shoreSide(){station();beach()}

