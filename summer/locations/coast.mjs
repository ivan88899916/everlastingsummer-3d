// Shoreline and landing stages. All geometry, including the new observation
// deck, is built irrespective of the camera. Local lengths are in metres.
export function coast(change,offline){
 // Join the west jetty to a short return behind the tied dinghies.
 change("spot('Лодочная станция',-13.323,7.298,-5.861,-3.174,.028",`dress(51846,()=>{
 // Life ring station mounted outside the railing of the long gangway.
 pole(-1.761,.11,11.37,.046,2.257,iron)
 box(-1.783,1.764,11.37,.092,1.106,1.054,0x85a9af,-2)
 both(s=>{
 hoop(-1.884+s*.226,1.754,11.37,.348,.078,0xb94f33,20,2)
 both(t=>box(-1.884+s*.226,1.754+t*.349,11.37,.184,.165,.152,ivory))
 })
 pier(-13.125,8.54,1.674,1.85,.11,0xb19777)
 pier(-10.117,10.454,7.69,2.021,.11,0xb19777)
 span([-12.59,3.017],[-9.883,9.743],d=>pier(0,0,1.329,d,.142,0xcbaa7d))
 for(let s of [-1,1]){
 const x=-10.118+s*3.631
 pole(x,.123,11.293,.081,.811,0x677880)
 pole(x,.886,11.293,.099,.057,ivory)
 }
 for(let y of [.53,.918])beam([-13.749,y,11.293],[-6.487,y,11.293],.06,.05,iron)
 obstacle(-10.118,11.293,7.36,.078,.11,.959)
 },0)
 spot('Лодочная станция',-10.512,10.803,-6.31,-3.067,.081`)
 change('const z=4.396+1.617*i','const z=4.396+1.54*i')
 change('skiff(-8.564,z,H-.019*i','skiff(-7.503+.65*i,z,H-.119-.036*i')
 change('ribbon([[-10.17,-.41,z-.223],[-11.311,-.436,z-.424],[-12.377,.24,z-.666]],.018,0x926d42)','ribbon([[-9.555+.65*i,-.38,z-.247],[-10.53+.64*i,-.449,z-.237],[-11.596+.64*i,.18,z-.276]],.018,0x926d42)')
 change('flag(-8.241,-3.098,5.829,red)',`pole(-8.241,.38,-3.098,.04,5.547,ivory)
 for(let i=0;i<8;i++){
 const pennant=(k,j)=>[-8.241-.127*k,5.81-.064*k-j*(1-k*.125)*.615,-3.098+.08*sin(k*.61)]
 face(pennant(i,0),pennant(i,1),pennant(i+1,1),pennant(i+1,0),0x456787,-10)
 }
 // Painted lower skirt, interrupted at the steps. Low enough to protect
 // the view through the windows from both sides of the landing.
 both(s=>{
 for(let j=0;j<5;j++){
 const x=s*(2.508+j*1.71)
 box(x,.091,-1.563,1.68,.433,.091,0x9bbec0,-2)
 box(x-.81,.111,-1.49,.093,.463,.079,0x355e74)
 }
 box(s*6.241,.331,-1.54,9.091,.061,.165,0x345770)
 })
 for(let x of [-7.631,-5.37,-3.063,3.063,5.37,7.631]){
 box(x,1.359,-3.037,1.294,.142,.18,0xb9d6dc)
 box(x,3.341,-3.045,1.291,.086,.157,ivory)
 }
 pole(-1.186,4.186,-6.733,.172,.642,0xb6a37c)
 pole(-1.186,4.786,-6.733,.248,.126,0x6a786e)`)
 change('hoop(x,-.213,1.622,.392,.085,ink,20)','hoop(x,-.276,1.622,.291,.061,ink,16)')
 change('0xbf894a){','0xac8160){')
 change('0xc69360)','0xbaa37a)')
 change('0x8fbfcd,rise:.946','0x76acc0,rise:.946')
 change('0,-11.429,0,-20,-.094','0,-11.563,-.254,-20,-.074')
 change('12.95,-6.759,15.64,-6.2,-.398','12.97,-6.73,15.64,-6.09,-.513')
 change('-13.02,-6.82,-15.64,-6.2,-.398','-13.02,-6.82,-15.64,-6.09,-.513')
 // Lower the waterline on the near wing of the cove. The beach tree
 // keeps its rooted trunk and the viaduct stays beyond both islands.
 change('20.883,-2.884,22.257,18.18,-.062','20.86,-1.14,22.31,18,.003')
 change('const bay=hypot((u-21.14)/11.9,(v-10.81)/8.9)','const bay=hypot((u-22.41)/10.95,(v-11.19)/8.29)')
 change('const tip=hypot((u-32.25)/5.92,(v-12.56)/6.54)',`const tip=hypot((u-32.25)/5.7,(v-12.56)/6.13)
 y+=.165*easeBank((u-18)/8)*easeBank((34-u)/6)*easeBank((v-1)/4)*easeBank((11-v)/3)`)
 change('const buoyZ=16.9','const buoyZ=17.4')
 change('oval(x,-.834,z,.318,.338,.318,red,10,6)','oval(x,-.863,z,.174,.194,.174,red,8,4)')
 change('pole(x,-.782,z,.327,.082,ivory,.311)','pole(x,-.843,z,.176,.055,ivory,.172)')
 change('if(shoreTree)high=6.63','if(shoreTree)high=6.49')
 change('tree(31.43,13.41,0,.833,coveY(31.43,13.41),false,true)',`tree(31.43,13.41,0,.833,coveY(31.43,13.41),false,true)
 dress(16752,()=>{
 for(let i=0;i<6;i++){
 const x=R(29.16,30.11),z=R(10.924,13.977)
 shrub(x,z,R(1.227,2.276),R(.516,1.118),pick([3,6]),coveY(x,z))
 }
 },1)`)
 // The little island is approached from its shingle beach, under
 // leaning birches. The two original saplings move inland, preserving
 // the scatter seed of all other trees.
 change('-3.39,-3.503,6.789,-10.143,-.073','-2.39,-4.31,8.475,-9.439,.136')
 change('skiff(1.36,-8.18,H)','skiff(-3.187,-8.09,H-.28)')
 change('const [X,Z]=moveAside(x,z)\n tree(X,Z,conifer',`let [X,Z]=moveAside(x,z)
 if(hypot(X-171.57,Z-230.39)<.1){X=177.06;Z=236.83}
 if(hypot(X-175.87,Z-231.68)<.1){X=179.21;Z=235.79}
 tree(X,Z,conifer`)
 change('function refinedPatch(x,z){','function refinedPatch(x,z){\n if(x>160&&x<187&&z>221&&z<237)return true')
 change('function ground(x,z){',`function shingle(x,z){
 if(x<162||x>187||z<221||z>237)return -2
 const u=(x-168.084)*.97014+(z-235.566)*.24256
 const v=(z-235.566)*.97014-(x-168.084)*.24256
 const lip=hypot((u-7.177-.414*sin(.63*v))/4.919,(v+7.35)/4.777)
 return min(-.073,-.066-.936*lip*lip)
 }
 function ground(x,z){`)
 change("if(islands(p.x/S,p.z/S)>0)","if(islands(p.x/S,p.z/S)>0||shingle(p.x,p.z)>-.91)")
 change('let y=baseGround(x,z)',`let y=baseGround(x,z)
 if(x>162&&x<187&&z>221&&z<237){
 const u=(x-168.084)*.97014+(z-235.566)*.24256
 const v=(z-235.566)*.97014-(x-168.084)*.24256
 const basin=hypot((u-1.154)/3.991,(v+8.021)/2.57)
 y=max(y-.516*(1-easeBank(basin)),shingle(x,z))
 }`)
 change('R(-4.6,13.57),z=R(-9.51,-4.23)','R(-2.6,13.57),z=R(-8.91,-4.87)')
 change('h<-.913||h>-.04','h<-.913||h>-.012')
 change('R(.033,.134)','R(.052,.166)')
 change('[[2.968,-4.275,-.179,.765],[4.062,-4.926,-.34,.663],[7.603,-4.843,.193,.862],[9.365,-4.915,-.163,.733],[5.594,-2.409,.097,.91]]','[[2.968,-3.376,-.179,.865],[4.602,-4.476,-.29,.821],[7.603,-4.413,.193,.862],[9.365,-5.72,-.163,.733],[5.594,-2.409,.097,.91]]')
 change('tube([x+f*a,h+f,z],[x+g*a,h+g,z],r,0xf1ead5,r-.011,8,-12,false)',`const lean=.23+.157*cos(2.8*x)
 tube([x+f*a,h+f,z-f*lean],[x+g*a,h+g,z-g*lean],r,0xf1ead5,r-.011,8,-12,false)`)
 change('if(j%2)tube([x+g*a,h+g,z],[x+g*a+.75,h+g+1.11,z+.24]','if(j%2)tube([x+g*a,h+g,z-g*lean],[x+g*a+.75,h+g+1.11,z+.24-(g+1)*lean]')
 change('z1=z+.983*cos(j*1.273)','z1=z-6.3*k*(.23+.157*cos(2.8*x))+.983*cos(j*1.273)')
 change('shrub(x,z,1.61,1.094,3,h)','shrub(x,z,1.09,.494,3,h)')
 change('tree(-4.61,-.71,2,.86)',`dress(65397,()=>{
 shrub(-7.328,-1.442,3.93,3.05,3,groundHere(-7.328,-1.442))
 for(let j=0;j<418;j++){
 const x=R(.8,10.8),z=R(-11.68,-5.073),h=groundHere(x,z)
 if(h<-.91||h>-.02)continue
 let r=R(.067,.177)
 oval(x,h+.023,z,r,r*.563,r*.719,pick([0xe6a77e,0xc48c61,0x976c52,0xae8156,0xe7c49d,0x914f30]),5,2,-6)
 }
 for(let j=0;j<17;j++){
 const x=R(4.02,9.899),z=R(-8.91,-6.11),h=groundHere(x,z)
 if(h>-.361)grass(x,z,R(.343,.655),false,h)
 }
 for(let [x,z] of [[10.3,-2.41],[14.45,.96],[9.728,1.233],[17.47,-3.34]]){
 const h=groundHere(x,z)
 obstacle(x,z,.282,.298,h,h+4.8)
 tube([x,h-.11,z],[x-.647,6.074,z-1.933],.148,0x9b8e75,.057,7,-12,false)
 for(let i=0;i<4;i++)crown(x-.6+sin(i*2.21)*1.5,5.77+R(-1,1),z-1.933+cos(i*2.34),3.947,3.549,pick([1,2,3,6]))
 }
 },0)
 tree(-4.61,-.71,2,.86)`)
 change("spot('Остров Длинный',0,-.04,-1.5,-8,-.043",`dress(6943,()=>{
 shrub(6.726,-1.763,3.861,2.685,3,groundHere(6.726,-1.763))
 for(let j=0;j<39;j++){
 const x=R(-7.3,7.2),z=R(-11.6,-8.23),h=groundHere(x,z),r=R(.064,.242)
 if(h>-.94)oval(x,h+.017,z,r,r*.451,r*.766,pick([0xb7a795,0x918377,0xb09d77]),6,3,-6)
 }
 for(let j=0;j<37;j++){
 const x=R(-5.1,-3.16),z=R(-8.64,-4.23)
 grass(x,z,R(.31,.77),j%6===0,groundHere(x,z))
 }
 },1)
 spot('Остров Длинный',.742,-1.08,-1.09,-8.45,-.061`)
 // The winding paths share the same width as before. Small stands of
 // fern, a fallen silver birch and a patch of rushes mark their edges.
 change('function inletTrail(){',`function inletTrail(){
 dress(73536,()=>{
 for(let i=0;i<11;i++){
 const x=R(-5.88,-3.84),z=R(-29.46,-28.913),y=coveY(x,z)
 local(x,z,R(0,TAU),()=>fern(0,0,R(.44,.93)),y)
 }
 for(let j=0;j<23;j++){
 const x=R(-9.28,-6.69),z=R(-29.5,-25.11)
 bankGrass(x,z,R(.55,.93),j%4===0)
 }
 },1)`)
 change('function wharfWood(){',`function wharfWood(){
 dress(3467,()=>{
 const log=(u,z)=>[u,groundHere(u,z)+.096,z]
 tube(log(5.819,55.717),log(3.041,58.331),.142,0xd0c9aa,.096,7,-12)
 for(let j=0;j<16;j++){
 const u=R(4.13,5.45),z=R(56.74,58.53),h=groundHere(u,z)
 local(u,z,0,()=>fern(0,0,R(.41,.88)),h)
 }
 },1)`)
 change('function reedsAndLilies(){',`function reedsAndLilies(){
 dress(5713,()=>{
 for(let i=0;i<16;i++){
 const a=.62+.014*i,[x,z]=poolPoint(a,.962+.01*sin(i))
 const h=R(.44,.938),dx=.077*sin(i),dz=.086*cos(i*.73)
 tube([x,-.972,z],[x+dx,h-.91,z+dz],.014,0x85924c,.008,3,0,false)
 tube([x+dx,h-.91,z+dz],[x+dx*1.21,h-.714,z+dz*1.21],.029,0x735028,.022,5)
 }
 },1)`)
 if(offline)return
 change('float zone=1.-smoothstep(31.,94.,length(cameraPosition.xz-vec2(317.,185.)));',`float zone=1.-smoothstep(31.,94.,length(cameraPosition.xz-vec2(317.,185.)));
 zone=max(zone,.81*(1.-smoothstep(17.,34.,length(cameraPosition.xz-vec2(213.,188.)))));`)
 change('if(epilogue)c=distantCity(c,v);',`if(epilogue)c=distantCity(c,v);
 if(!winter&&night>.0){
 float wharf=1.-smoothstep(12.,42.,length(cameraPosition.xz-vec2(217.,185.)));
 moon+=vec3(.046,.105,.221)*wharf*(.13+.87*cloud);
 }`)
 change(' gl_FragColor=vec4(result,1.);',lighting+'\n gl_FragColor=vec4(result,1.);')
}
const lighting=`
if(!winter&&!below){
 float noon=1.-night-evening;
 vec2 q=vP.xz;
 // The inlet. A shallow amber margin gives way to a slate blue shelf,
 // punctuated by white flecks on the crest of each incoming ripple.
 if(q.x>274.&&q.x<379.&&q.y>137.&&q.y<263.){
 vec2 coveLocal=mat2(.985754,-.168197,.168197,.985754)*(q-vec2(315.882,184.23));
 float coast=1.-smoothstep(34.,44.,abs(coveLocal.x));
 float pathLight=(1.-smoothstep(6.,14.,abs(coveLocal.x+7.)))*smoothstep(-39.,-32.,coveLocal.y)*(1.-smoothstep(-16.,-8.,coveLocal.y));
 if(pathLight>.0&&(id==-17.||leaf)){
 vec3 p=mix(vec3(.565,.411,.267),vec3(.264,.405,.249),float(leaf));
 result=mix(result,p*(.73+.61*key+brush),noon*pathLight*.36);
 }
 coast*=smoothstep(-11.,-2.,coveLocal.y)*(1.-smoothstep(39.,67.,coveLocal.y));
 if(coast>.0){
 vec3 shore=result;
 if(id==-8.){
 float rip=grit(vec2(q.x*.36,q.y*2.52)+vec2(.034,.179)*clock).r;
 float crest=smoothstep(.64,.787,rip+.136*col.r);
 float shallow=texture2D(canopy,(q*3.6+vec2(185.,91.))/vec2(2048.,1280.)).b;
 float lace=smoothstep(.51,.68,shallow+.164*(rip-.43));
 float wave=sin(3.83*coveLocal.y-.79*clock+4.24*rip+.536*coveLocal.x);
 float foam=smoothstep(.88,.997,wave)*smoothstep(.464,.86,shallow+.34*col.g);
 float shine=.06+.29*foam+.25*crest;
 shore*=vec3(.869,.867,.923)*(.91+.07*night);
 shore+=vec3(.035,.046,.065)*night;
 shore+=vec3(.89,.955,1.)*crest*(.54-.37*night);
 shore=mix(shore,vec3(.856,.69,.451)*(.72+.45*rip),.78*lace*noon);
 shore+=vec3(.86,.886,.934)*shine*(1.-.68*night);
 shore+=vec3(.16,.122,.081)*evening*(.28+.82*crest);
 }else if(id==-1.){
 float sandMask=1.-smoothstep(24.,30.,abs(coveLocal.x));
 vec3 sandColor=mix(vec3(.991,.866,.702),vec3(.902,.727,.495),.08+.73*smoothstep(.486,.723,b.r));
 float strip=smoothstep(-.84,-.572,vP.y+brush*.09);
 shore=mix(shore,sandColor*(.96+.123*strip+.064*brush),noon*sandMask*.922);
 shore+=vec3(.081,.12,.201)*night*sandMask;
 shore=mix(shore,vec3(.291,.271,.499),evening*sandMask*(.66-.24*strip));
 }else if(leaf){
 shore*=vec3(.981,.914,.863);
 shore+=vec3(.16,.119,.059)*noon*smoothstep(1.7,6.,vP.y);
 shore*=1.-.34*evening;
 }
 result=mix(result,shore,coast);
 }
 }
 // Landing stages, cabin and berth. Keep the new sunlit edge off the
 // interior walls and stop the blue reflection at the waterline.
 if(q.x>193.&&q.x<234.&&q.y>163.&&q.y<218.){
 vec2 station=vec2(212.796,188.784)-q;
 float mooring=1.-smoothstep(13.4,20.,length(station));
 if(mooring>.0&&!indoor&&!emit){
 vec3 dock=result;
 if(id==-8.){
 dock*=vec3(.686,.767,.814);
 dock+=vec3(.055,.119,.146)*night*exp(-.47*abs(station.x-.71));
 }else if(vP.y<.41){
 float wood=step(.018,vP.y);
 dock*=mix(vec3(1.11,1.183,1.209),vec3(1.076,1.056,1.114),wood);
 dock+=vec3(.061,.071,.088)*noon*(.47+.53*key);
 dock*=1.-.19*night;
 }else{
 float rim=smoothstep(3.02,3.6,vP.y);
 dock+=vec3(.217,.167,.118)*noon*rim;
 dock+=vec3(.045,.079,.119)*noon;
 dock+=vec3(.041,.078,.144)*night*rim;
 dock*=1.-noon*.38*(1.-rim)*smoothstep(1.68,2.41,vP.y);
 dock+=vec3(.029,.116,.251)*night*exp(-.75*abs(station.x));
 }
 result=mix(result,dock,mooring);
 }
 }
 // Both islands. A pale strip of rounded stone and roots surrounds
 // the near landing. The far bank keeps its cooler tree shadows.
 if(q.x>142.&&q.x<282.&&q.y>206.&&q.y<273.){
 float island=max(1.-smoothstep(14.,26.,length(q-vec2(171.,233.))),1.-smoothstep(12.,25.,length(q-vec2(253.,248.))));
 if(island>.0){
 vec3 paint=result;
 if(id==-8.){
 paint*=vec3(.598,.652,.625);
 paint+=vec3(.018,.029,.058)*night;
 }else if(id==-1.){
 float shingle=1.-smoothstep(-.351,.021,vP.y+brush*.44);
 float pebble=smoothstep(.51,.72,c.g+.275*brush);
 vec3 stone=mix(vec3(.994,.879,.71),vec3(.576,.446,.331),pebble);
 paint=mix(paint,stone*(.97+.081*key+.41*brush),noon*shingle*.96);
 paint+=vec3(.081,.092,.132)*night*shingle*(1.-pebble*.68);
 }else if(id==-6.)paint+=vec3(.236,.16,.081)*noon;
 else if(id==-12.){
 float stripe=smoothstep(.581,.671,grit(vec2(uv.x*.475,uv.y*2.93)).r);
 paint=paint*(1.-stripe*.66)+vec3(.091,.123,.08)*noon;
 }else if(leaf){
 paint+=vec3(.116,.136,.085)*noon*(.32+.53*key);
 paint*=1.-.132*(1.-smoothstep(.47,2.09,vP.y));
 }
 result=mix(result,paint,island);
 }
 }
 if(q.x>199.&&q.x<241.&&q.y>136.&&q.y<166.){
 float shade=1.-smoothstep(5.,11.,length(q-vec2(220.,150.)));
 if(id==-17.||id==-1.)result=mix(result,result*vec3(.679,.735,.77)+vec3(.093,.117,.101)*(.28+key),shade*noon);
 }
 if(q.x>23.&&q.x<89.&&q.y>24.&&q.y<74.&&id==-8.){
 float reflection=1.-smoothstep(15.,25.,length(q-vec2(56.18,48.11)));
 float shimmer=smoothstep(.69,.816,grit(vec2(q.x*.21,q.y*1.21)+vec2(.015,.036)*clock).b);
 result=mix(result,result*vec3(.84,.945,.916)+vec3(.097,.216,.187)*(.19+.61*shimmer),reflection);
 }
}
`
