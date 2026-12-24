// A shallow, walkable amphitheatre and a shaded path opening into a light shaft.
// Keep existing tree positions, path widths, and the random stream of the camp.
export function extra(change,offline){
 change("-.465,6.92,.67,-2.348,.107","-.465,6.92,.67,-2.348,.015")
 change('let y=baseGround(x,z)',`let y=baseGround(x,z)
 if(x>51&&x<71&&z>169&&z<182){
 const dx=x-60.44
 const rim=easeBank((z-169.1-.54*abs(dx))/2.7)*easeBank((180.13-z+.15*dx)/4.35)
 y+=rim*easeBank((9.2-abs(dx))/3.05)*(1.35+.16*cos(x*1.57)+.13*sin(z*1.72))
 }`)
 change('function refinedPatch(x,z){','function refinedPatch(x,z){\n if(x>49&&x<72&&z>167&&z<183)return true')
 // Keep the rough stone and deadwood at the bank, outside the patch of light.
 change('for(let j=0;j<24;j++)oval(R(-1.25,1.21),.09,R(-.65,.65),.181,.166,.126,0x786257,6,4)',`for(let j=0;j<24;j++){
 const x=R(-1.25,1.21)-1.75,z=R(-.65,.65)-1.26
 oval(x,groundHere(x,z),z,.181,.166,.126,0x786257,6,4)
 }`)
 change('tree(x,z,0,1.391)','tree(x,z,0,1.391,groundHere(x,z))')
 change('let p=[x+.466*u,.296,z+.486*v]',`let p=[x+.466*u,groundHere(x+.466*u,z+.486*v)+.296,z+.486*v]`)
 change('tube([x,.813,z],p,.201','tube([x,groundHere(x,z)+.813,z],p,.201')
 change('tube(p,[x+u,-.076,z+v],.159','tube(p,[x+u,groundHere(x+u,z+v)-.076,z+v],.159')
 change('oval(x,.027,z,r,r*.733','const h=groundHere(x,z)\n oval(x,h-.041,z,r,r*.733')
 change('oval(x,r*.43,z+.067,r*.683','oval(x,h+r*.39,z+.067,r*.683')
 change('if(i%5===0)fern(x+.093,z+.162,R(.683,1.131))',`if(i%5===0)local(x,z,0,()=>fern(.093,.162,R(.683,1.131)),h)`)
 change('for(let i=0;i<57;i++)grass(s*R(2.322,6.516),R(-6.21,3.363),R(.454,1.187),i%3===0)',`for(let i=0;i<57;i++){
 const u=s*R(2.322,6.516),v=R(-6.21,3.363)
 grass(u,v,R(.454,1.187),i%3===0,groundHere(u,v))
 }`)
 change('oval(x,.02,z,.322,.068,.197,0x564334,7,4)','oval(x,groundHere(x,z-2.43),z-2.43,.322,.068,.197,0x564334,7,4)')
 change('tube([.672*sin(a),.108,.672*cos(a)],[.16*sin(a),.453,.16*cos(a)],.066,0x483d30,.068,8,-5)',`const u=1.92*sin(a),v=-2.42+.79*cos(a),h=groundHere(u,v)
 tube([u,h+.08,v],[u+.3,h+.07,v-.46],.069,0x483d30,.049,6,-5)`)
 // The pale birch in front of the opening becomes a dark, arching oak.
 change('let lean=R(-.051,.051)*high',`if(!layer&&hypot(p[0]-62,p[2]-168)<9){birch=false;col=0x69453d}
 let lean=R(-.051,.051)*high`)
 change('function forestEdges(){',oakwood+'\nfunction forestEdges(){')
 change(' keepFoliageOutside()',' if(!globalThis.skipTrees)named("Растительность",oakwood)\n keepFoliageOutside()')
 if(offline)return
 change(' gl_FragColor=vec4(result,1.);',illumination+'\n gl_FragColor=vec4(result,1.);')
}
const oakwood=`
function oakwood(){
 dress(831721,()=>{
 // A continuous strip of ridged bark follows the knots. The facets twist
 // slowly so neither a kink nor an open cut is visible from the trail.
 function limb(points,col,sides=7){
 let prev=null,tangent
 for(let i=0;i<points.length;i++){
 const p=points[i],axis=unit(sub(points[min(points.length-1,i+1)],points[max(0,i-1)]))
 const b=unit(cross(axis,tangent||[0,0,1]))
 tangent=unit(cross(b,axis))
 let ring=[]
 for(let j=0;j<sides;j++){
 const a=TAU*j/sides+i*.182,r=p[3]*(1+.094*cos(j*2.41+i*.49))
 ring.push(add(p,add(mul(tangent,r*cos(a)),mul(b,r*sin(a)))))
 }
 if(prev)for(let j=0;j<sides;j++){
 const k=(j+1)%sides
 face(prev[j],prev[k],ring[k],ring[j],tone(col,.96+.14*sin(j*2.3+i*.28)),-5)
 }
 prev=ring
 }
 }
 function oak(x,z,r,lean,low,extra){
 const h=groundHere(x,z),[u,,v]=xyz([x,0,z])
 if(extra){
 obstacle(x,z,r*1.82,r*1.82,h,h+4.6)
 trees.push([u,v])
 }
 const bark=pick([0x66453d,0x745340,0x62463e])
 local(x,z,0,()=>{
 const k=lean*r
 const stem=[[0,-.24,0,r*1.67],[k*.05,.43,0,r*1.19],[k*.36,low*.62,-.15,r],[k,low,.15,r*.87],[k*1.05,low+.85,.25,r*.77],[k*.54,low+2.61,.48,r*.51],[k*1.44,low+4.55,.4,r*.22]]
 limb(stem,bark,10)
 detail(()=>{
 for(let j=0;j<5;j++){
 const ridge=stem.map(([x,y,z,w],i)=>{
 const angle=1.26*j+.55*sin(i*.8+j)
 return [x+.91*w*cos(angle),y,z+.91*w*sin(angle),w*(.23-.023*i)]
 })
 limb(ridge,j%2?0x44342c:0x705543,4)
 }
 },1)
 for(let i=0;i<8;i++){
 const a=i*2.4,d=r*R(2.95,5.17),tx=cos(a)*d,tz=sin(a)*d
 const root=(m,bend,offset,t)=>{let x=m*tx-bend*tz,z=m*tz+bend*tx;return [x,groundHere(x,z)-h+offset,z,r*t]}
 limb([[.25*k,1.5*r,0,r*.53],root(.32,.04,.65*r,.54),root(.53,-.045,.4*r,.34),root(.83,-.08,.09,.22),root(1,.03,-.08,.05)],i%3?bark:0x69523c,5)
 }
 for(let i=0;i<4;i++){
 let a=1.6*i+R(-.45,.45),tx=cos(a)*R(1.77,3.47),tz=sin(a)*R(1.94,3.65),y=low+i*.54
 if(z> -5&&i===0)y+=1.61
 let tip=[k+tx,y+R(1.36,2.23),tz,.042]
 limb([[k*.87,y,.14,r*.6],[k+tx*.43,y+.57,tz*.35,r*.44],[k+tx*.74,y+.76,tz*.76,r*.29],tip],bark,6)
 for(let j=0;j<3;j++)bough(tip[0]+R(-.95,.95),tip[1]+R(-.32,.92),tip[2]+R(-.86,.86),R(2.6,4.3),R(1.87,2.84),pick([1,2,5,6]),R(.72,.98))
 }
 },h)
 }
 let p=places[51]
 local(p.x,p.z,p.yaw,()=>{
 oak(-4.84,-4.94,.43,1.7,2.28,true)
 oak(-5.84,-9.16,.54,-.84,2.42,false)
 oak(2.15,-9.27,.54,-.92,2.29,true)
 oak(7.31,-10.86,.69,-1.02,2.37,false)
 // A long, forked branch forms the lip over the foreground; keep headroom.
 limb([[-4.36,1.91,-4.94,.271],[-3.29,2.51,-4.86,.148],[-2.54,2.84,-4.67,.117],[-1.47,2.92,-4.58,.062],[-.43,3.43,-4.78,.017]],0x504239)
 limb([[-2.58,2.84,-4.67,.093],[-1.74,3.37,-4.65,.065],[-.15,3.58,-4.41,.027]],0x514033,5)
 for(let j=0;j<10;j++)bough(-4+j*.62,R(3.97,4.85),R(-5.41,-4.37),R(1.8,3.25),R(1.21,1.97),pick([2,5,6]),.74)
 // Exposed roots on an eroded bank surround a small gap between trees.
 for(let j=0;j<18;j++){
 const x=R(-3.6,3.6),z=R(-10.53,-8.04),w=R(.28,1.15),h=groundHere(x,z)
 oval(x,h-.18,z,w,.39*w,.61*w,0x887469,7,3,-6)
 oval(x,h+.05*w,z+.067,w*.94,.225*w,.61*w,0x88904e,7,3,-1)
 }
 for(let s of [-1,1]){
 for(let j=0;j<7;j++){
 const x=s*R(1.09,5.41),z=R(-9.39,-8.76)
 const path=[]
 for(let k=0;k<5;k++){
 let a=x-s*k*.37+R(-.16,.16),b=z+k*.52
 path.push([a,groundHere(a,b)+.12-k*.054,b,.167-.034*k])
 }
 limb(path,0x67503c,5)
 }
 }
 })
 p=places[49]
 local(p.x,p.z,p.yaw,()=>{
 oak(-2.38,-4.31,.293,-.91,2.52,true)
 oak(3.11,-5.15,.357,.72,2.56,true)
 oak(3.64,-5.15,.232,2.24,2.49,true)
 for(let side of [-1,1]){
 for(let j=0;j<18;j++){
 const x=side*R(2.15,3.95),z=R(-13.73,side===1?-6.15:-2.84),y=groundHere(x,z)
 const w=R(1.42,2.68),h=R(1.29,3.61)
 bough(x,y+h*.48,z,w,h,pick([1,2,3,5]),R(.75,1.02))
 if(j%2===0)bough(x+R(-.4,.4),y+h,z,w*.88,h*.72,pick([1,3,5]),.83)
 }
 for(let j=0;j<16;j++)grass(side*R(1.22,1.87),-2-j*.63,R(.44,.85))
 }
 for(let j=0;j<11;j++)bough(R(-1.57,3.52),R(3.87,4.67),R(-6.83,-4.55),R(1.52,2.96),R(1.08,2.44),pick([1,3,6]),R(.73,.97))
 for(let i=0;i<14;i++){
 const x=R(-3.18,-1.58),z=R(-6.9,-2.55)
 bough(x,R(.57,1.71),z,R(1.41,2.48),R(1.1,2.5),pick([1,3,5,6]),.9)
 }
 for(let j=0;j<7;j++){
 let x=j*.84-2,z=R(-24.1,-22.4)
 bough(x,groundHere(x,z)+1.21,z,3.6,3.72,pick([1,3,6]),1.12)
 }
 })
 p.yaw-=.132
 },0)
}
`
const illumination=`
if(!winter&&!below&&!indoor&&!emit&&cameraPosition.x<97.&&cameraPosition.z>140.&&cameraPosition.z<201.){
 float nearGrove=1.-smoothstep(15.,24.,length(cameraPosition.xz-vec2(64.,174.)));
 float closePath=1.-smoothstep(3.,9.1,length(cameraPosition.xz-vec2(71.622,173.052)));
 float closeGlade=1.-smoothstep(6.8,11.6,length(cameraPosition.xz-vec2(60.44,180.61)));
 vec2 pathPosition=vP.xz-vec2(71.622,173.052);
 vec2 lane=vec2(dot(pathPosition,vec2(.5882,-.8087)),dot(pathPosition,vec2(-.8087,-.5882)));
 float pathMask=(1.-smoothstep(7.,13.,length((lane-vec2(0.,6.))*vec2(1.84,.76))))*nearGrove;
 vec2 d=vP.xz-vec2(60.44,177.61);
 float clearing=(1.-smoothstep(7.4,11.6,length(d)))*nearGrove*(1.-closePath*pathMask);
 if(pathMask+clearing>.01){
 float low=1.-smoothstep(.35,2.6,vP.y);
 float textureLight=smoothstep(.31,.67,.41*b.g+.34*c.g+.25*a.r);
 if(pathMask>.0){
 float sunPatch=smoothstep(4.,10.7,lane.y)*(1.-smoothstep(11.,19.,lane.y))*(1.-smoothstep(.4,4.5,abs(lane.x+.24)));
 vec3 firefly=mix(mix(vec3(.74,.89,.51),vec3(.99,.65,.36),evening),vec3(.34,.89,.93),night);
 vec3 muted=result*vec3(.64,.78,.63)+vec3(.008,.034,.015);
 if(id==-17.)muted*=vec3(.62,.76,.84);
 muted+=firefly*sunPatch*(.21+.4*textureLight);
 if(leaf)muted+=firefly*.153*textureLight;
 if(id==-5.)muted=muted*.57+firefly*.19*max(.0,n.x)*textureLight+vec3(.037,.017,.007);
 muted*=.57+.5*smoothstep(1.8,8.6,lane.y);
 muted+=vec3(.009,.011,.046);
 if(leaf)muted+=firefly*.085*textureLight;
 muted*=.71+.35*textureLight;
 result=mix(result,muted,pathMask);
 }
 if(clearing>.0){
 float pool=1.-smoothstep(.49,3.81,length((d-vec2(.16,1.65))*vec2(1.,1.24)));
 float band=1.-smoothstep(.17,1.1,abs(d.y+2.37+.21*d.x));
 vec3 sunlight=mix(mix(vec3(.95,.81,.22),vec3(.99,.72,.47),evening),vec3(.36,.88,.61),night);
 vec3 tint=mix(mix(vec3(.091,.098,.163),vec3(.21,.137,.28),evening),vec3(.067,.083,.17),night);
 vec3 paint=result*vec3(.66-.38*evening,.56,.73)+tint*.65;
 paint*=.34+.62*smoothstep(2.7,7.8,length(d-vec2(-.42,6.9)))+.09*textureLight;
 paint+=sunlight*low*((.42+.21*evening)*pool+.25*band)*(.57+.72*textureLight);
 paint+=sunlight*low*smoothstep(.42,.87,vP.y)*textureLight*.39;
 paint+=vec3(.036,.068,.14)*evening*(1.-pool);
 paint+=vec3(.08,.016,.053)*night*textureLight;
 if(vP.y<.46)paint*=.89+.11*smoothstep(1.2,3.4,d.y);
 if(id==-5.||id==-6.){
 float bark=clamp(n.x*.61-n.z*.41+.24,.0,1.);
 float onBank=smoothstep(1.7,3.24,-d.y);
 paint*=.57+.5*onBank;
 paint+=mix(sunlight,vec3(.47,.71,1.),.44)*(.13+.48*textureLight)*bark*(.28+onBank);
 paint+=onBank*vec3(.28,.19,.32)*night*textureLight;
 paint+=vec3(.036,.057,.077)*textureLight;
 }
 result=mix(result,paint,clearing);
 }
 }
 if(closePath+closeGlade>.0){
 vec3 fog=mix(mix(vec3(.56,.81,.94),vec3(.96,.76,.83),evening),vec3(.21,.49,.69),night);
 vec3 opening=mix(mix(vec3(.72,.89,.62),vec3(1.,.74,.41),evening),vec3(.28,.78,.95),night);
 result=mix(result,fog,smoothstep(9.,17.,dist)*.81*closeGlade);
 result=mix(result,opening,smoothstep(8.,20.,dist)*.72*closePath);
 if(night<.99&&abs(closePath-closeGlade)>.01){
 vec3 ray=-V/dist;
 vec3 anchor=closeGlade>closePath?vec3(60.81,1.86,177.33):vec3(65.51,2.31,168.66);
 vec3 across=closeGlade>closePath?vec3(.993,0.,.122):vec3(.588,0.,-.809);
 vec3 normal=cross(across,vec3(0.,1.,0.));
 float denom=dot(ray,normal);
 if(abs(denom)>.17){
 float t=dot(anchor-cameraPosition,normal)/denom;
 vec3 hit=cameraPosition+t*ray-anchor;
 float h=dot(hit,across)-hit.y*.58;
 float visibility=smoothstep(.0,2.,t)*smoothstep(.0,1.8,dist-t)*(1.-smoothstep(1.65,3.82,abs(hit.y)));
 float rays=.56*exp(-9.*h*h)+.27*exp(-51.*(h-.47)*(h-.47))+.43*exp(-5.*(h+2.58)*(h+2.58))+.24*exp(-34.*(h-2.46)*(h-2.46));
 result+=mix(vec3(.31,.33,.34),vec3(.23,.17,.21),evening)*rays*visibility*abs(closePath-closeGlade)*(1.-night);
 }
 }
 }
}
`
