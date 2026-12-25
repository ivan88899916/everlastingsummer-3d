const campBenches=[],campLamps=[]
function bench(x,z,a=0,len=2){
 local(x,z,a,()=>{
 if(!layer)campBenches.push(rect(0,0,len,.52))
 obstacle(0,0,len,.52)
 both(s=>{
 let u=(len/2-.18)*s
 ribbon([[u,.015,.34],[u,.41,.24],[u,.44,-.19],[u,.07,-.34]],.039,ink)
 tube([u,.36,-.2],[u,.91,-.41],.035,iron)
 })
 for(let j=0;j<5;j++)box(0,.472,j*.109-.213,len,.048,.096,tone(0xbf793b,R(.86,1.13)),-2)
 for(let j=0;j<4;j++)box(0,.55+j*.114,-.27-j*.043,len,.101,.052,tone(0xde9c50,R(.89,1.08)),-2)
 })
}
function lamp(x,z,h=3.75){
 local(x,z,0,()=>{
 if(!layer)campLamps.push([...xyz([0,0,0]),h])
 pole(0,0,0,.115,.22,ink,.086);pole(0,.15,0,.06,h-.16,iron,.036)
 pole(0,h-.19,0,.079,.18,brass,.16,6)
 pole(0,h,0,.139,.32,0xffefb0,.196,6,-9);pole(0,h+.32,0,.28,.155,ink,.036,6)
 for(let i=0;i<6;i++){let a=i*PI/3;tube([.145*sin(a),h,.145*cos(a)],[.205*sin(a),h+.32,.205*cos(a)],.014,ink,.014,4)}
 pole(0,h+.46,0,.04,.097,iron,.008);obstacle(0,0,.14,.14);glow(0,h+.17,0,5)
 })
}
function flag(x,z,h,col,dx=-1,danceColor){
 pole(x,0,z,.068,h,0xdadde0,.036);oval(x,h,z,.065,.076,.065,brass)
 function cloth(color){
 for(let j=0;j<18;j++){
 const p=(i,o)=>[x+dx*i*.117,h-.125-i*.015+.094*sin(i*.36)-o*(1-i*.022),z+.15*sin(i*.48+o*.29)]
 face(p(j,0),p(j,1),p(j+1,1),p(j+1,0),color,-10)
 }
 }
 // Day and dusk face west. On both dance backgrounds the bunting is
 // reversed and flies to the right. The ordinary night has bare poles.
 if(!danceColor)return cloth(col)
 storyGroup(-6,()=>cloth(col))
 storyGroup(6,()=>{dx=-dx;cloth(danceColor)})
}
function sculpture(man,s){
 // Stone pioneers and the bronze monument share anatomical landmarks, not silhouettes.
 const girl=!man&&s<0
 if(!man)s=-1 // The salute is made with the right hand on both sides of the arch.
 const c=man?0x566a61:0xe6e3cf,light=tone(c,1.108),dark=tone(c,man?.676:.791),shade=tone(c,man?.541:.649)
 const V=(x,y,z)=>[x*s,y,z],rod=(a,b,r,t=r,k=c)=>tube(V(...a),V(...b),r,k,t,10)
 const ball=(x,y,z,w,h,d,k=c)=>oval(x*s,y,z,w,h,d,k,12,8)
 function skin(rows,col=c,n=14,fold=0){
 const pt=(r,i)=>{
 let [y,w,d,x=0,z=0]=r,t=i*TAU/n
 let f=1+fold*sin(t*7+.731*y)
 return V(x+w*f*sin(t),y,z+d*f*cos(t))
 }
 for(let i=0;i<n;i++)for(let j=1;j<rows.length;j++){
 let a=pt(rows[j-1],i),b=pt(rows[j-1],i+1),u=pt(rows[j],i),v=pt(rows[j],i+1)
 if(s<0)face(b,a,u,v,col)
 else face(a,b,v,u,col)
 }
 for(let j of [0,rows.length-1]){
 const [y,w,d,x=0,z=0]=rows[j]
 for(let i=0;i<n;i++)face(pt(rows[j],i),pt(rows[j],i+1),V(x,y,z),null,col)
 }
 }
 // A series of normal sections avoids gaps at bent elbows and at the cuffs.
 function limb(points,col=c,n=12){
 let prev
 for(let i=0;i<points.length;i++){
 let p=points[i],a=points[max(i-1,0)],b=points[min(points.length-1,i+1)]
 let t=unit(sub(b.slice(0,3),a.slice(0,3))),u=unit(cross(t,[0,0,1])),v=cross(u,t)
 let run=[]
 for(let j=0;j<n;j++){
 let r=j*TAU/n,o=add(p.slice(0,3),add(mul(u,p[3]*cos(r)),mul(v,(p[4]||p[3])*sin(r))))
 run.push(V(...o))
 }
 for(let j=0;j<n;j++){
 const k=(j+1)%n
 if(prev)face(prev[j],prev[k],run[k],run[j],col)
 if(i===0||i===points.length-1)face(run[j],run[k],V(...p),null,col)
 }
 prev=run
 }
 }
 for(let k of [-1,1]){
 let f=k*(man?.148:girl?.143:.135),z=man?.036*k:k*.094
 skin([[0,.077,.151,f,z+.058],[.019,.079,.155,f,z+.058],[.033,.075,.15,f,z+.059]],shade)
 skin([[.028,.077,.15,f,z+.057],[.058,.075,.148,f,z+.054],[.078,.071,.135,f,z+.043],[.105,.062,.074,f,z+.012],[.119,.059,.065,f,z]],c)
 for(let j=0;j<4;j++)rod([f-.042,.102-j*.004,z+.067+j*.017],[f+.042,.102-j*.004,z+.067+j*.017],.004,.004,dark)
 if(girl){
 skin([[.096,.054,.052,f,z],[.167,.047,.051,f*.96,z*.93],[.224,.052,.059,f*.931,z*.832],[.347,.074,.079,f*.84,z*.676-.012],[.409,.067,.073,f*.803,z*.538],[.468,.061,.065,f*.762,z*.437+.023],[.495,.064,.07,f*.75,z*.425+.033],[.578,.077,.087,f*.703,z*.309],[.811,.099,.111,k*.092,0]])
 skin([[.098,.059,.06,f,z],[.223,.059,.064,f*.931,z*.83],[.228,.061,.066,f*.931,z*.83]],light)
 }else{
 let r=man?.096:.09
 skin([[.087,r,.101,f,z],[.115,r+.014,.107,f,z+.008],[.151,r-.004,.101,f,z],[.193,r+.006,.1,f*.971,z*.888],[.416,r-.014,.088,f*.82,z*.547],[.472,r-.011,.088,k*.116,z*.473+.024],[.505,r-.009,.098,k*.112,z*.451+.028],[.539,r-.004,.104,k*.109,z*.407+.021],[.686,r+.009,.113,k*.103,z*.141+.007],[.834,r+.017,.126,k*.092,0],[.983,r+.006,.116,k*.086,0]],c,14,.027)
 const q=[[f,.126,z+.109],[f*.82,.419,z*.511+.088],[k*.108,.498,z*.426+.124],[k*.093,.804,.131]]
 for(let i=1;i<q.length;i++)rod(q[i-1],q[i],.004,.004,light)
 }
 }
 if(girl)skin([[.619,.241,.206],[.639,.242,.205],[.679,.233,.19],[.776,.222,.16],[.874,.208,.135],[.973,.171,.115],[1.041,.158,.11]],c,32,.044)
 else skin([[.826,.197,.132],[.907,.203,.139],[1.051,.173,.123]],c,18)
 skin([[1.355,.112,.081],[1.498,.071,.071],[1.56,.069,.066,0,.012],[1.611,.082,.07,0,.023]],c)
 if(man){
 skin([[.858,.229,.161],[.893,.226,.158],[.974,.215,.153],[1.113,.191,.151],[1.244,.204,.158],[1.371,.236,.143],[1.444,.225,.113],[1.471,.147,.099],[1.487,.094,.087]],c,20,.019)
 both(k=>{
 face(V(.183*k,1.441,.089),V(.129*k,1.382,.138),V(0,1.175,.168),V(.071*k,1.47,.139),dark)
 face(V(.147*k,1.377,.138),V(.124*k,1.309,.158),V(.006,1.175,.166),null,light)
 rod([.075*k,1.471,.117],[0,1.179,.171],.008,.011,light)
 rod([.092*k,1.039,.151],[.181*k,1.053,.104],.009,.011,dark)
 })
 face(V(-.088,1.451,.137),V(.092,1.451,.137),V(0,1.196,.176),null,light)
 rod([0,1.432,.151],[0,1.217,.173],.023,.014,shade)
 rod([.013,.876,.166],[.013,1.201,.163],.005,.006,dark)
 for(let i=0;i<3;i++)ball(-.011,1.159-.092*i,.163,.013,.013,.009,light)
 }else{
 skin([[.962,.173,.119],[.999,.17,.118],[1.022,.183,.132],[1.071,.167,.125],[1.149,.176,.124],[1.249,.201,.137],[1.326,.206,.144],[1.402,.226,.105],[1.441,.17,.092],[1.472,.101,.081]],c,20,.026)
 skin([[.954,.178,.122],[.976,.182,.121],[.997,.175,.121]],dark)
 box(0,.977,.123,.068,.041,.018,light)
 rod([0,1.011,.13],[0,1.355,.148],.005,.006,dark)
 both(k=>{
 face(V(k*.137,1.442,.068),V(k*.051,1.357,.144),V(k*.081,1.451,.107),null,light)
 rod([k*.089,1.456,.079],[k*.062,1.395,.127],.024,.023,dark)
 rod([k*.062,1.395,.127],[0,1.327,.147],.024,.019,dark)
 face(V(k*.012,1.322,.166),V(k*.064,1.194,.148),V(k*.014,1.226,.151),null,shade)
 rod([k*.117,1.05,.092],[k*.153,1.151,.084],.007,.003,light)
 })
 ball(0,1.331,.152,.023,.027,.021,dark)
 }
 // Jaw, brow, hairline and saluting hand are all independent of the viewing direction.
 skin([[1.505,.039,.032,0,.077],[1.517,.061,.062,0,.064],[1.545,.082,.081,0,.048],[1.585,.093,.096,0,.04],[1.632,.096,.101,0,.031],[1.686,.103,.104,0,.021],[1.72,.085,.089,0,.019],[1.748,.033,.044,0,.013]],c,18)
 ball(0,1.677,-.017,.114,.114,.119,dark)
 for(let i=0;i<10;i++){
 let a=(i-4.5)*.323,x=.088*sin(a),y=1.707+.013*sin(i*.725),z=.087*cos(a)+.022
 ball(x,y,z,.026,.049,.027,dark)
 }
 if(girl){
 ball(0,1.582,-.082,.119,.119,.067,dark)
 for(let k of [-1,1]){
 ball(.112*k,1.645,-.071,.049,.064,.053,light)
 ball(.114*k,1.612,-.067,.036,.029,.046,dark)
 for(let i=0;i<6;i++)ball(k*(.116+.005*cos(i*PI)+.017*i),1.597-i*.031,-.094-i*.004,.028,.038,.027,dark)
 rod([k*.199,1.455,-.114],[k*.224,1.433,-.135],.023,.006,light)
 }
 }else if(!man){
 skin([[1.688,.117,.127,0,.011],[1.717,.124,.132,0,.009],[1.754,.116,.121,0,.006],[1.79,.049,.082,0,.019],[1.802,.003,.008,0,.019]],c,18)
 ball(0,1.686,.116,.114,.014,.066,dark)
 }
 both(k=>{
 ball(k*.093,1.603,.014,.02,.036,.019)
 rod([k*.017,1.646,.133],[k*.078,1.647,.098],.009,.005,dark)
 rod([k*.019,1.625,.134],[k*.044,1.629,.128],.005,.005,shade)
 rod([k*.044,1.629,.128],[k*.068,1.629,.112],.005,.003,shade)
 ball(k*.043,1.622,.125,.008,.007,.006,dark)
 rod([k*.021,1.613,.129],[k*.054,1.618,.124],.003,.003,light)
 if(man){
 hoop(s*k*.047,1.622,.148,.039,.005,ink,16)
 rod([k*.083,1.626,.14],[k*.109,1.632,.019],.004,.004,shade)
 }
 })
 if(man)rod([-.009,1.627,.149],[.009,1.627,.149],.005,.005,shade)
 rod([0,1.639,.126],[0,1.587,.154],.008,.016)
 ball(0,1.586,.151,.018,.012,.013)
 rod([-.026,1.558,.134],[.026,1.558,.134],.003,.003,shade)
 ball(0,1.55,.133,.021,.006,.004,light)
 for(let k of [-1,1]){
 const raised=k===1,start=[k*.184,1.38,.002],m=raised?[.304,1.317,.033]:[-.242,1.298,.015]
 const elbow=raised?man?[.337,1.199,.135]:[.438,1.401,.132]:[-.266,1.119,.013]
 const wrist=raised?(man?[.172,1.544,.217]:[.188,1.658,.219]):[-.276,.923,.065]
 const at=(a,b,v,w,d=w)=>[...add(mul(a,1-v),mul(b,v)),w,d]
 if(raised&&!man)m.splice(0,3,.331,1.409,.051)
 limb([[...start,.066,.104],[...m,.082,.081],at(m,elbow,.56,.068),[...elbow,.056],at(elbow,wrist,.237,.069),at(elbow,wrist,.684,.048),[...wrist,man?.044:.032]],c)
 ball(...elbow,.057,.056,.057)
 if(!man){
 limb([[...start,.087,.098],at(start,m,.675,.098,.096),[...m,.091],at(m,elbow,.234,.085)],c)
 limb([at(m,elbow,.198,.086),at(m,elbow,.274,.089)],light)
 }else limb([at(elbow,wrist,.883,.048),at(elbow,wrist,.964,.047)],dark)
 if(raised){
 let palm=man?[.132,1.584,.191]:[.136,1.683,.179]
 limb([[...wrist,.041,.029],[...palm,.039,.021],at(wrist,palm,1.297,.035,.019)])
 for(let i=0;i<4;i++){
 let a=add(palm,man?[.009*(i-1),.012,-.01+.011*i]:[0,.011*(i-1),.008*i])
 let b=add(a,man?[-.025,.039+.004*sin(i),-.024]:[-.076-.005*sin(i),.017,-.021])
 rod(a,b,.009,.007)
 ball(...b,.007,.009,.007)
 }
 rod(wrist,add(palm,[.009,-.018,-.003]),.017,.011)
 }else{
 ball(-.272,.881,.062,.041,.062,.038)
 for(let i=0;i<4;i++)rod([-.283,.876,.035+.017*i],[-.271,.812+.005*abs(1-i),.032+.017*i],.011,.008)
 rod([-.267,.899,.091],[-.236,.851,.097],.016,.011)
 }
 }
}
function gateway(){
 at(246,283,-1.69,()=>{
 clear(0,2,16,15)
 spot('Ворота «Совёнка»',0,7.497,0,0,.186,'Лагерь','ext_camp_entrance_day')
 spot('Стоянка',-.21,4.672,3.163,17.211,.021,'Лагерь','ext_bus')
 let steel=0x435265
 both(s=>{
 let x=s*2.94
 box(x,1.87,0,.207,3.74,.235,0xdfd1af,-6);obstacle(x,0,.26,.32)
 box(x,3.76,0,.285,.076,.32,steel);pole(x,3.77,0,.046,1.36,steel)
 pole(x,5.07,0,.078,.28,brass,.002)
 local(s*4.212,1.085,-.079*s,()=>{
 solid(0,.65,0,1.21,1.3,1.21,0xe0d6b4,-6)
 box(0,1.328,0,1.3,.1,1.3,0xf7ebca,-6)
 for(let k=0;k<4;k++)local(0,0,k*H,()=>{
 box(0,.447,.615,.536,.51,.04,iron)
 for(let i=0;i<7;i++)box(0,.245+i*.066,.643,.488,.021,.038,0x899690)
 })
 local(0,0,0,()=>scaled(1.254,()=>sculpture(false,s)),1.39)
 })
 // hinged gates open into the camp
 let initial=s<0?.814:.431,full=1.466
 local(s*2.88,0,-s*full,()=>obstacle(-s*1.42,0,2.84,.13))
 const [gx,_,gz]=xyz([0,0,0])
 local(s*2.88,0,-s*initial,()=>{
 let X=-s*1.42
 hinge={x:gx,z:gz,u:ox,w:oz,angle:-s*(full-initial),v:0,radius:5.44}
 function upper(i){return 2.44+.88*(1-(1-i/18)**2)}
 function mid(i){return 1.17+.684*(1-(1-i/18)**2)}
 function p(i,y){return [-s*i*2.84/18,y,0]}
 for(let j=0;j<18;j++){
 face(p(j,mid(j)),p(j+1,mid(j+1)),p(j+1,upper(j+1)),p(j,upper(j)),j%2?0xa4ada0:0xaab3a2,-6)
 face(p(j,.12),p(j+1,.12),p(j+1,mid(j+1)),p(j,mid(j)),0xc5afa0,-6,[0,0,1,0,1,1,0,1])
 for(let f of [upper,mid])tube(p(j,f(j)),p(j+1,f(j+1)),.027,steel,.027,6,0,false)
 }
 for(let j=0;j<=18;j+=3){
 let q=-s*j*2.84/18
 pole(q,mid(j),0,.023,upper(j)-mid(j)+.29,steel)
 pole(q,upper(j)+.27,0,.045,.14,steel,.001)
 }
 for(let y of [.116,.72,2.19])box(X,y,0,2.84,.046,.06,steel)
 board(X+.014,.99,.034,2.128,.417,0x31373e,s<0?55:56)
 board(X,1.016,.041,2.128,.417,white,s<0?55:56)
 hinge=null
 })
 for(let j=0;j<5;j++){
 let X=(5.235+4.55*j)*s
 solid(X,1.07,0,4.552,2.14,.36,0xc38a64,-4)
 box(X,2.167,0,4.59,.115,.53,iron)
 box(X+s*2.16,1.17,0,.34,2.34,.47,0xd7ad82,-4)
 ribbon([[X-2.27,2.22,0],[X,2.79,0],[X+2.27,2.22,0]],.026,iron)
 for(let k=-5;k<6;k++)pole(X+k*.41,2.22,0,.018,.55-.098*abs(k),iron)
 if(j<2)for(let k=0;k<9;k++){let x=X+R(-2,2);board(x,R(1.9,2.42),.31,R(.3,.86),R(.68,2.19),white,5)}
 }
 for(let i=0;i<20;i++){let u=R(3.1,7.2);grass(s*u,R(1.56,3.69),R(.59,1.45))}
 tree(s*8.119,-1.55,0,.821);tree(s*9.76,2.89,2,.817);shrub(s*6.71,.7,3.16,2.83,3)
 })
 for(let j=0;j<36;j++){
 let Q=i=>[2.94*cos(i*PI/36),3.82+2.32*sin(i*PI/36),0]
 tube(Q(j),Q(j+1),.043,steel,.043,8,0,false)
 }
 for(let i=-7;i<=7;i++){let x=i*.375;pole(x,4.29,0,.014,2.32*sqrt(1-(x/2.94)**2)-.47,steel)}
 box(0,4.28,0,5.79,.038,.04,steel)
 board(0,4.919,.055,3.816,1.11,0xbed0f5,54)
 local(0,0,PI,()=>board(0,4.922,.055,3.72,1.12,white,54))
 local(-4.859,1.918,.223,()=>{
 pole(0,0,0,.047,4.168,iron);obstacle(0,0,.16,.16)
 box(0,2.971,0,.794,1.179,.07,ivory);board(0,2.967,.085,.757,1.132,white,16)
 board(0,4.168,.082,1.08,1.067,white,17)
 })
 for(let x of [-9.1,10.6]){pole(x,0,3,.158,6.8,0x76675e,.11,10,-5);box(x,6.49,3,.15,.12,1.46,ink)}
 for(let j=0;j<4;j++){
 let arr=[];for(let i=0;i<=24;i++)arr.push([-9.1+i*19.7/24,6.818-.455*sin(i*PI/24),.32+j*.252])
 ribbon(arr,.009,0x617277,4)
 }
 })
}
function square(){
 at(546,232,-.176,()=>{
 spot('Площадь',-2.382,18.623,-1.197,0,.137,'Лагерь','ext_square_day')
 spot('Памятник Генде',-2.9,7,0,0,.235)
 flat(0,.095,0,10.4,9.5,0x91ae52,-1)
 walk(0,0,10.41,9.51,.095)
 walk(0,-3.7,1.58,1.24,.207)
 for(let i=-1;i<=1;i++)obstacle(i*3.4,-2.64,.129,.129)
 dress(32023,()=>{squareSpeaker();promenadeBeds();danceSet()},0)
 for(let s of [-1,1]){box(s*5.2,.148,0,.16,.18,9.6,0xdbc5a0);box(0,.148,s*4.75,10.55,.18,.16,0xdbc5a0)}
 solid(0,.29,0,2.01,.46,2,0x797966,-6)
 solid(0,.94,0,1.55,1.08,1.58,0x676958,-6)
 for(let i=0;i<3;i++)box(0,1.45+.089*i,0,1.734-i*.095,.09,1.738-i*.095,0x929583,-6)
 box(0,.971,.806,1.23,.65,.066,0x434739);board(0,.972,.846,1.118,.339,white,57)
 // double life size bronze
 scaled(2.872,()=>local(0,0,-.11,()=>sculpture(true,1)),1.68)
 for(let i=0;i<3;i++)flag((i-1)*3.4,-2.64,12.837,[0xe53632,0xf5cc44,0x518c46][i],-1,[0x608137,0xe4c62e,0xd33523][i])
 both(s=>{
 for(let i=0;i<6;i++){
 let z=-3+i*7.46
 tree(s*11.55,z,0,1.157)
 if(i===5)bench(s*7.053,31.946,PI,2.4);else bench(s*9.53,z+2.65,-s*H,2.4)
 if(i%2===0)lamp(s*9.69,z-.87,4.27)
 for(let j=0;j<9;j++)grass(s*R(10.73,12.52),z+R(-3,3),R(.45,1.05))
 }
 })
 box(0,.13,-3.7,1.58,.12,1.24,ink)
 for(let i=0;i<12;i++)box(0,.198,-4.26+i*.1,1.56,.036,.039,iron)
 link(0,-3.7,'Спуститься под площадь','Решётка под площадью')
 spot('За памятником',1.355,-5.103,0,-3.136,-.462)
 })
}
function scaled(k,fn,dy=0){
 let old=face
 face=function(a,b,c,d,...rest){let f=p=>[p[0]*k,p[1]*k+dy,p[2]*k];old(f(a),f(b),f(c),d&&f(d),...rest)}
 fn();face=old
}


// Day 1, line 767: the public-address speaker is attached to a lamppost.
function squareSpeaker(){
 local(-9.69,11.05,1.126,()=>{
 const metal=0x676f69
 for(let y of [3.029,3.37]){
 pole(0,y,0,.083,.049,iron)
 beam([0,y,0],[0,3.192,.29],.036,.038,iron)
 }
 const p=t=>[0,3.323-.231*t,.148+t]
 tube(p(-.105),p(.153),.117,metal,.084,12,-6)
 tube(p(.149),p(.442),.069,0xa3a59a,.231,16,-6,false)
 tube(p(.448),p(.493),.247,0xb9bcad,.251,16,-6,false)
 tube(p(.16),p(.492),.057,0x434f57,.235,16,-6,false)
 tube(p(.163),p(.307),.043,0xc3c4af,.063)
 tube([0,3.374,.169],[0,3.512,.043],.012,ink)
 tube([0,3.512,.043],[0,4.026,.052],.008,ink)
 })
}
// The late-evening equipment is only present during the day-three dance.
// Its collision outlines are kept separate from the ordinary summer export.
const danceSolids=[]
function danceActive(){return typeof party!=='undefined'&&party}
function danceSet(){
 const wood=0x935d39,metal=0x68776f
 function footprint(x,z,w,d,h){
 danceSolids.push({...rect(x,z,w,d),layer,b:0,h})
 }
 storyGroup(6,()=>local(0,3.476,.017,()=>{
 both(s=>{
 local(s*2.375,.988,s*.183,()=>{
 footprint(0,0,.959,.644,1.319)
 box(0,.608,0,.955,1.02,.634,0x483937,-2)
 box(0,.609,.324,.874,.941,.03,0x212431)
 for(let h of [.107,1.119])box(0,h,0,.99,.066,.674,wood,-2)
 for(let k of [-1,1])box(k*.452,.622,.329,.043,.981,.023,metal)
 for(let [y,r] of [[.487,.304],[.929,.108]]){
 hoop(0,y,.351,r,.014,iron,19)
 tube([0,y,.357],[0,y,.316],r-.018,0x2e353e,.114,20,-6,false)
 tube([0,y,.314],[0,y,.35],.084,ink,.042,12)
 }
 for(let j=-6;j<=6;j++){
 box(j*.063,.606,.38,.004,.921,.006,0x53655d)
 box(0,.61+j*.069,.38,.835,.004,.006,0x53655d)
 }
 box(0,.873,-.329,.284,.146,.019,ink)
 both(i=>tube([.047*i,.871,-.349],[.047*i,.871,-.319],.023,i<0?red:iron))
 })
 for(let q of [-1,1])box(s*1.133,.544,q*.361,.079,.913,.085,metal)
 })
 footprint(0,0,2.485,.954,1.341)
 box(0,.978,0,2.482,.121,.951,wood,-2)
 box(0,.548,0,1.442,.807,.716,0x564039,-2)
 for(let z of [-.372,.372]){
 box(0,.599,z,1.293,.408,.043,0x333b3d)
 for(let j=-5;j<=5;j++)box(j*.107,.598,z*1.07,.048,.188,.011,0x7f857c)
 }
 both(s=>{
 box(.774*s,1.109,.003,.868,.143,.671,0x584533,-2)
 box(.774*s,1.184,.004,.837,.026,.624,0xb4b3a3)
 pole(.702*s,1.199,.004,.291,.023,0x252632,.292,28)
 pole(.702*s,1.223,.004,.093,.007,s>0?red:brass,.092,18)
 pole(.702*s,1.23,.004,.009,.037,ivory)
 tube([1.088*s,1.274,-.194],[.84*s,1.238,.133],.013,iron)
 box(1.081*s,1.237,-.193,.086,.092,.082,metal)
 for(let j=0;j<3;j++)box(1.036*s+j*.039*s,1.209,.214,.025,.025,.055,ivory)
 })
 box(0,1.079,0,.605,.076,.655,0x36413f)
 for(let j=-3;j<=3;j++){
 let x=j*.069
 box(x,1.12,-.064,.011,.011,.332,ink)
 box(x,1.134,-.132+.133*sin(4*j),.048,.031,.052,pick([red,ivory,iron]))
 pole(x,1.111,.2,.021,.049,0xdac999)
 }
 for(let i=0;i<2;i++){
 const s=i?1:-1
 for(let j=0;j<11;j++){
 let p=k=>[s*(1.108+k*.129),.112+.016*cos(k*.94),.014+.488*sin(k*.37)]
 tube(p(j),p(j+1),.009,ink,.009,5,-6,false)
 }
 }
 },0))
}
function promenadeBeds(){
 both(s=>{
 local(s*8.342,35.349,0,()=>{
 let p=(j,k,y)=>[k*5.249*cos(j*TAU/28),y,k*2.511*sin(j*TAU/28)]
 for(let j=0;j<28;j++){
 face([0,.153,0],p(j+1,1,.153),p(j,1,.153),null,0x89b64a,-1)
 beam(p(j,1,.117),p(j+1,1,.117),.132,.193,0xd1bfa4,-6)
 }
 detail(()=>{
 for(let i=0;i<73;i++){
 let [x,y,z]=p(i*.837+R(0,1),R(.68,.968),.141)
 grass(x,z,R(.249,.591),i%4===0,y)
 }
 },2)
 })
 for(let [z,j] of [[1.23,0],[16.683,1],[30.675,2]]){
 let x=s*9.53
 if(j===1)continue
 local(x,z,0,()=>{
 pole(0,0,0,.156,.077,0x454746)
 pole(0,.081,0,.192,.502,0x426259,.238,10,-6)
 pole(0,.563,0,.247,.038,iron,.25,10)
 pole(0,.603,0,.217,.013,0x1e2831,.218,10)
 for(let i=0;i<10;i++){
 const a=TAU*i/10
 tube([.196*cos(a),.118,.196*sin(a)],[.238*cos(a),.561,.238*sin(a)],.009,brass,.008,4)
 }
 obstacle(0,0,.408,.408,0,.614)
 })
 }
 })
}
