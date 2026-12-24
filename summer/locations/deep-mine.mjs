// The gas-tight and timber doors retain their original hinges. Measurements
// here are in each room's own frame so the existing links remain reachable.
export function underground(change,offline){
 change('.661,-.963,2.399,-6.198,-.089','1.376,-1.782,2.834,-6.128,-.062')
 change('0,91.152,0,70,0,','-.166,90.567,.144,70,.036,')
 change('0,74.813,0,71,-.136','-.145,74.036,.161,71,-.123')
 change('.017,41.665,-.091,38.496,-.396','.017,42.935,-.04,38.496,-.244')
 change('-.616,1.847,-.556,-3.115,-.079','-.185,.454,-.443,-3.115,-.005')
 change('-2.129,.962,-3.813,.962,.292','-1.774,.962,-3.813,.962,.144')
 change('0,3.861,0,-2,-.094','-.022,2.578,.044,-2,-.012')
 change("0,-.166,0,-8,-.056,'Подземелье'","0,-1.105,.157,-8,-.064,'Подземелье'")
 change('0,3.849,0,0,-.112','.083,5.447,.082,0,-.068')
 change('-19.664,0,-24,-.3,-.124','-20.541,.17,-24,-.236,-.099')
 change('47.177,.012,52.004,0,-.038','46.856,.012,52.004,0,-.018')
 // Give each run of tubes a distinct height. The rolled rims match
 // the arches in the concrete rather than stopping below the handrail.
 change('1.437*s,.614+j*.249,-len/2],[1.437*s,.614+j*.249,len/2','1.437*s,.434+j*.666,-len/2],[1.437*s,.434+j*.666,len/2')
 change('1.444*s,.879,j,.182,.749,.074','1.444*s,1.102,j,.182,1.569,.074')
 change('1.437*s,.614+i*.249,a],[1.437*s,.614+i*.249,a+.093','1.437*s,.434+i*.666,a],[1.437*s,.434+i*.666,a+.093')
 change('pipeRun(l)',`pipeRun(l)
 dress(z+7711,()=>{
 for(let s of [-1,1]){
 for(let j=-2;j<3;j++){
 const v=j*4.273,h=R(1.639,1.791)
 ribbon([[s*1.342,1.81,v-1.93],[s*1.309,h,v-1.22],[s*1.327,h-.291,v-.387],[s*1.338,h+.012,v+.192],[s*1.363,1.866,v+.773]],.022,0x302b3c,4)
 }
 for(let j=0;j<4;j++){
 const v=R(-7.341,7.949),x=1.332*s
 tube([x,1.019,v],[x,1.193,v],.054,0x4d4850,.054,7)
 tube([x,1.107,v],[s*1.222,1.107,v],.034,0x9f896b,.034,7)
 local(s*1.218,v,-s*H,()=>wallWheel(0,1.107,0,.114,0x783d36))
 }
 }
 if(z===82)for(let i=0;i<6;i++)local(R(.431,1.085),R(3.07,5.231),R(-2,2),()=>flat(0,.014+.0006*i,0,R(.124,.173),.215,0xb7b6a7,-6))
 })
 `)
 change('glow(-1.314,1.831,-10.319,3.332)',`glow(-1.314,1.831,-10.319,2.339)
 // The emergency circuit is carried over the pressure door.
 ribbon([[-1.315,2.077,-10.742],[-1.315,2.568,-10.742],[1.342,2.568,-10.742],[1.342,1.842,-10.742]],.024,0x49434a)
 box(1.519,1.328,-9.971,.035,.691,.572,0x6a685e)
 for(let j=0;j<9;j++)box(1.498,1.132+j*.051,-9.976,.006,.012,.461,0x444353)`)
 // Worn locker vents, an emergency station and equipment for the lower
 // junctions. Isolate small stones so the rest of the mine is deterministic.
 change('dress(8463,radioStation)',`dress(8463,radioStation)
 dress(67119,()=>{
 for(let i=0;i<4;i++){
 let z=-4.722+i*1.534
 for(let j=0;j<5;j++)box(-3.491,1.867+j*.064,z,.022,.024,.686,0x594840)
 box(-3.477,1.124,z-.339,.057,.186,.044,0x846c5c)
 }
 box(3.397,2.45,-4.572,.166,.22,.422,0xc69f7c)
 box(3.298,2.45,-4.572,.034,.168,.323,0xcba47b,-9)
 for(let k=0;k<4;k++)box(3.273,2.391+k*.042,-4.572,.011,.007,.323,iron)
 })
 `)
 change('const plane=-3.982',`const plane=-3.982
 ribbon([[-1.717,3.026,-3.966],[-1.718,2.496,-3.967],[-1.744,2.365,-3.971]],.014,ink,4)
 hoop(-1.745,2.317,-3.967,.052,.014,ink,9)
 for(let i=0;i<4;i++){
 let x=-1.64+.527*i
 tube([x,.063,-3.007],[x,1.203,-3.007],.094,0x443b39,.094,7)
 }
 `)
 change('if(style===2&&layer===1){','if(style===2&&layer===1){\n beam([u*.051,s>0?1.146:.148,.187],[u*.94,s>0?2.261:1.074,.187],.113,.066,0xd4c2a4,-2)')
 change('function mine(){',`function brokenSleepers(){
 // Flint chips along the approach to the junctions catch the lamp light.
 for(let [x,z,a] of [[0,6,0],[0,2,0],[-22,0,H],[36,-34,0],[48,0,H]]){
 local(x,z,a,()=>{
 for(let s of [-1,1]){
 for(let i=0;i<58;i++){
 let u=R(.67,1.421)*s,v=R(-1.746,1.744),r=R(.022,.089)
 face([u-r,.013,v],[u,.026+r*.48,v+r],[u+r,.018,v],[u,.011,v-r],pick([0x926954,0x4c4450,0xae9f93,0x9d999b,0x4f4c45]),-6)
 }
 }
 })
 }
 for(let s of [-1,1])for(let y of [.296,.495,.923,1.381]){
 let x=s*1.058,z=-35.18
 tube([36+x,y,z],[36+x+.144*s,y,z+.463],.079,0x514444,.079,7,-5,false)
 }
}
function mine(){
 dress(7267,brokenSleepers)`)
 if(!offline)change('if(torch){',tone+'\n if(torch){')
}
const tone=`
if(below&&!emit){
 vec2 pos=vP.xz;
 float dust=smoothstep(.253,.861,a.r*.39+b.g*.468+c.r*.142);
 float foot=1.-smoothstep(.024,.36,vP.y);
 float power=lightsOn;
 vec3 paint=result;
 if(pos.y>33.){
 // Three descending patches of light and a line of moist concrete
 // describe the tunnel depth even when the far door is closed.
 if(pos.y>71.08||pos.y<57.8){
 float light=1.-smoothstep(1.2,6.8,abs(pos.y-71.2));
 float blue=smoothstep(73.,79.,pos.y);
 float ring=pow(.5+.5*cos((pos.y-82.)*1.471),6.);
 paint*=vec3(.49,.69,.81)+dust*.134;
 paint+=vec3(.013,.071,.123)*blue*(.35+ring)*power;
 float air=smoothstep(3.52,12.4,dist)*smoothstep(67.5,72.,pos.y);
 paint=mix(paint,vec3(.012,.169,.241),air*power*.87);
 float leak=smoothstep(.29,.78,.72*a.g+.28*c.b);
 float enamel=(1.-smoothstep(.68,1.026,abs(pos.x)))*step(.13,vP.y);
 paint+=vec3(.156,.228,.243)*(.34+.69*leak)*light*power*(.44+abs(n.z)*.69)*(1.-.82*enamel);
 if(pos.y>70.92&&pos.y<71.56){
 paint*=vec3(.67,.91,.94);
 paint+=vec3(.187,.236,.253)*power*(.11+col)*(.57+max(.0,n.y));
 if(id==0.&&col.r>col.g)paint.r+=.18*power;
 }
 if(pos.y<54.){
 float rim=1.-smoothstep(1.23,5.14,length(pos-vec2(-.27,39.36)));
 paint+=vec3(.126,.094,.188)*rim*power*(.51+.38*dust)*smoothstep(-.24,.02,vP.y);
 paint+=vec3(.069,.109,.173)*foot*rim*power*(.56+.62*dust)*smoothstep(-.24,.02,vP.y);
 paint=mix(paint,vec3(.031,.063,.123),power*.6*(1.-smoothstep(35.87,38.85,pos.y)));
 }
 }else{
 float right=smoothstep(.67,3.42,pos.x);
 paint=paint*vec3(.763,.783,.846)+vec3(.13,.092,.086)*power*right;
 float tile=(1.-smoothstep(.3,1.5,length(pos-vec2(1.74,60.823))))*foot;
 paint+=tile*vec3(.37,.301,.374)*power;
 }
 }else if(pos.y< -37.622&&pos.x>31.71){
 float grate=1.-smoothstep(32.74,34.19,pos.x);
 vec3 beam=(vP-vec3(35.73,1.68,-45.085))*vec3(.371,.563,.263);
 float shaft=1.-smoothstep(.61,1.1,length(beam));
 paint*=mix(vec3(.47,.55,.59),vec3(.67,.61,.624),grate);
 paint+=vec3(.198,.246,.198)*shaft*power*(.61+dust*.52)*(.27+.73*(1.-smoothstep(-45.677,-44.712,pos.y)));
 paint+=vec3(.164,.152,.133)*power*shaft*max(.0,n.y);
 paint+=vec3(.128,.128,.157)*grate*(1.-smoothstep(.028,.61,abs(pos.y+40.718)))*power*max(.03,n.y);
 }else{
 float spark=dust*dust*max(.0,n.y);
 float marker=exp(-.142*dot(pos-vec2(.6,2.85),pos-vec2(.6,2.85)));
 float halt=exp(-.246*dot(pos-vec2(-24.92,.718),pos-vec2(-24.92,.718)));
 float door=exp(-.119*dot(pos-vec2(36.,-37.41),pos-vec2(36.,-37.41)));
 float rail=1.-smoothstep(.009,.13,abs(abs(pos.x)-.517));
 float spotlight=exp(-.12*dot(pos-vec2(.18,6.23),pos-vec2(.18,6.23)));
 paint*=.522+.121*dust+.063*foot;
 paint+=vec3(.327,.235,.112)*marker*(foot+.147)*(.44+dust+rail*.37)*power;
 paint+=vec3(.154,.133,.104)*halt*power*(.29+.69*dust);
 paint+=vec3(.006,.042,.087)*power*smoothstep(3.,7.94,dist);
 float cone=1.-smoothstep(.134,2.423,length(vec2(pos.x-36.,vP.y-1.26)));
 paint+=vec3(.224,.267,.303)*door*power*cone;
 paint+=vec3(.139,.157,.211)*power*spotlight*(.23+spark);
 if(pos.x>45.&&abs(pos.y)<2.16){
 float vein=smoothstep(45.,50.36,pos.x);
 paint=mix(paint,paint*vec3(.92,1.32,1.03)+vec3(.101,.079,.023)*dust*power,vein);
 paint+=power*vec3(.21,.176,.153)*spark*vein;
 paint+=power*vec3(.094,.064,.094)*vein*(1.-smoothstep(51.,54.57,pos.x));
 }
 }
 // Keep the flashlight independent of the switchable mine lamps.
 result=paint;
}`
