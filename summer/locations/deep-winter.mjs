export function winter(change,offline){
 change(",-3.05,0,5.142,0,-.116,city?",",city?.212:-3.05,0,5.142,0,city?-.17:-.116,city?")
 change("-4.771,4.927,-.124,8.117,.124","-7.344,4.53,-.984,8.432,.139")
 change(".543,-.695,.161,-5.91,-.081",".146,-.433,-.26,-5.91,-.015")
 change("1.039,-5.641,.88,-9.243,-.115","1.039,-5.641,.946,-9.243,-.126")
 change("2.823,-1.076,0,-4.137,-.061","2.822,-.91,.544,-4.267,-.127")
 change("0,-2.166,0,1.016,-.081","-.348,-2.414,.143,1.237,-.079")
 change("-33.36,5.454,-20.471,-3.852,.122","-25.109,6.844,-21.03,-11.824,.146")
 change('city?0x6b4e3e:0xc8b49f','city?0x906c58:0xc8b49f')
 change('local(-3.332,.731,.792,()=>{','local(-3.332,.731,1.22,()=>{')
 // A line of snow along the roof edge, folded metal timetable and
 // a backlit shopfront on the other side of the zebra crossing.
 change('bench(.398,-.264,0,3.132);winterStop()',`bench(.398,-.264,0,3.132);winterStop()
 box(0,3.084,1.343,6.038,.074,.211,0xbcd4e4)
 for(let i=0;i<69;i++){
 const x=-2.91+.084*i,h=.039+.043*(1+cos(x*14.46))
 tube([x,3.063,1.41],[x,3.01-h,1.429],.024,0xc9dbec,.003,4,0,false)
 }
 box(1.686,3.234,1.173,1.883,.543,.123,0xe3ad48)
 box(1.686,3.485,1.189,1.964,.077,.205,0xe6f0ff)
 for(let i=0;i<3;i++)box(2.018,3.138+.082*i,1.242,.41,.036,.026,0x916845)
 `)
 change('for(let i=0;i<6;i++){\n let x=-27.939',`dress(110221,()=>{
 // Keep the entire crosswalk open, including the edges of both lanes.
 car(-31.26,-2.18,H,0x723b43)
 car(-20.318,2.126,-H,0x414961)
 for(let x of [-34.07,-21.28,-14.321]){
 const z=-7.44+R(-.873,.557)
 tube([x,0,z],[x-.16,4.856,z-.211],.18,0x394969,.096,7,-12)
 obstacle(x,z,.34,.336)
 for(let i=0;i<7;i++){
 const a=i*2.38,end=[x+cos(a)*2.14,R(4.8,7.68),z+sin(a)*2.08]
 tube([x-.101,3.232,z-.144],end,.071,0x38404f,.021,5)
 crown(end[0],end[1],end[2],2.777,2.724,14,.844)
 }
 }
 for(let j=0;j<3;j++){
 let y=6.38+.221*j
 ribbon([[-36,y,-6.2],[-26,y-.338,-6.284],[-16,y,-6.145]],.023,ink,4)
 }
 },0)
 for(let i=0;i<6;i++){
 let x=-27.939`)
 change('box(0,4.237,.861,6.331,.23,2.161,0x456079)',`box(0,4.237,.861,6.331,.23,2.161,0x456079)
 for(let j=0;j<4;j++){
 const x=-2.226+1.482*j
 box(x,2.025,.307,1.468,3.842,.098,0x525572)
 board(x,2.131,.362,1.323,3.271,0xc78257,-9)
 box(x+.492,1.617,.391,.033,.532,.049,0x655347)
 }
 for(let s of [-1,1]){
 box(s*5.456,4.252,.123,4.39,.149,.332,0x6f7b9e)
 box(s*5.456,4.366,.123,4.512,.071,.37,0xd8e5ef)
 }
 for(let j=0;j<12;j++)box((j-5.5)*.412,4.093,1.551,.082,.047,.082,0xe3cc84,-9)
 `)
 // Wall clock, stacked books and the blue desk lamp share the same room
 // frame as the original computer. The glazing and route remain clear.
 change('bedroomDetails()\n for(let i=0;i<4;i++){bookcase',`bedroomDetails()
 dress(701,()=>{
 for(let j=0;j<5;j++){
 const x=-2.522-.108*(j%3)
 box(x,.574+j*.293,-3.911,.48,.059,.309,0x765346,-2)
 for(let i=0;i<4;i++)box(x+R(-.07,.07),.623+j*.293+.043*i,-3.888,.284,.04,.19,pick([0x605074,0x704253,0x346676,0xab7c64]))
 }
 for(let j=0;j<3;j++)box(-2.827,1.661+j*.246,-2.723,.329,.212,.496,0x736054,-2)
 for(let k=0;k<2;k++)paperStack(-1.641+.256*k,.859,-5.282,5)
 clockFace(2.126,2.573,-6.132,.214)
 box(.11,2.835,-5.927,4.552,.066,.076,0x44415d)
 for(let s of [-1,1])for(let j=0;j<13;j++){
 const p=s*((s===1?1.494:1.048)+.028*j)
 box(p,1.834,-5.979+.031*cos(j*2),.039,1.956,.042,tone(0x4a5989,.86+.17*cos(j*2.2)))
 }
 })
 for(let i=0;i<4;i++){bookcase`)
 change('fluorescent(0,-1.553,a)',`fluorescent(0,-1.553,a)
 box(-2.212,1.527,-1.363,.144,1.078,1.264,0x544631,-2)
 box(-2.131,1.53,-1.364,.047,.989,1.172,0x93815b,-2)
 for(let k=0;k<3;k++)for(let j=0;j<3;j++)box(-2.101,1.844-k*.291,-1.681+j*.32,.03,.247,.236,(k+j)%2?0xdbcea5:0xbfd1dc)
 box(0,2.551,-3.334,.561,.226,.052,ink)
 box(0,2.541,-3.302,.383,.037,.036,0xb78553,-9)
 `)
 if(offline)return
 change(' gl_FragColor=vec4(result,1.);',tone+'\n gl_FragColor=vec4(result,1.);')
}
const tone=`
if(winter){
 vec2 p=vP.xz;
 float glitter=smoothstep(.45,.76,a.g*.38+b.r*.39+c.b*.23);
 float snow=1.-smoothstep(.02,.33,vP.y);
 float stop=1.-smoothstep(5.,14.,length(p-vec2(-.06,8.21)));
 float street=1.-smoothstep(12.,23.,length(p-vec2(-25.,-4.)));
 vec3 paint=result;
 if(vP.y<11.){
 if(p.y>11.7&&p.y<15.7&&p.x>7.566&&p.x<12.763&&!emit){
 float floorEdge=1.-smoothstep(.15,1.6,vP.y);
 paint=paint*vec3(.836,.842,.87)+vec3(.052,.023,.004)*(1.-floorEdge);
 }
 if(leaf)paint=paint*vec3(.81,.796,.881)+vec3(.084,.118,.124)*glitter;
 if(vP.y<.33){
 float tracks=1.-smoothstep(.02,.251,abs(abs(abs(p.y)-2.121)-.698));
 paint*=vec3(.813,.826,.914)*(.88+.176*glitter);
 paint-=snow*tracks*.127;
 paint+=vec3(.271,.213,.193)*street*glitter;
 }
 float shop=1.-smoothstep(-11.9,-3.17,p.y);
 if(emit)paint=mix(paint,paint*vec3(1.,.83,.79),street*.82*shop);
 paint+=vec3(.243,.145,.123)*street*exp(-.046*dot(p-vec2(-24.,-9.6),p-vec2(-24.,-9.6)));
 if(p.y>4.8&&!leaf&&!emit)paint+=vec3(.146,.121,.094)*stop*(.27+.66*glitter);
 }
 if(abs(p.y-1.959)<1.243&&abs(p.x+.323)<5.99&&vP.y>.87&&vP.y<3.15){
 float slit=smoothstep(.19,.714,cos((p.x+.63*p.y+vP.y*.8)*5.43));
 float shaft=smoothstep(1.4,4.65,p.x);
 paint*=vec3(1.16,.98,.91);
 paint+=vec3(.066,.183,.262)*shaft*(.31+slit);
 if(vP.y<.939)paint+=vec3(.231,.214,.24)*slit*shaft;
 }
 if(vP.y>25.24&&vP.y<28.59&&p.x>7.61&&p.x<18.58&&p.y>11.72&&p.y<18.56){
 float stripe=1.-smoothstep(.02,1.53,abs(vP.x-12.714-.61*(vP.y-26.831)));
 vec3 warm=vec3(.354,.213,.118)*stripe*exp(-.45*length(vP-vec3(12.28,26.39,16.685)));
 paint=paint*vec3(.63,.714,.788)+warm;
 paint+=vec3(.011,.072,.155)*exp(-length(vP-vec3(14.03,26.84,17.41)));
 }
 if(cameraPosition.y>20.&&p.y>23.){
 float band=smoothstep(25.,61.,p.y);
 paint=mix(paint,vec3(.779,.703,.817),band*.33);
 paint+=vec3(.079,.062,.082)*glitter*band;
 }
 result=paint;
}`
