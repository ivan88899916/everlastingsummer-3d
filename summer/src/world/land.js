// Height field and shoreline in the map's projection.
const shorePoints=[[-200,940],[128,736],[240,625],[309,529],[354,473],[432,447],[494,421],[573,418],[638,426],[691,437],[729,435],[795,445],[845,470],[869,498],[948,548],[1020,691],[1220,900]]
// The illustrated map describes the connections. A folded, wooded bank separates
// the beach from the sports road at eye level. v increases towards open water.
const cove={m:763,n:445,yaw:-.169,c:cos(-.169),s:sin(-.169)}
function inCove(fn){at(cove.m,cove.n,cove.yaw,fn)}
function coveUV(x,z){
 const dx=x-cove.m*S,dz=z-cove.n*S
 return [cove.c*dx-cove.s*dz,cove.s*dx+cove.c*dz]
}
function coveY(u,v){return ground(cove.m*S+cove.c*u+cove.s*v,cove.n*S-cove.s*u+cove.c*v)}
function easeBank(q){q=clamp(q);return q*q*(3-2*q)}
function inletLane(v){return -8.93+6.58*easeBank((v+32)/8.65)-10.61*easeBank((v+23.35)/9.8)+13.65*easeBank((v+13.55)/10.45)}
const inletPoints=Array.from({length:64},(_,i)=>[inletLane(-32+i*.5),-32+i*.5])
function inletDistance(u,v){
 let sq=144
 for(let i=max(0,floor((v+20)*2));i<min(64,(v+44)*2);i++){
 const p=inletPoints[i],a=u-p[0],b=v-p[1]
 sq=min(sq,a*a+b*b)
 }
 return sqrt(sq)
}
function bankRise(x,z,s){
 if(z<148||z>204||x<273||x>363||s<3)return 0
 const [u,v]=coveUV(x,z)
 if(v< -26.7||v>6||u< -39||u>45)return 0
 let wing=easeBank((abs(u)-21)/10),foot=-5.77+wing*11.71
 let slope=easeBank((v+26.7)/11.7)*easeBank((foot-v)/(foot+15))
 if(slope<=0)return 0
 let side=easeBank((u+39)/9)*easeBank((45-u)/12)*easeBank((s-3)/14)
 let top=2.7+(3.35+.68*sin(.361*u+.22*v)+.62*cos(.286*v-.102*u))*easeBank((inletDistance(u,v)-2.29)/6.54)
 return slope*top*side
}
function coveOffset(x){return 36*easeBank((x-675)/23)*easeBank((885-x)/52)}
function shore(x){
 for(let i=1;i<shorePoints.length;i++){
 let [u,v]=shorePoints[i-1],[a,b]=shorePoints[i]
 if(x<a)return mix(v,b,(x-u)/(a-u))+sin(x*.11)*1.65+sin(x*.32)*.38+coveOffset(x)
 }
 return 950
}
function islands(x,z){
 return max(1-hypot((x-408)/81,(z-577+(x-408)*.204+6*sin(x*.052))/21),1-hypot((x-624)/128,(z-619-(x-624)*.21+7*sin(x*.053))/39))
}
function ground(x,z){
 let y=baseGround(x,z)
 // A small crescent of water separates the sand from the tree on the left.
 // Use the same surface for the mesh, foam map and walking boundary.
 if(x>319&&x<359&&z>180&&z<215){
 const [u,v]=coveUV(x,z)
 const bay=hypot((u-21.14)/11.9,(v-10.81)/8.9)
 const tip=hypot((u-32.25)/5.92,(v-12.56)/6.54)
 y=max(y-1.39*(1-easeBank(bay)),-.25-.92*tip*tip)
 }
 if(x>49&&x<122&&z>213)return oldBank(x,z,y)
 if(!inPoolArea(x,z))return y
 const d=poolRadius(x,z)
 if(d>1.537)return y
 const rim=-.91+(d-1)*4.898
 const pond=clamp(rim,-2.646,.298)
 return mix(pond,y,easeBank((d-1.169)/.368))
}
function baseGround(x,z){
 let m=x/S,n=z/S,s=shore(m)-n,i=islands(m,n)
 let edge=max(s,i*22)
 const beach=clamp((m-673)/20)*clamp((873-m)/20)
 let border=clamp(max(43-n,n-480,195-m,m-951)/120)
 let hill=border*clamp((abs(n-258)-33)/48)*clamp((edge-15)/20)*clamp((hypot(m-166,n-595)-44)/36)*clamp((hypot(m-255,n-506)-65)/50)*clamp((abs(n-405)-27)/33)
 return bankRise(x,z,s)+parkRise(x,z)-1.9*(1-clamp((edge+5)/(10+beach*31)))+hill*(1.7+1.4*sin(x*.084)+1.1*cos(z*.1)+.7*cos(x*.26+z*.14))
}
function land(){
 for(let x=-52;x<514;x+=1.5)for(let z=-22;z<306;z+=1.5){
 let m=x/S,n=z/S,e=shore(m)-n,i=islands(m,n)
 if(e<-15&&i<-.55&&e+woodedPoint(x)/S< -15)continue
 let v=(x,z)=>[x,ground(x,z),z],u=x+1.5,t=z+1.5
 let k=.92+.066*sin(x*.4)*cos(z*.6)+.065*sin(z*.24+x*.1)
 let tint=tone(m<145||m>960?0x96cc58:0x94bd4d,k)
 if(refinedPatch(x,z)){
 // Preserve the coarse edge on boundary tiles to keep the two mesh densities watertight.
 let N=4,step=1.5/N
 function point(i,j){
 let a=x+i*step,b=z+j*step
 if(i===0&&!refinedPatch(x-1.5,z)||i===N&&!refinedPatch(u,z))return [a,mix(ground(a,z),ground(a,t),j/N),b]
 if(j===0&&!refinedPatch(x,z-1.5)||j===N&&!refinedPatch(x,t))return [a,mix(ground(x,b),ground(u,b),i/N),b]
 return v(a,b)
 }
 let row=Array.from({length:N+1},(_,i)=>point(i,0))
 for(let j=0;j<N;j++){
 const next=Array.from({length:N+1},(_,i)=>point(i,j+1))
 for(let i=0;i<N;i++)face(next[i],next[i+1],row[i+1],row[i],tint,-1)
 row=next
 }
 }else face(v(x,t),v(u,t),v(u,z),v(x,z),tint,-1)
 }
 flat(225,-.91,605,2350,990,0x408aa7,-8)
 // Keep the far shore behind the train without changing the vegetation seed.
 named('Дальний берег',()=>detail(()=>{
 for(let i=0;i<64;i++){
 let x=i*32-780,z=R(1000,1060)
 oval(x,-3,z,R(80,205),R(12,43)*(1-.79*easeBank((x+255)/270)),47,pick([0x57806d,0x4f8376,0x77a479]),9,5,-22)
 }
 },horizonLOD))
}
const pavedStreets=[]
function path(points,width=3.15,color=0xe4c99f,m=-3,curb=false){
 let p=points.map(([x,z])=>[x*S,z*S])
 const h=.025+paths.length*.00054
 let last
 for(let i=0;i<p.length;i++){
 const [x,z]=p[i],[u,v]=p[max(0,i-1)],[a,b]=p[min(i+1,p.length-1)]
 const w=width*(m===-1?1.472:1)
 const len=hypot(a-u,b-v),dx=(b-v)/len*w/2,dz=(u-a)/len*w/2
 const lr=[[-dx,-dz],[dx,dz]].map(([du,dv])=>[x+du,ground(x+du,z+dv)+h,z+dv])
 if(i){
 let dist=hypot(x-u,z-v),count=Math.ceil(dist/1.2)
 span([u,v],[x,z],d=>{
 const lane=rect(0,0,width+.35,d+.25)
 paths.push(lane)
 if(m===-3||m===-6)pavedStreets.push(lane)
 })
 let prev=last
 for(let j=1;j<=count;j++){
 let next=lr.map((q,k)=>{let [X,_,Z]=add(mul(last[k],1-j/count),mul(q,j/count));return [X,ground(X,Z)+h,Z]})
 face(prev[0],next[0],next[1],prev[1],color,m===-1?-17:m)
 if(curb)for(let k of [0,1]){beam(prev[k],next[k],.145,.139,0xe9d3ab,-6)}
 prev=next
 }
 }
 last=lr
 }
}
function roads(){
 path([[-122,257],[0,247],[57,237],[90,238],[147,262],[205,278],[240,282]],7.7,0x909896,-6)
 // Keep the pull-off on the far shoulder free of trees.
 at(207,264,-.176,()=>clear(0,0,14,7))
 at(200,281,-.14,()=>{flat(0,.018,0,29,23,0xbeb8a6,-6);clear(0,0,32,25)})
 path([[212,281],[247,283]],5.7,0xf5dcb0,-3,true)
 const avenue=[[247,283],[340,294],[398,301],[457,310],[509,322],[556,333],[653,346],[750,363]]
 for(let i=1;i<avenue.length;i++)opening(avenue[i-1],avenue[i],5.7)
 path([[750,363],[925,396],[1010,410],[1110,404],[1250,400]],5.7,0xf5dcb0,-3,true)
 path([[349,295],[383,399]],3.2)
 opening([399,301],[377,243],3.3)
 opening([377,243],[353,166],3.3)
 path([[456,310],[472,251]],2.6)
 opening([293,478],[369,429],4.1)
 opening([369,429],[458,369],4.1)
 opening([458,369],[512,335],4.1)
 path([[512,335],[550,334]],4.1)
 opening([520,335],[514,418],3.65)
 path([[520,334],[540,225],[544,197]],6.2)
 opening([555,330],[578,218],3.8)
 opening([578,218],[600,216],3.8)
 opening([600,216],[621,179],3.8)
 opening([621,179],[659,164],3.8)
 opening([659,164],[721,140],3.8)
 path([[614,177],[529,161],[452,147]],3.5)
 opening([591,215],[514,201],3.55)
 opening([514,201],[437,187],3.55)
 path([[580,136],[458,113]],3)
 // Seed the same forest clearing as before. The two real cross streets
 // turn at different houses on the original plan (see prepareGardens).
 opening([523,126],[509,203],3)
 opening([676,161],[665,120],4.2)
 opening([665,120],[651,88],4.2)
 opening([611,192],[667,221],2.65)
 opening([749,363],[761,287],2.75)
 opening([761,287],[776,260],2.75)
 opening([776,260],[790,247],2.75)
 // Link the access road to the trail. Extend its verge past the bend.
 span([755*S,364*S],[762*S,401*S],d=>clear(0,0,3.4,d+.25))
 opening([302,471],[283,493],2.5)
 opening([283,493],[254,521],2.5)
 opening([254,521],[229,551],2.5)
 opening([229,551],[212,584],2.5)
 opening([212,584],[206,611],2.5)
 opening([206,611],[179,615],2.5)
 path([[258,517],[239,493],[207,482],[185,450],[174,417],[145,399],[117,397],[91,370],[71,337],[65,292],[87,241]],2.35,0xc4a877,-1)
 path([[145,398],[119,428],[119,459],[148,475],[209,482]],1.6,0xc7af77,-1)
 opening([392,277],[420,281],2.5)
 opening([521,271],[458,261],2.1)
 opening([305,290],[281,313],2.55)
 opening([378,392],[434,371],2.35)
 opening([430,374],[389,367],1.95)
 opening([389,367],[366,361],1.95)
 at(542,267,-.176,()=>{
 flat(0,.064,0,21,48,0xefd6b3,-3);clear(0,0,24,50)
 both(s=>box(10.45*s,.073,0,.18,.16,48,ivory,-6))
 })
 at(650,94,.38,()=>{flat(0,.05,0,15,17,0xe3c99e,-3);clear(0,0,17,19)})
}
function grass(x,z,size=1,flower=false,y=0){
 const a=rand()*PI
 if(!layer){
 const [X,_,Z]=xyz([x,0,z])
 if(pavedStreets.some(p=>inside(p,X,Z,-.155))||coversWalk(X,Z,-.279)||inPoolArea(X,Z)&&y<-.872)return
 }
 local(x,z,a,()=>{
 board(0,size*.27,0,size*1.45,size*.66,0xffffff,flower?15:7)
 local(0,0,H,()=>board(0,size*.24,0,size*1.2,size*.62,0xffffff,7))
 },y)
}
function crown(x,y,z,w,h,tex,tint=1){
 if(typeof snowBranch==='function')snowBranch(x,y,z,w,h)
 let a=rand()*PI
 for(let i=0;i<3;i++)local(x,z,a+i*PI/3,()=>{
 const t=w*R(-.43,.43)
 face([-w/2,y-h/2,-t],[w/2,y-h/2,-t],[w/2,y+h/2,t],[-w/2,y+h/2,t],tone(0xffffff,tint),tex)
 })
 if(h>2.8&&y>4){
 // A skewed canopy layer provides shade without a straight horizontal silhouette.
 face([x-w*.43,y-.37,z+w*.39],[x+w*.44,y+.21,z+w*.41],[x+w*.43,y+.52,z-w*.42],[x-w*.42,y-.08,z-w*.44],tone(white,tint),tex)
 }
}
function shrub(x,z,w=1.8,h=1.5,tex=1,y=0){
 if(!layer&&walkMargins.size){
 const [X,_,Z]=xyz([x,0,z])
 // Move pre-existing loose foliage to the outside of the new walks.
 if(coversWalk(X,Z,w*.277)||inPoolArea(X,Z)&&poolRadius(X,Z)<1.1){
 const [u,v]=moveAside(X,Z)
 x+=(u-X)*co-(v-Z)*si;z+=(u-X)*si+(v-Z)*co
 y+=ground(u,v)-ground(X,Z)
 }
 const [u,,v]=xyz([x,0,z]),[top,spread]=vergeGrowth(u,v)
 h=min(h,top);w*=spread
 }
 if(!layer&&tex!==8&&tex!==9){
 const [u,,v]=xyz([x,0,z])
 h*=shrubScale(u,v,h)
 }
 crown(x,y+h*.4,z,w,h*1.17,tex)
 for(let j=0;j<3;j++)crown(x+R(-.39,.39)*w,y+R(.38,.78)*h,z+R(-.33,.33)*w,w*.6,h*.66,tex===8?pick([8,9,2]):tex,R(.9,1.15))
}
// The centre stays solid from below. The surrounding sprays break up its
// outline; each uses the same four random samples as the old crown.
function crownVolume(lean,high,base,r,tex,shape,n){
 const ring=[],mid=mix(base,high,.42)
 const top=[lean,high+.55,0],foot=[lean*base/high,base,0]
 for(let i=0;i<n;i++){
 const a=i*TAU/n,reach=r*(1+.13*sin(3*a+shape))
 ring.push([lean*mid/high+reach*cos(a),mid+.16*r*cos(2*a+shape),reach*sin(a)*.91])
 }
 const uv=[.27,.28,.73,.28,.5,.76]
 for(let i=0;i<n;i++){
 const a=ring[i],b=ring[(i+1)%n]
 face(a,b,foot,null,tone(white,.79),tex,uv)
 face(b,a,top,null,white,tex,uv)
 }
}
function bough(x,y,z,w,h,tex,tint){
 if(typeof snowBranch==='function')snowBranch(x,y,z,w,h)
 const a=rand()*PI
 for(let j=0;j<3;j++){
 const tilt=R(-.28,.28)*w
 // One inclined tuft per branch fills the view looking up. Keep it in
 // the existing near-detail batches, with two sprays at all distances.
 const spray=()=>local(x,z,a+j*PI/3,()=>{
 const t=j===2?w*.39:tilt,dy=j===2?h*.21:h*.5
 face([-w*.46,y-dy,-t],[w*.47,y-dy*.84,-t],[w*.54,y+dy,t],[-w*.49,y+dy*.86,t],tone(white,tint),tex)
 })
 if(j===2&&lod===0)detail(spray)
 else spray()
 }
}
function tree(x,z,kind=0,scale=1,y=0,simple=false,shoreTree=false){
 const p=xyz([x,y,z])
 if(!layer&&y===0)y=parkRise(p[0],p[2])
 trees.push([p[0],p[2]])
 local(x,z,rand()*TAU,()=>{
 let conifer=kind===1,birch=kind===2,high=(conifer?R(14,22):R(6.5,11))*scale,r=R(.146,.26)*scale
 const scots=!layer&&avenuePines(p[0],p[2],true)>.38
 const shape=sin(p[0]*3.71+p[2]*1.47)
 if(scots){
 high=(21.3+3.6*shape)*clamp(scale,.88,1.18)
 r=.098+.03*shape+.045*scale
 }
 if(shoreTree)high=6.63
 // Keep the entrance sky visible above the road without moving a trunk or changing the clearances.
 if(layer===0&&p[0]>111&&p[0]<161){
 let dx=p[0]-101.844,dz=p[2]-117.162,u=dz*.9929-dx*.1189,d=dx*.9929+dz*.1189
 let opening=1-clamp((abs(u)-d*.261-2.674)/3.35)
 high=mix(high,min(high,5.993+.192*d),opening)
 }
 let col=birch?0xe5dfc4:conifer?pick([0x956449,0xa67149,0x6e4d3d]):0x604639
 let lean=R(-.051,.051)*high
 if(scots){col=shape>.45?0xb78155:shape<-.6?0x91654c:0xac7451;lean*=.55}
 if(!simple)obstacle(0,0,r*1.7,r*1.7)
 tube([0,-.25,0],[lean,high,0],r,col,.045,simple?5:8,birch&&!scots?-12:-5,false)
 if(!simple)detail(()=>{
 for(let i=0;i<5;i++){let a=TAU*i/5;tube([cos(a)*r*2,-.045,sin(a)*r*2],[0,R(.3,.96),0],r*.5,col,r*.6,4,-5,false)}
 })
 const open=layer?0:gardenOpenness(p[0],p[2])
 const width=scots?.81+.12*shape:(1-.15*open)*(1+.085*shape)*(birch?.93:1)
 const low=scots?.61+.055*shape:shoreTree?.344:(conifer?.53:.57)+(conifer?.063:.091)*open-.024*shape
 const count=shoreTree?13:simple?3:conifer?9:7
 const base=min(high*.82,max(3.25,high*low-.32*scale))
 if(!simple||open>.45)crownVolume(lean,high,base,scale*width*(scots?1.52:conifer?1.93:2.26),conifer||scots?12:2,shape,simple?4:6)
 for(let i=0;i<count;i++){
 let k=i/(count-1),a=i*2.4+.22*shape*sin(i*2),h=high*mix(low,conifer||shoreTree?1:.96,k)
 let d=scale*(conifer?R(1.74,2.76):R(1.65,2.96))*(1-k*(conifer?.62:.49))
 if(shoreTree)d=2.46*(1-k*.63)
 let X=cos(a)*d+lean*h/high,Z=sin(a)*d,tip=[X,h,Z]
 let start=[lean*(h/high-.19),h-high*.19,0]
 if(!simple){
 let mid=[mix(start[0],X,.55),h-high*.102,Z*.63]
 tube(start,mid,r*.54,col,.062,4,-5,false)
 detail(()=>tube(mid,tip,.07,col,.02,4,-5,false))
 }
 let w=(simple?6.3:conifer?4.45:4.35)*scale*R(.8,1.28)*width
 if(shoreTree)w=4.56-k*1.5
 if(simple){
 const height=w*(scots?.63:1)
 // Use the same branch renderer for distant trees without shifting the forest.
 const saved=seed
 bough(X,h,Z,w,height*.82,conifer||scots?12:2,.93+k*.12)
 bough(X*.67,h-height*.16,Z*.67,w*.74,height*.69,conifer||scots?4:1,.83+k*.09)
 seed=saved
 tube(start,tip,r*.4,col,.022,4,-5,false)
 }else{
 // Preserve the random sequence that places neighbouring trees.
 const tex=conifer?(i%3?12:4):pick([1,2,3,6])
 bough(X,h,Z,w,w*(scots?.56:conifer?.82:birch?.98:.87),scots?(i%3?12:4):tex,shoreTree?1.19+k*.19:.84+k*.32)
 }
 }
 if(!simple&&(conifer||scots))detail(()=>{
 for(let i=0;i<(conifer?12:7);i++){
 let h=high*(conifer?R(.25,.68):.25+i*.059),a=conifer?R(0,TAU):i*2.4+shape
 let rise=conifer?R(-.25,.52):.34*cos(i),len=scots?.48+.43*sin(i*3.7+shape):.73
 let x=lean*h/high,dx=cos(a)*len,dz=sin(a)*len
 tube([x,h,0],[x+dx,h+rise,dz],.04,col,.009,3,-5,false)
 if(scots&&len>.64)tube([x+.58*dx,h+.58*rise,.58*dz],[x+.82*dx-.15*dz,h+rise+.25,.82*dz+.15*dx],.017,col,.004,3,-5,false)
 }
 })
 },y)
}
const seededTree=new WeakMap()
function vegetation(){
 // Spatial grid keeps path clearing and plant distribution inexpensive.
 let cells=new Map(),key=(x,z)=>floor(x/5)*1000+floor(z/5)
 function register(r,pad){let d=hypot(r.w,r.d)+pad
 for(let x=r.x-d;x<=r.x+d+5;x+=5)for(let z=r.z-d;z<=r.z+d+5;z+=5){
 let k=key(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(r)
 }}
 for(let r of [...exclusions,...paths])register(r,3)
 const open=(x,z,b)=>!(cells.get(key(x,z))||[]).some(r=>inside(r,x,z,b))
 function region(x,z){
 if(x<125&&z<320||x>948||z<0||z>651)return 0
 if(x<295&&z>320||x<335&&z<242||z<105||x>737&&z<195||z>479)return 2
 return 1
 }
 const transplants=[]
 for(let i=0;i<4900;i++){
 let u=R(-12,1090),v=R(-45,679),x=u*S,z=v*S,type=region(u,v)
 if(!type&&rand()<.925||type===1&&rand()<.54||!open(x,z,1.36)||baseGround(x,z)<-.28||u>676&&u<885&&v>370)continue
 if(trees.some(([a,b])=>(x-a)**2+(z-b)**2<8))continue
 let conifer=(u>315&&u<923&&v<394)||u<263&&v>450
 let distant=u<40||v<20||u>976||v>637
 // The low band behind the flags leaves the statue outlined against the sky.
 let viewX=(x-226.044)*.98455+(z-96.048)*.17509
 let skyline=z<68&&abs(viewX)<(96-z)*.191
 const [X,Z]=moveAside(x,z)
 tree(X,Z,conifer&&rand()<.83?1:rand()<.2?2:0,R(.74,1.19)*(skyline?.484:1),ground(X,Z),distant)
 if(x!==X||z!==Z){
 // Keep spacing checks in the original seeded frame until this pass ends.
 const t=trees.at(-1)
 t[0]=x;t[1]=z;transplants.push([t,X,Z])
 }
 }
 for(let [t,x,z] of transplants){seededTree.set(t,t.slice());t[0]=x;t[1]=z}
 for(let i=0;i<3200;i++){
 let u=R(36,995),v=R(40,641),x=u*S,z=v*S
 if(!open(x,z,.86)||baseGround(x,z)<-.38||u>676&&u<880&&v>365)continue
 if(region(u,v)===2||rand()<.43)detail(()=>shrub(x,z,R(1,3.7),R(.62,2.2),pick([1,2,3,4,6]),ground(x,z)),3)
 }
 detail(()=>{
 for(let i=0;i<52000;i++){
 let u=R(-10,1080),v=R(37,641),x=u*S,z=v*S
 if(!open(x,z,-.14)||baseGround(x,z)<-.32||u>676&&u<880&&v>375)continue
 let size=R(.29,.99)
 grass(x,z,size,rand()<.073,ground(x,z))
 }
 },2)
}


function fern(x,z,size){
 local(x,z,R(0,TAU),()=>{
 for(let i=0;i<8;i++){
 let a=i*TAU/8,d=size*R(.45,.8),h=size*R(.178,.406)
 let u=sin(a),v=cos(a),p=k=>[d*u*k,h*sin(k*2.46),d*v*k]
 let c=pick([0x90be4e,0x519844,0x80a93e,0x608d49])
 for(let k=0;k<5;k++){
 let t=k/5,w=.08*size*sin((t+.17)*PI)
 let j=p(t+.051),tip=p(t+.231)
 both(s=>face(j,add(p(t+.248),[w*s*v,.013,-w*s*u]),tip,null,c))
 face(p(t),add(p(t+.2),[.016*v,.003,-.016*u]),p(t+.2),add(p(t),[-.014*v,.003,.014*u]),0x638c31)
 }
 }
 })
}
function forestEdges(){
 // A second, denser belt of undisturbed woodland runs behind the pioneer camp.
 dress(65537,()=>{
 const available=(x,z,r)=>!paths.some(p=>inside(p,x,z,r))&&!exclusions.some(p=>inside(p,x,z,r))&&!trees.some(([u,v])=>(u-x)**2+(v-z)**2<3.42)
 for(let i=0;i<460;i++){
 let u=R(82,252),v=R(367,607),x=S*u,z=S*v
 if(baseGround(x,z)<-.129||!available(x,z,.637)||hypot(x-101.84,z-166.84)<13.9)continue
 ;[x,z]=moveAside(x,z)
 let h=ground(x,z)
 // Tall pine trunks and sparse lateral boughs keep sight lines between the trees.
 let conifer=v>469
 let k=R(.794,1.138)
 tree(x,z,conifer?1:i%5?0:2,k,h,true)
 obstacle(x,z,.305,.305,h,h+5)
 detail(()=>{
 if(i%3!==1)shrub(x+.363,z+.309,R(1.45,2.678),R(.598,1.206),pick([1,3,4,6]),h)
 for(let j=0;j<3;j++){
 let a=R(0,TAU),len=R(.916,1.74)
 tube([x,h+R(3.1,5.38),z],[x+len*cos(a),h+R(5.567,6.631),z+len*sin(a)],.099,0x65513e,.019,5,-5,false)
 }
 if(i%5===0)local(x,z,.163,()=>fern(.431,.529,R(.718,1.27)),h)
 },3)
 }
 at(146,429,0,()=>{
 // Long roots, deadwood and small outcrops flanking the forest glade.
 for(let s of [-1,1]){
 let x=s*5.152,z=-2.88
 tree(x,z,0,1.391)
 for(let i=0;i<8;i++){
 let a=TAU*i/8,l=R(1.517,2.839),u=cos(a)*l,v=sin(a)*l
 let p=[x+.466*u,.296,z+.486*v]
 tube([x,.813,z],p,.201,0x68543a,.161,6,-5)
 tube(p,[x+u,-.076,z+v],.159,0x68503a,.044,6,-5)
 }
 for(let i=0;i<32;i++){
 let x=s*R(2.71,6.991),z=R(-5.821,2.716),r=R(.099,.761)
 oval(x,.027,z,r,r*.733,r*.658,pick([0x7d7563,0x687659,0x928869]),7,4,-6)
 oval(x,r*.43,z+.067,r*.683,r*.348,r*.529,0x758732,7,4,-1)
 if(i%5===0)fern(x+.093,z+.162,R(.683,1.131))
 }
 for(let i=0;i<57;i++)grass(s*R(2.322,6.516),R(-6.21,3.363),R(.454,1.187),i%3===0)
 }
 for(let j=0;j<16;j++){
 let a=j*2.337,k=R(.71,1.34),x=k*cos(a),z=k*sin(a)
 oval(x,.02,z,.322,.068,.197,0x564334,7,4)
 }
 for(let i=0;i<9;i++){
 let a=i*TAU/9
 tube([.672*sin(a),.108,.672*cos(a)],[.16*sin(a),.453,.16*cos(a)],.066,0x483d30,.068,8,-5)
 }
 })
 },0)
}


// Near foliage uses individual hanging branches, in addition to the large crown clusters.
function hangingLeaves(a,b,n=7,bright=false){
 const c=bright?[0x487238,0x71a234,0x558640,0x4e8c46,0x93b85a]:[0x305b32,0x45723b,0x49733c,0x355f33,0x5f923e]
 const point=t=>add(add(mul(a,1-t),mul(b,t)),[.031*sin(t*TAU),-.133*sin(PI*t),.034*cos(PI*t)])
 let prev=a
 for(let j=1;j<=n;j++){
 let t=j/n,p=point(t)
 tube(prev,p,.0055,0x524d38,.004,3,-5,false)
 for(let s of [-1,1]){
 let sc=R(.071,.182),theta=R(-1.279,1.273),d=add(p,[s*sc*cos(theta),-sc*R(.632,1.16),sc*sin(theta)])
 let k=mul(add(p,d),.5),v=[sc*.345*sin(theta),sc*.205,-s*sc*.35*cos(theta)]
 let o=add(k,[0,.008,.016]),ink=pick(c)
 for(let side of [-1,1]){
 let m=add(o,mul(v,side))
 face(p,m,d,null,tone(ink,side>0?1.12:.792))
 }
 }
 prev=p
 }
}
function gardenDetail(){
 dress(184503,()=>{
 at(246,283,-1.69,()=>{
 for(let s of [-1,1]){
 for(let i=0;i<14;i++){
 let q=s*(3.19+R(.047,3.673)),v=R(.263,.422)
 hangingLeaves([q,2.836,v],[q-.132,2.839-R(.424,2.32),v+.15],8,true)
 }
 for(let i=0;i<8;i++){
 let u=s*R(4.11,7.96)
 crown(u,R(3.2,5.667),R(-4.01,-1.89),R(2.079,3.716),R(2.299,3.793),pick([3,5,13]),1.11)
 }
 for(let j=0;j<20;j++){
 let x=s*R(3.122,6.97),z=R(1.798,3.296)
 for(let k=0;k<7;k++){
 let p=[x+R(-.036,.036),.015,z+R(-.036,.036)],d=R(-.237,.246),h=R(.193,.852),c=pick([0x2e603e,0x446645,0x62923c,0x8cbd54])
 let a=[p[0]+d*.16,h*.714,p[2]-.062],b=[p[0]+d,h,p[2]+.142]
 face(p,add(p,[.039,0,.032]),add(a,[.021,0,.021]),a,c)
 face(a,add(a,[.021,0,.021]),b,null,tone(c,1.25))
 }
 }
 }
 })
 // Two long sprays frame the entrance to the cabin shared by Lena and Miku.
 at(475,107,-.185,()=>{
 for(let s of [-1,1]){
 let start=[3.103*s,.023,.64],joint=[2.861*s,2.713,.822]
 tube(start,joint,.066,0x544635,.056,6,-5,false)
 for(let i=0;i<7;i++){
 let k=s*R(1.158,3.574),y=R(3.461,4.482),z=R(.402,1.51)
 let end=[k,y,z]
 tube(joint,end,.028,0x473a33,.009,4,-5,false)
 crown(k,y,z,R(1.341,1.879),R(1.63,2.37),pick([1,2,5,13]),.85)
 for(let j=0;j<5;j++){
 let x=k+R(-.341,.349)
 let tip=[x,y-R(.439,abs(x)<1.522?1.491:2.731),z+.098]
 hangingLeaves(add(end,[0,-.133,0]),tip,10)
 }
 }
 for(let i=0;i<24;i++)grass(s*R(1.182,3.34),R(.607,1.713),R(.218,.626))
 }
 })
 at(...leaderCabin,()=>{
 for(let j=0;j<12;j++){
 let p=[R(.93,2.964),R(1.76,3.328),R(.578,1.074)]
 hangingLeaves(p,add(p,[R(-.536,.336),-R(.116,.738),R(-.164,.287)]),4)
 }
 for(let x of [-4.204,3.711])for(let j=0;j<10;j++)grass(x+R(-.729,.75),R(.401,1.789),R(.527,1.13),j%3===1)
 })
 // Branches and broom grass in front of the far end of the lake.
 at(406,569,-.245,()=>{
 for(let i=0;i<3;i++){
 let x=4.339+i*.48,z=.287-.872*i
 let foot=[x,.041,z],branch=[x-.293,2.13,z+.23],top=[x-1.51,5.12,z-.823]
 tube(foot,branch,.129,0xd6d2b8,.096,7,-12)
 tube(branch,top,.095,0xadad9d,.048,6,-12)
 for(let j=0;j<6;j++){
 let end=add(top,[R(-1.674,2.416),R(-1.431,1.14),R(-.783,.614)])
 tube(branch,end,.054,0xb9b692,.014,5,-12,false)
 crown(...end,R(1.462,2.822),R(2.126,3.136),pick([3,5,13]),1.136)
 hangingLeaves(end,add(end,[-.417,-1.58,.136]),9,true)
 }
 }
 for(let j=0;j<82;j++){
 let u=R(1.533,6.313),v=R(-5.392,-1.09)
 let [x,_,z]=xyz([u,0,v]),y=ground(x,z)
 if(y<-.92)continue
 let r=R(.028,.128)
 oval(u,y+.009,v,r,r*.473,r*.71,pick([0xac9269,0x9e8361,0x736559]),5,3,-6)
 if(j%3===0)grass(u,v,.449,false,y)
 }
 })
 },3)
 // Set-back trunks stop at the footpaths. The main lanes and every door remain clear.
 dress(38991,()=>{
 const planned=trees.map(p=>seededTree.get(p)||p)
 const valid=(x,z)=>ground(x,z)>-.072&&!paths.some(r=>inside(r,x,z,.471))&&!exclusions.some(r=>inside(r,x,z,.134))&&!planned.some(([u,v])=>hypot(u-x,v-z)<1.83)&&!places.some(p=>p.layer===0&&hypot(p.x-x,p.z-z)<2.45)
 for(let [x,z,w,d,total] of [[194,35,31,8,56],[175,149,21,13,37],[211,68,33,9,31],[149,74,11,23,31],[279,74,19,17,35],[249,88,19,14,29],[255,108,19,8,29],[135,115,11,12,17]]){
 let amount=0
 for(let j=0;j<total*4&&amount<total;j++){
 let u=R(x-w,x+w),v=R(z-d,z+d)
 if(!valid(u,v))continue
 if(u<167&&abs(v-116.9-(u-102)*.136)<6.96)continue
 if(rooms.some(r=>r.layer===0&&inside(r,u,v,j%8===0?4.839:1.731)))continue
 // The flags and the sky above the monument stay clear.
 if(v<97&&abs((u-226)*.985+(v-96)*.175)<5+(98-v)*.175)continue
 planned.push([u,v])
 ;[u,v]=moveAside(u,v)
 let y=ground(u,v),scale=R(.747,1.129)
 tree(u,v,j%8===0?2:1,scale,y,true)
 obstacle(u,v,.271,.271,y,y+5)
 amount++
 }
 }
 // Lower branches enclose the two paths without reducing the walkable width.
 for(let [id,count] of [[49,13],[50,17]]){
 let p=places[id]
 local(p.x,p.z,p.yaw,()=>{
 for(let j=0;j<count;j++){
 let s=j%2?1:-1,x=s*R(3.11,5.88),z=-j*1.219+R(-.532,.735)
 let [u,_,v]=xyz([x,0,z])
 if(paths.some(e=>inside(e,u,v,-.109))||exclusions.some(e=>inside(e,u,v,.031)))continue
 let y=ground(u,v)
 if(y<-.101)continue
 let base=[x,y-.16,z],top=[x+s*R(-.629,.718),y+R(9.409,14.311),z+.271]
 tube(base,top,R(.178,.387),id===50?0x886d4f:0x604940,.102,8,-5,false)
 obstacle(x,z,.537,.537,y,y+6.3)
 trees.push([u,v])
 for(let k=0;k<5;k++){
 let h=R(3.043,6.673),a=[x,y+h,z],b=[x-s*R(.73,3.053),y+h+.864,z+R(-1.78,1.47)]
 tube(a,b,.092,0x665239,.027,5,-5,false)
 crown(...b,R(2.78,4.88),id===50?2.64:4.209,pick(id===50?[6,3,12]:[1,3,6,5]),1.136)
 }
 shrub(x,z,R(1.456,2.766),R(.661,1.756),3,y)
 }
 })
 }
 },0)
}

// Eroded shoulders are painted in the same space as the forest floor. Sample
// across the strip as well as along it so it follows both sides of each bend.
function inletTrail(){
 let previous=null
 for(let j=0;j<=116;j++){
 const v=-29.84+j*.25,u=inletLane(v)
 const du=(inletLane(v+.015)-inletLane(v-.015))/.03
 const width=(1.54+.114*sin(v*1.1)+.09*cos(v*.632))*hypot(1,du)
 const row=Array.from({length:17},(_,i)=>{
 let x=u+width*(i/8-1)
 return [x,coveY(x,v)+.037,v]
 })
 if(previous){
 for(let i=0;i<16;i++)face(previous[i],row[i],row[i+1],previous[i+1],0xd5aa70,-17,[0,i/16,1,i/16,1,(i+1)/16,0,(i+1)/16])
 if(j%4===0)span([inletLane(v-1),v-1],[u,v],d=>paths.push(rect(0,0,2.52,d+.33)))
 }
 previous=row
 }
 // Painted wooden direction board, seen on the approach from the road.
 local(-2.59,-28.3,PI+.38,()=>{
 pole(0,-.25,0,.081,2.125,0x81543b,.061,7,-5)
 box(0,1.539,.089,1.267,.406,.074,0x287e79,-2)
 for(let s of [-1,1]){
 box(0,1.529+s*.186,.133,1.242,.015,.013,0xffedb6)
 for(let y of [1.409,1.669])pole(.553*s,y,.136,.019,.013,iron)
 }
 const stroke=(x,y,u,v,w=.027)=>beam([x,y,.14],[u,v,.14],.014,w,0xfff2c0)
 for(let seg of [[-.498,1.45,-.498,1.65],[-.498,1.644,-.363,1.644],[-.363,1.65,-.363,1.45],[-.293,1.45,-.238,1.645],[-.244,1.645,-.141,1.645],[-.141,1.65,-.141,1.45],[-.068,1.45,.034,1.535],[.064,1.45,.064,1.65],[.064,1.644,-.036,1.644],[-.036,1.644,-.066,1.597],[-.066,1.597,-.036,1.54],[-.036,1.54,.063,1.54],[.217,1.65,.217,1.45],[.13,1.65,.299,1.45],[.299,1.65,.13,1.45],[.361,1.53,.506,1.53],[.426,1.599,.506,1.53],[.426,1.461,.506,1.53]])stroke(...seg)
 for(let i=0;i<40;i++){
 let p=j=>1.406+.016*sin(j*PI*.25)
 stroke(i*.02-.498,p(i),i*.02-.478,p(i+1),.013)
 }
 obstacle(0,0,.161,.156)
 })
 // A low split rail at the outer edge of the descent.
 for(let [sign,vs] of [[-1,[-13.48,-11.7,-10.42,-9.26,-8.15,-6.96,-5.54,-4.15]],[1,[-23.35,-22.037,-20.56,-19.171]]]){
 let prev
 for(let v of vs){
 const d=(inletLane(v+.02)-inletLane(v-.02))/.04
 let u=inletLane(v)+sign*1.64/hypot(1,d),z=v-sign*1.64*d/hypot(1,d),y=coveY(u,z)
 pole(u,y-.25,z,.074,1.109,0x835434,.059,7,-5)
 pole(u,y+.833,z,.062,.035,0xe0c28f)
 obstacle(u,z,.137,.137,y-.15,y+.89)
 let p=[u,y+.704,z]
 if(prev)tube(prev,p,.05,0xaf8055,.047,8,-5)
 prev=p
 }
 }
}
// Root each grass card along the slope, including its downhill corners.
function bankGrass(x,z,size,flower){
 let angle=PI*rand()
 for(let k=0;k<2;k++){
 const a=angle+k*H,w=size*(k?.59:.72),h=size*(k?.602:.674)
 const edge=(i,rise)=>{
 let u=x+i*cos(a)*w,v=z-i*sin(a)*w
 return [u,coveY(u,v)-size*.082+rise,v]
 }
 face(edge(-1,0),edge(1,0),edge(1,h),edge(-1,h),white,flower&&!k?15:7)
 }
}
function inletWood(){
 inCove(()=>dress(764445,()=>{
 inletTrail()
 const trunks=[]
 function grow(x,z,kind,k){
 if(inletDistance(x,z)<2.635||trunks.some(([u,v])=>(x-u)**2+(z-v)**2<6.78))return
 tree(x,z,kind,k,coveY(x,z))
 trunks.push([x,z])
 }
 for(let s of [-1,1]){
 // Layered crowns on the two headlands stop long views down the camp road.
 for(let [x,z,k] of [[26.7,-3.51,.942],[28.46,.26,1.06],[29.2,-7.58,1.22],[34.19,-1.24,1.301],[36.376,-4.39,.925],[32.33,s>0?1.65:4.269,.817]])grow(x*s,z,0,k)
 for(let j=0;j<27;j++){
 let z=R(-9.476,5.102),x=s*R(z>-2.9?29.61:25.4,34)
 shrub(x,z,R(2.432,4.637),R(1.383,3.289),pick([1,2,3,6]),coveY(x,z))
 }
 }
 for(let i=0;i<112;i++){
 let x=R(-36.61,38.571),z=R(-26.215,-7.26)
 grow(x,z,i%7===0?2:i%3?1:0,R(.653,1.056))
 }
 for(let i=0;i<206;i++){
 let x=R(-35,36),z=R(-26.89,-6.41),w=R(1.433,4.344)
 if(inletDistance(x,z)<1.62+w*.6)continue
 shrub(x,z,w,R(.737,2.387),pick([1,2,3,4,6]),coveY(x,z)-.124)
 }
 detail(()=>{
 for(let i=0;i<2060;i++){
 let x=R(-35.08,36.27),z=R(-28.63,-3.919),r=R(.396,1.254)
 let dist=inletDistance(x,z)
 if(dist<1.07||z> -6.15&&abs(x)<24&&rand()>.147)continue
 bankGrass(x,z,r*(dist<1.64?.528:.842),i%8===0)
 }
 for(let i=0;i<83;i++){
 let x=R(-16.78,4.574),z=R(-27.372,-4.384),d=inletDistance(x,z)
 if(d<1.57||d>4.9)continue
 local(x,z,rand()*TAU,()=>fern(0,0,R(.651,1.162)),coveY(x,z))
 }
 // Long willow twigs catch the last light beside the swimming enclosure.
 for(let s of [-1,1]){
 let h=coveY(28.46*s,.26)
 for(let k=0;k<6;k++){
 let x=s*R(26.75,29.06),z=R(1.4,4.93)-(s>0?3:0),y=h+R(4.77,6.61)
 let a=[x,y,z]
 tube([s*28.46,h+2.71,.26],a,.091,0x574939,.014,6,-5)
 crown(x,y,z,2.874,2.524,3,1.07)
 for(let i=0;i<7;i++){
 let q=x+R(-1.195,.728),v=z+R(-.87,.87)
 hangingLeaves([q,y+.043,v],[q+R(-.255,.261),y-R(1.521,3.524),v+.12],8,true)
 }
 }
 for(let j=0;j<85;j++){
 let x=s*R(28.4,34),z=R(2.64,7.121),y=coveY(x,z)
 let r=R(.06,.479)
 if(j%4===0)oval(x,y-.035,z,r,r*.651,r*.751,pick([0xa49276,0xb9aa88,0x796957]),7,4,-6)
 else grass(x,z,R(.462,1.37),false,y)
 }
 }
 },2)
 },0))
}

