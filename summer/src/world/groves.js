// Short cuts between the camp's clearings. The square's axes are defined by
// the three flagpoles and the long paved promenade, in metres.
const plaza={m:546,n:232,c:cos(-.176),s:sin(-.176),a:-.176}
function onPlaza(f){at(plaza.m,plaza.n,plaza.a,f)}
function plazaFrame(x,z){
 let u=x-plaza.m*S,v=z-plaza.n*S
 return [u*plaza.c-v*plaza.s,u*plaza.s+v*plaza.c]
}
// From the turning on the avenue, through the small wood, to the pier (day 1).
function wharfTrail(v){
 return -3.13+7.91*easeBank((v-42.8)/9.86)-11.54*easeBank((v-52.66)/10.67)+6.24*easeBank((v-63.33)/9.23)+max(0,v-72.56)*.178
}
function inWharfWood(x,z){
 let [u,v]=plazaFrame(x,z)
 return v>44.6&&v<69.8&&abs(u-wharfTrail(v))<11.3
}
function stationRise(u,v){
 if(v<44.1||v>70.4||u< -30||u>34)return 0
 const across=abs(u-wharfTrail(v)),path=1.21*easeBank((v-44.1)/11.62)*easeBank((70.4-v)/14.68)
 // Leave the old diagonal trail towards the row of cabins at ground level.
 let flank=easeBank((u+2.26+(v-43)*1.19)/6.1)*easeBank((u+30)/11)*easeBank((34-u)/12)
 flank*=1-easeBank((u-1.36)/1.81)*easeBank((v-60.18)/5.9)
 const crown=easeBank((v-44.1)/9.6)*easeBank((69.17-v)/12.9)
 return flank*(path+crown*easeBank((across-4)/8.3)*(2.37+.42*sin(u*.43+v*.26)+.319*sin(v*.52)))
}
function parkRise(x,z){
 if(x<179||x>269||z<81||z>176)return 0
 let [u,v]=plazaFrame(x,z)
 if(v>43)return stationRise(u,v)
 if(v< -9||v>37||abs(u)<11.42||abs(u)>20.18)return 0
 let h=0
 for(let [a,b,w,d,y] of (u<0?westBanks:eastBanks)){
 const r=1-((u-a)/w)**2-((v-b)/d)**2
 if(r>0)h=max(h,r*r*y)
 }
 return h
}
const westBanks=[[-16.18,1.2,3.83,9.8,.84],[-15.51,10.37,3.84,5.62,.577],[-14.69,25.2,3.17,5.4,.697],[-16.34,30.97,3.79,6,.932]]
const eastBanks=[[14.37,.7,2.75,7.38,.68],[14.46,13.24,2.79,6.33,.573],[14.52,21.95,2.721,7.4,.783],[14.62,29.72,2.52,6.74,.862]]
function refinedPatch(x,z){
 return x>24&&x<88&&z>26&&z<71||x>=270&&x<366&&z>=146&&z<206||x>=174&&x<267&&z>=125&&z<179
}
function groundHere(x,z){
 let [u,_,v]=xyz([x,0,z])
 return ground(u,v)
}
// Register the existing clearing while the original woodland is seeded. Its
// actual paths, including their bends, are built independently of that seed.
const rerouted=new Set()
function opening(a,b,w){
 span(a.map(u=>u*S),b.map(u=>u*S),d=>{
 const r=rect(0,0,w+.35,d+.25)
 paths.push(r);rerouted.add(r)
 })
}
function gardenPath(points,w=2.93,tint=0xcda369,material=-17){
 let prev
 for(let i=0;i<points.length;i++){
 const [u,v]=points[i]
 let [x,z]=points[max(0,i-1)],[a,b]=points[min(points.length-1,i+1)]
 let r=hypot(a-x,b-z),nx=(b-z)/r,nz=(x-a)/r
 let half=w*(material===-17?.742:.5)
 if(material===-17)half*=1+.048*sin(v*1.32+u*.47)
 let edge=Array.from({length:9},(_,k)=>{
 const t=(k/4-1)*half,X=u+t*nx,Z=v+t*nz
 return [X,groundHere(X,Z)+.039,Z]
 })
 if(i){
 span(points[i-1],[u,v],d=>reserveWalk(rect(0,0,w+.144,d+.129)))
 for(let j=0;j<8;j++)face(prev[j],edge[j],edge[j+1],prev[j+1],tint,material,[0,j/8,1,j/8,1,(j+1)/8,0,(j+1)/8])
 }
 prev=edge
 }
}
function roundedLane(knots,w=2.68,col=0xcba267,m=-17){
 const curve=[]
 for(let i=1;i<knots.length;i++){
 const p0=knots[max(i-2,0)],p1=knots[i-1],p2=knots[i],p3=knots[min(i+1,knots.length-1)]
 const n=Math.ceil(hypot(p2[0]-p1[0],p2[1]-p1[1])/.695)
 for(let j=0;j<n;j++){
 const t=j/n
 curve.push([0,1].map(k=>p1[k]+t*.5*(p2[k]-p0[k]+t*(2*p0[k]-5*p1[k]+4*p2[k]-p3[k]+t*(-p0[k]+3*p1[k]-3*p2[k]+p3[k])))))
 }
 }
 curve.push(knots.at(-1))
 gardenPath(curve,w,col,m)
}
function stationPath(){
 const samples=Array.from({length:121},(_,i)=>{let v=42.562+i*.26;return [wharfTrail(v),v]})
 gardenPath(samples,2.69,0xcba678)
 // Route inland approaches through the wood. The last few metres are shared
 // with the boardwalk, so walkers starting at the mooring can return normally.
 const room={...rect(.97,92.72,41.8,41.13),layer}
 const path=samples.filter((_,i)=>!(i%8)).map(([u,v])=>{
 let [x,y,z]=xyz([u,0,v]);return {x,z,layer,base:y}
 })
 approaches.push({room,path,radius:2.68})
}
// Keep existing seeded trees away from the new bends. All planting queries
// use world metres; the grid is separate from player and pathfinder sectors.
const walkMargins=new Map(),walkRects=[],straightWalks=[]
function reserveWalk(r,onMap=true){
 if(onMap){r.ground=ground(r.x,r.z);walkRects.push(r)}
 const radius=hypot(r.w,r.d)+5.5
 for(let i=floor((r.x-radius)/4);i<=floor((r.x+radius)/4);i++)
 for(let j=floor((r.z-radius)/4);j<=floor((r.z+radius)/4);j++){
 const k=i*1024+j
 if(!walkMargins.has(k))walkMargins.set(k,[])
 walkMargins.get(k).push(r)
 }
}
// Distance in metres from the edge, not the centreline. Include the long
// paved streets as well as the short rectangles on every curved footpath.
function vergeDistance(x,z,normal){
 let best=5.5**2
 const nearby=walkMargins.get(floor(x/4)*1024+floor(z/4))
 for(let list of [straightWalks,nearby])if(list)for(let r of list){
 if(list===nearby&&r.ground==null)continue
 const dx=x-r.x,dz=z-r.z
 const u=max(0,abs(dx*r.c-dz*r.s)-r.w),v=max(0,abs(dx*r.s+dz*r.c)-r.d)
 if(u*u+v*v>=best)continue
 best=u*u+v*v
 if(normal){
 const ex=u*Math.sign(dx*r.c-dz*r.s),ez=v*Math.sign(dx*r.s+dz*r.c)
 normal[0]=r.c*ex+r.s*ez;normal[1]=-r.s*ex+r.c*ez
 }
 if(best===0)return 0
 }
 return sqrt(best)
}
// Break up continuous rows into drifts of grass, shrubs and small clearings.
// Leave full height to the second line of planting behind the verge.
// A few groups of young trees between courtyards can keep low branches.
// Deliberate gaps between them open the lawns on one or both sides of a walk.
// Each group uses the local frame of the building or avenue it belongs to.
const shelterBeds=[]
function reserveShelter(){
 const beds=list=>{for(let [x,z,w,d,mature] of list)shelterBeds.push({...rect(x,z,w,d),mature})}
 onPlaza(()=>beds([
 // Behind the benches, at the forks, and by the gables of the last cottages.
 [-15,17,3.9,13],[-20,16,5,4],[-26,24,7,4],[-15,-5,6,4],[-10.8,-6.3,5,2.5],
 [14.98,.3,1.72,1.72,1],[14,-1.5,5,9],[14.6,13.8,4.6,40],[21.7,-.4,3.7,8],[22.8,7,3.2,3.4],[10.7,-6.3,3,2.8,1],[6.6,35,4.2,2.3,1],[16.8,-10.1,3.4,4.1],[21,-16.5,4,6],
 [-41,-5,4,3],[-32,-4.8,17,2.2],[-7,-33,47,3.8],
 // The rise on the path to the pier.
 [-16,47,10,3.7,1],[-3,51.7,6.5,4.3],[5.7,45.7,8.7,3.4],[3.5,60.2,7,4.1],[-7,56,3,2.7],[31,48,4,3]
 ]))
 onAvenue(()=>beds([
 // Gatehouse, club windows and the edges of the utility yard.
 [-145,14,6.4,3.3],[-121.1,7.7,1.7,1.7,1],[-123,7.1,1.8,1.6],[-137.6,4.3,3.6,3.7],[-130,-1,8,4.5,1],
 [-116,-.7,3.9,4.2],[-116,9.5,4.5,2],[-99,-10.7,2.8,2],[-101.4,1.7,1.6,1.6],
 [-95,-1.2,3.3,9.6],[-95.51,-7.38,1.8,1.9],[-88.3,2.86,2.5,1.5],[-88,5.18,.51,1.4,1],[-81.38,2.63,.7,.7],[-82.76,2.72,.42,.42,1],[-69,7.1,1.2,2.2,1],[-69,-12,2.8,3.2],
 // Rear gardens. Leave breaks at both turns to the cabins.
 [-101,12.4,4.5,2.6],[-95,14,4.4,2.2],[-86.4,13.6,6.9,3.2],[-74.1,12.8,2.9,2.8,1],[-78,12.9,12.8,3.5],[-66,14.7,4.2,2],[-69.45,14.8,1.48,.9],[-90.56,14.3,1.9,1],
 [-47,12,2,2],[-11.3,2,2.4,1.9],[-9.2,6,2,1.8],[16.4,4.2,4.9,2.4,1],[13.3,5.3,7,3.7],[38,6.4,11,4.3,1],
 // Pines on the river side, across from the dining room.
 [3.1,16,18,3.3],[14.6,14.2,6.3,3.8],[20.6,12.5,9.6,2.5]
 ]))
 at(417,270,-.176,()=>beds([[-7.6,-6.1,3.7,2.43],[-2,-7,2,2],[10,-17,4,17,1],[16,-9,4.2,2],[1,-25,3.1,4.8]]))
 at(616,217,PI+.562,()=>beds([[-5,12.2,7.3,4],[-10,16.3,5.5,3.4,1],[-19,4.6,5.3,9.4],[-23,-4.3,5,9.7],[-13.4,-5,10,3.3]]))
 at(690,171,PI+.411,()=>beds([[-5,10.4,10,3.1],[12,5,3,3],[20,7.5,3,3],[8.05,10.2,1.43,1.2],[10.7,11.95,1.4,1.7],[5.6,18.9,1.4,2,1],[4,17.2,1.6,2,1]]))
 at(636,68,.38,()=>beds([[-6,23,4,5]]))
 at(369,172,-1.246,()=>beds([[5,10,12.8,4.4],[10,1,3.3,4,1],[-6,9,9.6,2.7,1]]))
 at(426,366,.56,()=>beds([[4.8,-1,3.9,5.5],[8.5,1.5,5,6],[20,-1,3.4,3.1]]))
 at(778,319,-.178,()=>beds([[64,15,3,3],[-7,-2,3,3]]))
 beds([[108,207,3,3],[112,209,4,4,1],[114,197,3,3],[162,136,3,3],[180,100,3,3],[182,105,2,2],[198,59,2,2],[110.8,205,4,3],[141,64,3,4],[184,155,4,3],[200.6,110,3,3],[246.8,75.7,3,3],[149,153,6,6],[148,97,4,4],[259.2,140.4,2.2,2.8],[145.6,145,3.7,3.7],[156.4,94.3,2.8,4]])
}
function sheltered(x,z){return shelterBeds.find(r=>inside(r,x,z))}

// World coordinates, elliptical radii, lift of the lower branches. Sample
// once when planting, so neither the camera nor frame time affect a clearing.
const clearings=[
 [267,39,24,23,1.15], // stage and seats
 [204,80,21,29,1.03], // cottage lane
 [232,52,11,12,.76],[196,47,13,13,.81],[247,70,11,12,.87],[180,154,14,14,.72],
 [226,103,23,25,.58], // plaza, keep the sides in shade
 [102,117,17,15,.69],[145,116,17,13,.73], // gates and workshops
 [245,136,21,13,.87],[293,64,18,18,.72],[259,85,12,13,.85],[145,63,17,13,.79],
 [177,105,14,14,1.12], // open grove behind the taps
 [351,132,44,25,.8],[309,124,26,26,.62],
 [224,186,29,22,.67],[221,148,15,21,.54], // quay and approach
 [315,155,15,17,.54],[337,189,28,18,.91],
 [166,231,16,11,.47],[254,248,19,12,.44],
 [73,61,25,20,.29],[72,173,13,12,.23],[96,226,17,18,.48],[60,185,9,8,1.12]
]
function gardenOpenness(x,z){
 let strength=x<126||z>205?.12:.38
 for(const [u,v,w,d,value] of clearings){
 if(abs(x-u)>w||abs(z-v)>d)continue
 const radius=hypot((x-u)/w,(z-v)/d)
 strength=mix(strength,value,1-easeBank((radius-.57)/.43))
 }
 return strength
}
// In the residential lane the high canopy continues across the wash yard.
// Keep the forest edge beyond the gables and the screen towards the square.
function avenuePines(x,z,canopy=false){
 if(x<128||x>215||z<46||z>113)return 0
 const [u,v]=plazaFrame(x,z)
 if(canopy&&u<-54&&u>-73&&v>-14&&v<2)return 1
 const near=easeBank((u+43)/10)
 return easeBank((-u-28)/5)*easeBank((u+59)/4)*easeBank((v+18)/4)*easeBank((6-v-10*near)/4)
}
function shrubScale(x,z,h){
 // Open the front of a bed while keeping the second row at the back.
 const pine=avenuePines(x,z)
 if(pine>0){
 const clump=.5+.5*sin(.58*x+.43*z)*cos(.27*x-.46*z)
 return mix(1,min(1,(.21+.49*clump)/max(h,.1)),pine)
 }
 const space=gardenOpenness(x,z)
 const seats=abs(x-266)<16&&z>31&&z<49
 const limit=seats?4.1:1.36
 if(h>=limit)return 1
 const patch=.5+.31*sin(.45*x+.26*z)+.19*cos(.74*z-.21*x)
 return 1-space*((seats?.72:.68)-.49*patch)
}
function vergeGrowth(x,z,gap=vergeDistance(x,z),bed=sheltered(x,z)){
 if(bed)return [9,1]
 const wave=sin(.489*x+.279*z)*cos(.513*z-.131*x)
 const light=.5+.34*wave+.16*sin(2.5*x-1.867*z)
 const back=easeBank((gap-2.88+wave*.65)/1.42)
 return [mix(.29+light*.94,5.9,back),mix(.386+light*.621,1,back)]
}
function coversWalk(x,z,b=.48){
 return walkMargins.get(floor(x/4)*1024+floor(z/4))?.some(r=>{
 // Inset only the sides of a new path, leaving the connections continuous.
 if(b>=0||r.ground==null)return inside(r,x,z,b)
 let u=x-r.x,v=z-r.z
 return abs(u*r.c-v*r.s)<r.w+b&&abs(v*r.c+u*r.s)<r.d+.016
 })||false
}
function moveAside(x,z){
 if(inPoolArea(x,z)&&poolRadius(x,z)<1.091)return pondMargin(x,z)
 if(!coversWalk(x,z,.571))return [x,z]
 for(let k=1;k<=59;k++)for(let i=0;i<15;i++){
 let a=i*2.401,kd=k*.348,u=x+kd*cos(a),v=z+kd*sin(a)
 if(coversWalk(u,v,.69)||ground(u,v)<-.07)continue
 if(paths.some(r=>!rerouted.has(r)&&inside(r,u,v,.363)))continue
 if(trees.some(([X,Z])=>(u-X)**2+(v-Z)**2<3.443))continue
 if(rooms.some(r=>!r.layer&&inside(r,u,v,1.532))||places.some(p=>!p.layer&&hypot(p.x-u,p.z-v)<1.681))continue
 if(collisions.some(r=>!r.layer&&inside(r,u,v,.476)))continue
 return [u,v]
 }
 return [x,z]
}
function prepareGardens(){
 // Keep the gallery stair accessible when trees are moved away from the lane.
 at(166,606,-.204,()=>reserveWalk(rect(12.177,-13.511,3.153,7.422),false))
 lakePath()
 roundedLane([[121.301,197.892],[118.366,200.115],[113.955,201.511],[109.813,201.966],[107.55,205.098],[108.043,209.211],[106.812,214.038],[102.447,218.221],[98.124,222.542],[94.973,227.894],[93.836,231.744],[95.328,236.419],[94.468,240.788],[90.852,243.694],[86.831,246.177],[85.631,251.557],[84.067,257.918],[82.192,262.712],[77.602,264.138],[70.916,263.414],[67.811,261.502],[67.365,258.253],[68.23,253.862]],2.497,0xb99b61)
 onPlaza(()=>{
 reserveWalk(rect(-55.527,-10.537,9.348,6.446),false)
 roundedLane([[-47.284,-10.117],[-49.451,-10.196],[-52.515,-10.579]],1.922,0xe7cd95,-3)
 })
 at(650,94,.38,()=>reserveWalk(rect(0,0,15.85,17.724),false))
 onAvenue(centralAvenue)
 southPaths()
 at(778,319,-.178,playingFields)
 at(369,172,-1.246,()=>{
 reserveWalk(rect(-10.086,-7.91,16.707,15.486),false)
 reserveWalk(rect(-13.678,4.977,13.172,11.727),false)
 roundedLane([[-4.39,5.396],[-7.139,5.849],[-9.83,4.886]],2.636,0xe3c598,-3)
 })
 at(690,171,PI+.411,()=>{
 roundedLane([[-16.893,6.638],[-9.027,6.576],[.792,6.948],[7.389,7.266],[12.9,9.348],[15.371,11.153],[19.363,12.111],[24.873,9.226],[27.51,8.377]],3.198,0xe3c59e,-3)
 roundedLane([[3.296,7.12],[4.112,10.562],[8.242,14.69],[9.229,17.84],[7.247,21.092],[3.711,24.832],[3.77,30.381],[4.119,33.561]],3.029,0xe0c294,-3)
 })
 at(616,217,PI+.562,()=>{
 reserveWalk(rect(-10.13,-.287,10.41,14.566),false)
 reserveWalk(rect(-6.134,3.881,11.77,6.181),false)
 roundedLane([[-10.135,12.209],[-11.312,8.279],[-13.73,4.973],[-16.693,2.456],[-17.04,-1.231],[-15.898,-2.264],[-10.596,-2.384],[-8.273,-.557],[-6.425,2.243],[-3.914,3.947]],2.255,0xf2cc9b,-3)
 roundedLane([[-17.061,-.907],[-19.516,-2.898],[-20.567,-6.158],[-18.568,-7.573],[-15.407,-6.934],[-13.879,-6.984]],1.774)
 })
 at(417,270,-.176,()=>{
 reserveWalk(rect(0,-13.9,16.84,9.69),false)
 reserveWalk(rect(-1.745,.196,11.8,8.74),false)
 roundedLane([[-14.511,-6.193],[-12.78,-5.347],[-10.216,-9.645],[-6.83,-10.886],[-1.1,-10.94],[5.964,-10.632],[8.35,-12.245],[8.425,-16.419],[7.196,-19.774],[4.852,-22.112],[3.882,-26.561],[3.59,-30.54],[3.549,-33.92],[6.57,-35.188]],1.993)
 roundedLane([[-.51,14.755],[-2.27,10.78],[-1.721,5.146]],2.42,0xe0c396,-3)
 })
 onPlaza(()=>{
 stationPath()
 // From the square, pass 4 and 5, turn left along the middle row, then
 // take the gap between 8 and 9. Both arms end on the paved centreline.
 roundedLane([[-5.51,-10.17],[-5.38,-16.6],[-5.59,-22.67],[-5.71,-27.63]],2.83,0xe9c99d,-3)
 roundedLane([[-21.47,-27.58],[-21.52,-32.65],[-21.21,-37.58],[-21.23,-41.64]],2.89,0xe9c99d,-3)
 roundedLane([[-47.45,-10.257],[-24.676,-10.076],[.044,-10.17],[9.391,-10.094],[12.157,-9.11],[16.61,-5.267],[19.338,-5.763],[21.643,-9.49]],3.115,0xe9c99d,-3)
 // The low edging stops before the turn to the wash yard.
 both(side=>{
 const edge=x=>{
 const z=-10.257+(x+47.45)*.008+side*1.59
 return [x,groundHere(x,z)+.055,z]
 }
 for(let x=-45;x<-27;x+=1.5)beam(edge(x),edge(x+1.49),.132,.085,0xbd945c,-6)
 })
 roundedLane([[21.643,-9.49],[23.188,-11.965],[24.67,-14.772],[26.75,-20.563],[26.728,-27.04]],2.648,0xe9c99d,-3)
 roundedLane([[-7.739,17.902],[-13.529,17.9],[-17.613,18.898],[-21.721,21.293],[-25.55,20.39],[-29.582,17.914],[-33.56,17.94]],2.1,0xe4c99f,-3)
 roundedLane([[10.822,39.285],[16.5,36.06],[18.11,29.78],[18.397,16.191],[18.755,7.191],[18.651,0],[18.565,-4.434],[18.2,-5.425]],2.68,0xe2c596,-3)
 })
 reserveShelter()
 straightWalks.push(...paths.filter(r=>!rerouted.has(r)))
}
function campGardens(){
 for(let i=paths.length-1;i>=0;i--)if(rerouted.has(paths[i]))paths.splice(i,1)
 paths.push(...walkRects)
 if(globalThis.skipTrees)return
 onPlaza(()=>{plazaGardens();wharfWood()})
 at(417,270,-.176,washGrove)
 onPlaza(cabinGardens)
 at(616,217,PI+.562,clinicGarden)
 at(690,171,PI+.411,libraryGarden)
 at(636,68,.38,stagePines)
 onAvenue(avenuePlanting)
 at(369,172,-1.246,musicTrees)
 at(426,366,.56,southGardens)
 at(246,403,.684,saunaPines)
 lakesidePines()
 at(778,319,-.178,touchlineWood)
 sideGardens()
 oldForest()
 approachFoliage()
 gardenBackdrops()
}

function gardenBackdrops(){
 // Keep the rear tree line between the residential lanes and the other clearings.
 dress(44023,()=>{
 for(const [x,z,h,r=1.6] of [[165,67.8,5.6],[193.63,67.88,5.2,1.95],[227.9,43,2.4]]){
 shelterBeds.push({...rect(x,z,1.2,1.2),mature:true})
 understory(x,z,.1,r,1.1,h,1)
 }
 },0)
 // Keep gaps between the first trunks. Frame distant roofs with branches
 // in the rear rows, above eye height where they cross a path.
 dress(53618,()=>{
 for(const [x,z,y,w] of [
 [210,70.5,6.2,5.4],[205.2,114,8.1,6.3],[204,115,9.7,5.7],
 [237.4,87.6,4.3,4.4],[272.3,123.85,4.1,4.1]
 ])crown(x,y,z,w,w*.82,pick([1,2,6]))
 shrub(108,126.9,3.6,3.4,2,ground(108,126.9))
 },0)
 dress(2983,()=>{
 for(const [x,z,h] of [[131.6,118,1.86],[170.8,102.8,2.21],[179.6,91.3,1.78]]){
 shelterBeds.push({...rect(x,z,1.2,1.2),mature:true})
 understory(x,z,.32,.92,.56,h,1)
 }
 understory(272.3,123.85,.32,1.32,.95,4.45,1)
 },0)
 // A second belt behind the stage, beyond the open space at the benches.
 dress(264039,()=>{
 greenBelt([[246,36.4,3.7],[246.7,39.6,4.1],[246.4,42.5,3.9],[247.5,45.8,3.6]],1.47)
 greenBelt([[285,31,3.6],[285.6,34.2,3.9],[285,37.4,3.4],[285.2,40,3.6]],1.56)
 },0)
}

// Sightlines from a few steps off the centreline. Keep the opening at the
// fork but stagger the next group of trees behind it, clear of the paths.
function approachFoliage(){
 dress(411038,()=>{
 onPlaza(()=>{
 // The canopies on the hill between the last cabin and the stage rise
 // above the roofs. The near side of the lane stays open at head level.
 dress(283619,()=>{
 stand([[20,-53,1],[22.5,-56,0],[17.6,-55.8,2],[23.8,-49,1],[10,-18,1,.822]])
 for(let [x,z,h] of [[21.9,-54.6,5.7],[22.8,-53.8,5.5],[21.6,-54.1,5.9],[23.8,-49.7,5.24],[24.1,-49.4,5.8],[18.9,-57.6,3.56],[17.26,-57.44,3.64],[17.77,-57.39,3.24],[11,-17.47,5.78],[10.95,-17.88,5.96],[10.79,-17.14,5.43]])fringe(x,z,5.5,h,pick([1,2,3,6]))
 },0)
 // The rising trail to the pier crosses behind this thicket.
 greenBelt([[2.432,45.648,.687],[4.481,45.911,2.762],[7.023,45.672,3.181]],1.285)
 fringe(2.539,45.267,4.964,3.214,2)
 fringe(3.532,45.515,4.513,5.135,6)
 groveTree(4.411,45.356,1,.806)
 // Behind the northern row of cabins, over the existing low hedge.
 fringe(-2.85,-37.395,4.511,3.213,3)
 fringe(-2.232,-37.446,3.992,3.542,2)
 })
 onAvenue(()=>{
 // The branch opposite the clubs opens onto a bend before the houses.
 greenBelt([[-110.787,27.107,2.83],[-107.767,28.252,3.823],[-105.119,29.167,4.116],[-102.986,30.109,2.752]],1.276)
 fringe(-106.643,28.481,5.096,3.441,1)
 fringe(-104.457,29.256,4.246,4.316,2)
 groveTree(-106.626,28.813,0,.87)
 })
 // The lower boughs hide distant rooftops beyond the two forest trails.
 dress(15168,()=>{
 for(let [x,z] of [[113.1,205.9],[111.57,206.6],[110.4,204.9],[111.33,204.45],[95.01,51.63],[94.6,53.1],[154.3,74.11],[156.59,94.91],[145.1,145.24],[146.21,145.66]]){
 groveTree(x,z,pick([0,1,2]),R(.77,1.05))
 shrub(x,z,3.67,3.081,pick([1,2,6]),groundHere(x,z))
 }
 },0)
 dress(8991,()=>{
 for(let [x,z] of [[141,63.72],[140.71,64.21],[184,155],[183.92,154.5],[200.53,109.76]]){
 groveTree(x,z,2,.93)
 shrub(x,z,x<199?3.69:2.17,2.79,2,groundHere(x,z))
 }
 // The east end of the rear gardens and the open turn at the stage.
 at(690,171,PI+.411,()=>fringe(6.034,17.976,4.127,3.343,2))
 onAvenue(()=>{
 understory(-93.753,13.969,-.24,1.784,.854,1.084,1.036,false)
 shrub(-91.52,14.843,2.35,1.098,3)
 shrub(-92.1,14.76,2.01,.961,1)
 })
 onPlaza(()=>{
 fringe(3.732,45.5,4.327,3.498,3)
 fringe(3.37,45.938,3.631,3.16,2)
 })
 },0)
 dress(2404,()=>{
 onAvenue(()=>understory(-88.04,5.189,.352,1.002,.616,2.741,.973))
 shrub(246.84,75.694,2.889,2.516,3)
 at(690,171,PI+.411,()=>shrub(6.467,18.154,2.629,2.314,1))
 },0)
 dress(9382,()=>{
 onPlaza(()=>{
 fringe(15.541,4.035,4.044,3.61,2)
 fringe(15.755,3.846,4.794,3.772,1)
 })
 onAvenue(()=>{
 understory(-82.76,2.72,-.868,1.052,.681,2.678,.958)

 })
 at(690,171,PI+.411,()=>shrub(8.121,10.286,2.16,2.542,6))
 },0)
 // The upper lane runs behind two lower rows of houses. Small overlapping
 // crowns in the gaps leave sky above the flags on the other side.
 dress(31053,()=>{
 onPlaza(()=>{
 groveTree(-1.898,-34.192,0,.634)
 for(const [x,z,w,h] of [[-2.19,-35.1,3.814,3.119],[-1.52,-34.745,4.073,3.824],[-1.388,-33.588,3.771,4.302],[-2.44,-23.194,3.926,3.594],[-1.944,-23.279,3.743,3.88],[11.027,-32.52,3.94,3.234],[20.027,-29.09,3.868,3.03],[25.355,-32.484,4.735,3.514]])fringe(x,z,w,h,pick([1,2,3]))
 })
 dress(87992,()=>onPlaza(()=>{
 // Arching branches behind the middle row, above the gap between cabins 10 and 11.
 for(const [x,z,w,h] of [[-3.06,-29.57,4.97,4.411],[-3.45,-29.773,4.687,4.432],[-2.291,-30.051,4.527,4.083],[1.117,-31.026,4.62,4.224],[1.003,-30.996,4.768,4.639],[1.966,-29.752,4.847,4.918],[1.693,-29.274,4.61,4.027],[11.72,-31.623,4.68,3.715],[19.746,-28.51,4.28,3.741]])fringe(x,z,w,h,pick([1,2,6]))
 }),0)
 // Keep foliage in the gardens at the backs of the buildings.
 for(const [x,z] of [[148.2,153.2],[149.4,153.82],[150.12,154.04],[148.22,96.62],[148.61,97.38],[93.541,52.694],[95.172,50.867],[146.677,75.248]]){
 groveTree(x,z,0,R(.81,.93))
 shrub(x,z,3.855,3.409,pick([1,2,3,6]),groundHere(x,z))
 }
 shrub(259.197,140.39,2.782,1.491,2)
 onAvenue(()=>{
 fringe(-90.429,14.22,3.781,2.836,2)
 fringe(-69.729,14.763,3.526,3.07,6)
 fringe(-94.401,5.219,3.963,3.528,2)
 })
 },0)
 dress(45313,()=>onAvenue(()=>{
 // Side branches at the corners above the drive into the southern row.
 fringe(-90.79,14.338,3.836,2.08,2)
 fringe(-69.718,14.643,3.855,2.268,3)
 fringe(-90.681,14.251,3.645,2.376,1)
 fringe(-69.263,14.632,3.841,2.219,1)
 fringe(-94.54,5.696,4.279,3.138,2)
 }),0)
 // The northern stand runs along the far bank of the last row.
 dress(4626,()=>{
 for(const [x,z] of [[187.334,42.687],[185.631,41.146],[255.486,62.18],[256.701,65.32]]){
 groveTree(x,z,1,.814)
 shrub(x,z,3.741,3.18,2,groundHere(x,z))
 }
 },0)
 // The ruins disappear behind the pines at the foot of the meadow.
 greenBelt([[54.88,200.78,2.72],[57.641,201.779,4.146],[60.874,202.643,3.037]],1.446)
 fringe(57.428,201.816,5.48,4.057,6)
 groveTree(58.379,201.869,1,.942)
 },0)
}

// Interlocking shrubs have a shadowed centre, irregular leafy edges, and
// occasional stems emerging above or in front of them. All coordinates are
// local, so the same plants can follow a winding path or an angled facade.
function canopyY(x,z){return groundHere(x,z)}
function groveTree(x,z,kind=1,size=.97,spacing=1.54,light=false){
 let [u,_,v]=xyz([x,0,z])
 if(coversWalk(u,v,.398)||trees.some(([X,Z])=>(u-X)**2+(v-Z)**2<spacing*spacing))return
 if(places.some(p=>!p.layer&&hypot(p.x-u,p.z-v)<1.24))return
 if(rooms.some(r=>r.layer===0&&r.sound!=='forest_day'&&r.sound!=='camp_center_day'&&r.sound!=='lake_shore_day'&&inside(r,u,v,1.04)))return
 const y=ground(u,v)
 if(y<-.744)return
 tree(x,z,kind,size,y,light)
 if(light)obstacle(x,z,.326,.326,y-.1,y+4.68)
}
// A shrub has a solid, roughly elliptical core. Fit the whole core alongside
// the nearest walls, even when the lane and the porch have different axes.
// Moving the core also moves the leaf sprays and the collision shape.
// Keep shrub cores behind the backrests, also where a shrub has already
// moved away from a building. The two flower beds start beyond this strip.
const promenadeSpace={x:plaza.m*S+14*plaza.s,z:plaza.n*S+14*plaza.c,c:plaza.c,s:plaza.s,w:10.321,d:18.201}
function fitShrub(u,v,a,r,depth,testOnly=false){
 const walls=[],ca=cos(a0+a),sa=sin(a0+a)
 for(const b of [...rooms,promenadeSpace]){
 if(b.layer||abs(b.x-u)+abs(b.z-v)>2*(b.w+b.d+7))continue
 if(b.sound==='forest_day'||b.sound==='lake_shore_day'||b.sound==='camp_center_day')continue
 const c=ca*b.c+sa*b.s,s=sa*b.c-ca*b.s
 walls.push([b,1.046*hypot(r*c,depth*s),1.046*hypot(r*s,depth*c)])
 }
 function fits(x,z,k){
 for(const [b,w,d] of walls){
 const m=(x-b.x)*b.c-(z-b.z)*b.s,n=(x-b.x)*b.s+(z-b.z)*b.c
 if(abs(m)<b.w+w*k+.067&&abs(n)<b.d+d*k+.067)return false
 }
 return true
 }
 if(testOnly)return fits(u,v,1)
 if(!walls.length||fits(u,v,1))return [u,v,1]
 let best=Infinity,result
 for(let k of [1,.81,.618,.43]){
 for(let j=0;j<15;j++){
 const radius=j*.263,cost=radius+(1-k)*2.438
 if(cost>=best)break
 for(let i=0;i<(j?16:1);i++){
 let t=i*TAU/16,x=u+radius*cos(t),z=v+radius*sin(t)
 if(!fits(x,z,k)||coversWalk(x,z,.577*k)||ground(x,z)<-.63)continue
 if(places.some(p=>!p.layer&&hypot(p.x-x,p.z-z)<1.1*k+.63))continue
 if(paths.some(b=>inside(b,x,z,.521*k)))continue
 best=cost;result=[x,z,k];break
 }
 }
 }
 return result||[u,v,1]
}
function understory(x,z,a,r,depth,h,tint,solid=true){
 let [u,_,v]=xyz([x,0,z])
 let [X,Z,k]=fitShrub(u,v,a,r,depth)
 x+=(X-u)*co-(Z-v)*si;z+=(X-u)*si+(Z-v)*co
 u=X;v=Z;r*=k;depth*=k;h*=.61+.39*k
 let y=ground(u,v)
 if(y<-.69)return
 const normal=[],gap=vergeDistance(u,v,normal),bed=sheltered(u,v)
 const [top,spread]=vergeGrowth(u,v,gap,bed)
 h=min(h,top);r*=spread;depth*=spread
 const narrow=h>1.3&&!bed?.mature?1-easeBank((gap-2.42)/1.81):0
 const plume=1-.315*narrow
 depth*=1-.369*narrow
 if(narrow&&gap>.03&&gap<3.37){
 const reach=min(1.36,3.37-gap)
 for(let amount of [1,.7,.39,.19]){
 const dx=normal[0]*reach*amount/gap,dz=normal[1]*reach*amount/gap
 if(vergeDistance(u+dx,v+dz)<max(gap-.06,r*.64+.23))continue
 if(!fitShrub(u+dx,v+dz,a,r*1.037,depth*1.037,true)||ground(u+dx,v+dz)<-.44)continue
 x+=co*dx-si*dz;z+=si*dx+co*dz;u+=dx;v+=dz;y=ground(u,v)
 break
 }
 }
 // Scale before placing the leaves and collision box. Preserve the tall
 // planting beds that screen service buildings and entrances.
 if(!bed||avenuePines(u,v)>0)h*=shrubScale(u,v,h)
 const col=pick([0x44683a,0x436446,0x466b36,0x406f44,0x375f38])
 const freq=R(.75,1.19),tex=pick([2,2,3,1,6])
 local(x,z,a,()=>{
 const n=8,phase=R(0,TAU)
 let bottom=[],shoulder=[],head=[]
 for(let j=0;j<n;j++){
 let t=j*TAU/n,dx=r*cos(t),dz=depth*sin(t),k=.908+.101*cos(3*t+phase),s=.804+.079*sin(2*t+phase)
 let dy=groundHere(dx*.755,dz*.755)-y
 bottom.push([dx*.787,dy-.226,dz*.767])
 shoulder.push([dx*k,h*(.421+.109*sin(t*3+phase))+dy*.35,dz*k])
 head.push([dx*.69,h*s+dy*.184,dz*.677])
 }
 for(let j=0;j<n;j++){
 const k=(j+1)%n
 face(bottom[j],shoulder[j],shoulder[k],bottom[k],tone(col,tint*.69),-18)
 face(shoulder[j],head[j],head[k],shoulder[k],tone(col,tint*.981),-18)
 face(head[j],[.061*r,h*.95,.13*depth],head[k],null,tone(col,tint*1.183),-18)
 }
 if(h>.98)leafyEdges(r,depth,h,phase,tint,tex)
 if(narrow>.36&&h>1.64)woodEdge(r,depth,h,phase,tex,normal,y)
 if(solid&&h>1.24)obstacle(0,0,r*1.239,depth*1.16,-.182,h*.843)
 for(let j=0;j<6;j++){
 let t=TAU*j/6+phase*.771,X=r*cos(t)*.666,Z=depth*sin(t)*.663
 let w=R(.94,1.36)*plume*max(1.3*spread,r*.925+depth*.385)
 crown(X,h*R(.611,.761),Z,w,h*R(.73,1.08),j===3?3:tex,tint*(j%2?.945:1.089))
 }
 crown(r*.11,.939*h,depth*.05,r*1.72*plume,h*.62,tex,tint*1.11)
 // Side branches, little patches of shade and blades along the uneven verge.
 detail(()=>{
 for(let j=0;j<5;j++){
 let t=TAU*j/5+phase,X=cos(t)*r,Z=sin(t)*depth
 if(j%2===0)crown(X,h*.364,Z,1.64*freq*spread*plume,.822*h,tex,tint*.942)
 let d=1.27+rand()*.36
 grass(X*d,Z*d,R(.342,.898),j===4&&rand()<.353,groundHere(X*d,Z*d)-y)
 }
 },2)
 },y)
}
// The low foliage next to a sapling is broader than the leafy crown above.
function woodEdge(r,d,h,phase,tex,normal,y){
 const u=-normal[0]*co+normal[1]*si,v=-normal[0]*si-normal[1]*co
 const a=atan2(v/d,u/r)
 dress(floor(phase*35341),()=>{
 for(let i=-1;i<=1;i++){
 const b=a+i*.971,x=cos(b)*r*1.046,z=sin(b)*d*1.057
 const [X,,Z]=xyz([x,0,z])
 if(vergeDistance(X,Z)<.32)continue
 const foot=groundHere(x,z)-y
 const size=R(.66,1.16)
 crown(x,foot+size*.427,z,1.87*size,.951*size,tex,1.061)
 crown(x*.836,foot+size*.616,z*.866,1.82*size,1.051*size,pick([1,2,6]),.96)
 if(i===0&&h>2.31){
 const tip=[x*.834+R(-.206,.206),h+.32,z*.894]
 const base=[x*1.04,foot-.103,z*1.04]
 const branch=add(base,mul(sub(tip,base),.411))
 const bark=pick([0xa7a080,0x78604b,0x6e5445])
 tube(base,tip,.073,bark,.036,6,-5,false)
 for(let side of [-1,1]){
 const tail=[x+side*.71*sin(b),h*.738,z-side*.589*cos(b)]
 tube(branch,tail,.046,bark,.016,5,-5,false)
 crown(...tail,1.521,1.338,pick([1,3,6]),1.084)
 }
 }
 }
 },1)
}
function greenBelt(points,depth=1.38,tint=.932,solid=true){
 for(let i=1;i<points.length;i++){
 let [x,z,h]=points[i-1],[u,v,H]=points[i]
 const dist=hypot(u-x,v-z),a=atan2(z-v,u-x),n=max(1,round(dist/2.646))
 for(let j=i===1?0:1;j<=n;j++){
 let t=j/n,offset=j===0||j===n?0:R(-.402,.37)
 let X=mix(x,u,t)+offset*sin(a),Z=mix(z,v,t)+offset*cos(a)
 const size=R(1.74,2.24)
 understory(X,Z,a+R(-.13,.13),max(size,dist/n*.72),depth*R(.8,1.162),mix(h,H,t)*R(.932,1.138),tint*R(.933,1.082),solid)
 }
 }
}
function fringe(x,z,r,h,tex=2,glow=1){
 const [u,_,v]=xyz([x,0,z])
 const bed=sheltered(u,v),k=bed&&!avenuePines(u,v)?1:shrubScale(u,v,h)
 const lift=bed?0:(1-easeBank((vergeDistance(u,v)-2.69)/2.41))*max(0,2.48+r*.415-h)
 crown(x,groundHere(x,z)+(h+lift)*k,z,r*sqrt(k),r*.83*k,tex,glow)
}
function groveFloor(boxes){
 detail(()=>{
 for(let [x,z,w,d,n] of boxes)for(let i=0;i<n;i++){
 let u=R(x-w,x+w),v=R(z-d,z+d)
 let [X,_,Z]=xyz([u,0,v])
 if(paths.some(r=>inside(r,X,Z,.041))||rooms.some(r=>r.layer===0&&inside(r,X,Z,.12)))continue
 const y=ground(X,Z)
 if(y<-.42)continue
 if(i%16===0)local(u,v,rand()*TAU,()=>fern(0,0,R(.47,1.043)),y)
 else grass(u,v,R(.391,1.015),i%11===0,y)
 }
 },2)
}


// The monument, steps, benches and a few rounded roofs belong to the square.
// The two rows beyond the benches deliberately have different breaks.
function plazaGardens(){
 dress(206292,()=>{
 // Western edge. The narrow opening leads to the administration porch.
 greenBelt([[-13.84,-4.92,2.77],[-16.45,-1.36,3.68],[-15.65,4.75,2.544],[-16.59,9.71,3.766],[-15.693,14.41,2.36]],1.7)
 greenBelt([[-12.318,1.79,.618],[-12.2,6.91,1.313],[-11.939,11.036,1.047],[-12.98,13.03,.539]],.856,1.04,false)
 greenBelt([[-14.761,21.524,2.874],[-17.363,25.72,3.113],[-15.44,29.723,3.329],[-17.058,34.35,2.868]],1.77)
 greenBelt([[-11.848,21.432,.922],[-12.656,27.141,1.829],[-12.38,31.636,1.151],[-12.693,34.529,2.026]],1.077)
 greenBelt([[-22.536,-4.634,3.717],[-27.078,-4.458,3.456],[-34.841,-4.611,3.758],[-39.657,-5.114,2.583]],1.546)
 greenBelt([[-24.563,24.91,2.773],[-23.57,27.612,3.345],[-25.991,31.831,2.66]],1.52)
 // Eastern edge. Stagger the opening in the bushes in front of the clinic.
 greenBelt([[12.846,-4.662,3.311],[15.076,-2.29,4.157],[14.64,2.769,3.574]],1.587)
 greenBelt([[21.89,-3.768,3.69],[21.643,2.935,3.069],[22.774,7.91,2.83]],1.572)
 greenBelt([[13.64,9.826,1.981],[14.73,13.542,3.598],[14.125,19.049,3.647],[14.637,24.821,3.582],[14.233,30.523,3.653],[12.912,34.288,2.899]],1.581)
 greenBelt([[11.32,14.493,1.028],[11.685,20.453,.722],[11.695,24.998,1.7],[11.848,29.554,.946]],.883,.953,false)
 // The approach from the main avenue is framed by two small stands.
 greenBelt([[-10.397,34.125,2.457],[-8.063,35.524,2.428],[-6.17,35.783,1.936]],1.04)
 greenBelt([[11.319,34.733,3.157],[8.286,35.783,2.468],[5.671,35.296,1.83]],1.247)
 // Only short groups at the end of the square. The flags remain outlined
 // against the sky, and the cabin windows are visible between the trees.
 greenBelt([[-13.215,-6.071,2.413],[-10.736,-6.427,1.817],[-9.819,-6.511,.826]],1.02)
 greenBelt([[10.399,-6.21,.988],[11.31,-6.225,2.427]],1.072)
 greenBelt([[-3.855,-6.581,.645],[3.51,-6.362,.804]],.718,1.082,false)
 for(let s of [-1,1]){
 for(let i=0;i<8;i++){
 const x=s*(s>0?R(13.57,15.69):R(14.71,18.24)),v=-5+i*5.51+R(-.74,.793)
 if(s<0&&abs(v-18)<2.65||s>0&&abs(v-6.17)<2.97)continue
 groveTree(x,v,i%4===1?2:1,R(.713,.941))
 }
 for(let [x,z,h,r] of [[15.76,-2.445,4.02,5.07],[15.493,3.29,4.476,4.19],[15.579,11.22,4.057,4.814],[15.67,17.591,4.371,5.19],[15.247,21.514,4.131,5.36],[15.158,25.92,4.678,5.113],[15.07,31.19,4.441,4.861],[12.186,34.842,4.219,5.172],[7.373,35.303,3.997,4.989]]){
 fringe(s*x,z,r,h,pick([1,2,3,6]),R(.937,1.094))
 }
 groveTree(8.233*s,35.284,0,1.083)
 groveTree(10.284*s,-5.942,2,.775)
 groveTree(6.267*s,-13.746,1,.559)
 for(let i=0;i<5;i++){
 let z=4.13+i*7.137
 let q=R(10.792,11.748)*s,y=groundHere(q,z)
 shrub(q,z,R(1.287,1.911),i%2?1.248:.747,pick([1,2,3,6]),y)
 }
 }
 for(let i=0;i<5;i++){
 let x=-21.886-i*4.502
 groveTree(x,-5.48,i%2?1:0,R(.811,1.112))
 fringe(x,-5.08,5.661,4.367,pick([1,2,3]))
 }
 dress(726889,()=>{
 greenBelt([[-19.569,12.62,3.553],[-20.385,16.664,3.576]],1.205)
 greenBelt([[-12.042,15.278,1.436],[-15.751,15.57,2.064]],1.043)
 greenBelt([[23.23,8.362,3.522],[21.631,10.857,2.697]],1.181)
 greenBelt([[5.11,-17.63,2.946],[6.519,-20.1,3.606]],1.464)
 greenBelt([[-8.105,-15.9,.972],[-8.208,-20.8,1.164]],1.522)
 for(let [x,z] of [[5.478,-19],[-7.978,-16.413],[19.834,10.243],[-21.643,16.799]]){
 fringe(x,z,5.4,4.134,2)
 fringe(x+.615,z+.684,4.38,3.27,1)
 }
 },0)
 dress(41272,()=>{
 greenBelt([[20.076,-14.713,2.548],[21.342,-18.424,2.732]],1.038)
 fringe(17.534,-10.267,5.16,4.007)
 fringe(17.126,-9.19,4.643,3.241,6)
 fringe(17.633,-8.772,3.263,2.265,2)
 fringe(18.103,-8.741,4.12,3.016,3)
 fringe(14.712,5.196,5.379,4.386)
 fringe(14.712,5.196,3.973,3.813,1)
 fringe(15.875,9.876,4.673,4.186,3)
 fringe(19.116,-11.233,4.319,3.454,6)
 fringe(-16.582,5.943,4.91,3.136,1)
 greenBelt([[-28.67,23.296,2.753],[-25.195,24.723,2.97]],1.356)
 greenBelt([[-16.635,12.927,3.995],[-14.734,15.381,3.376]],1.19)
 fringe(-13.489,16.087,4.834,4.364,3,.96)
 greenBelt([[16.848,-13.312,3.53],[17.661,-16.088,3.97],[17.61,-21.767,3.001]],1.459)
 fringe(17.86,-13.826,4.03,3.655,3,.963)
 greenBelt([[35.605,-13.6,.347],[39.011,-9.648,.466],[40.007,-5.522,.678]],.597,1.118,false)
 greenBelt([[9.957,-38.141,3.478],[13.081,-36.916,4.1],[17.629,-37.824,3.841]],1.436)
 for(let [x,z] of [[10.12,-36.93],[13.728,-38.55],[17.217,-36.713],[19.13,-14.216]])groveTree(x,z,0,.937)
 },0)
 dress(11522,()=>{
 // Overhanging crowns at the bend to the infirmary and behind the flags.
 fringe(15.372,.227,5.356,3.82,1)
 fringe(13.247,2.084,4.55,3.083,3)
 fringe(13.861,-6.137,5.634,4.184,3)
 fringe(16.752,-6.77,5.26,3.763,1)
 fringe(-17.622,-10.296,5.832,4.274,6)
 fringe(-14.211,-9.411,4.432,3.324,2)
 fringe(-13.675,-8.632,4.412,3.431,6)
 fringe(-16.138,19.69,5.268,4.21,3)
 fringe(-17.711,20.568,5.494,4.773,1)
 fringe(15.294,7.626,4.679,3.784,1)
 fringe(14.414,6.586,4.942,3.752,3)
 greenBelt([[15.79,9.424,3.344],[16.158,10.799,3.321]],.757)
 greenBelt([[13.573,3.342,2.251],[12.972,3.672,1.834]],.647)
 },0)
 groveFloor([[-14.87,5.14,4.34,10.773,281],[-15.1,27.981,4.434,8.076,261],[13.792,18.671,2.647,16.83,407],[.226,-6.336,4.94,1.12,74]])
 },0)
}
function wharfWood(){
 dress(514335,()=>{
 // Two overlapping banks close the straight view of the jetty. From the
 // avenue, the path disappears first to the left, then behind a birch.
 greenBelt([[-24.723,47.352,2.48],[-19.736,46.831,2.843],[-15.434,47.113,2.416]],1.473)
 greenBelt([[-9.514,51.85,2.672],[-5.43,50.635,3.029],[-1.017,51.645,2.544],[-1.924,53.062,2.316]],1.563)
 greenBelt([[4.247,45.438,1.072],[7.263,45.91,2.94],[11.47,46.274,2.377],[18.581,46.348,3.158],[24.344,46.071,2.353]],1.393)
 greenBelt([[9.389,49.823,1.437],[9.36,53.346,3.32],[6.083,57.866,2.745],[1.04,61.324,2.997],[-2.284,64.813,2.017]],1.589)
 greenBelt([[-14.88,58.41,2.835],[-10.664,56.413,2.365],[-6.63,55.787,2.209]],1.68)
 greenBelt([[-22.16,62.341,2.98],[-15.069,66.01,3.166],[-11.65,64.859,2.167],[-10.16,68.413,2.082],[-6.982,71.367,1.742]],1.688)
 greenBelt([[11.828,64.463,2.862],[19.23,61.326,3.121],[27.024,62.487,2.469],[32.51,60.872,2.794]],1.849)
 const avoid=(x,z)=>z<45||z>70||x< -1.91-(z-43)*1.207||z>64.55&&x>1.574&&x<10||abs(x-wharfTrail(z))<3.236*hypot(1,wharfTrail(z+.51)-wharfTrail(z-.49))
 for(let [x,z,t,k] of [[-.182,52.574,2,1.193],[5.82,46.149,0,.908],[9.69,55.16,2,1.088],[-5.26,55.274,0,.886],[-9.94,62.742,1,.766],[-2.563,64.08,2,.814],[-7.395,70.64,0,.894]])groveTree(x,z,t,k)
 for(let i=0;i<233;i++){
 let x=R(-28.7,32.476),z=R(44.743,69.634)
 if(avoid(x,z))continue
 if(i%4!==1)groveTree(x,z,i%5?1:0,R(.764,1.164),2.638,i%4===0)
 else shrub(x,z,R(1.83,4.813),R(1.24,3.58),pick([1,2,3,4,6]),groundHere(x,z))
 }
 for(let i=0;i<51;i++){
 let x=R(-14.42,16.47),z=R(46.49,68.966)
 if(avoid(x,z))continue
 fringe(x,z,R(3.776,5.37),R(3.724,5.629),pick([1,2,4,6,12]),R(.937,1.108))
 }
 groveFloor([[.41,56.98,22.743,11.531,943],[1.689,66.213,9.819,3.618,177]])
 },0)
}

// Repeated small groups, rather than a single stand along an entire road.
function stand(points,low=false){
 for(let [x,z,k=1,size=R(.833,1.062),gap=1.52] of points)groveTree(x,z,k,size,gap,low)
}
function washGrove(){
 dress(174685,()=>{
 // A sunlit patch at the taps. Keep a walk-in recess in the bushes opposite
 // the canopy and the little stone beside it (day 5, early morning).
 greenBelt([[-8.111,-2.881,2.947],[-8.411,-4.668,4.327],[-7.579,-6.419,3.65],[-5.543,-6.859,1.472]],1.46)
 greenBelt([[-6.43,-4.689,3.741],[-2.154,-4.335,3.619],[1.061,-4.487,3.478],[6.113,-3.348,3.947],[9.589,-5.471,3.947],[11.359,-9.222,3.956]],1.014)
 greenBelt([[-2.47,-7.177,1.34],[.633,-6.856,.775]],1.044,.958,false)
 oval(-3.807,.089,-7.54,.327,.229,.276,0x928374,7,4,-6)
 greenBelt([[10.816,-12.246,3.768],[10.438,-17.984,3.845],[9.446,-23.617,3.727],[6.463,-26.437,2.431],[8.818,-28.518,2.645]],1.109)
 greenBelt([[11.773,-8.489,2.65],[14.131,-9.167,3.534],[16.818,-9.643,1.96]],1.372)
 greenBelt([[-18.18,-21.592,1.77],[-14.407,-19.386,2.813],[-9.278,-19.774,1.753],[-4.216,-18.892,1.336],[.024,-19.936,2.426],[3.778,-18.793,.893]],1.402)
 greenBelt([[-12.771,-24.288,3.69],[-8.433,-21.813,3.774],[-5.896,-21.01,3.116]],1.373)
 greenBelt([[-8.434,-7.86,2.775],[-6.036,-8.026,1.973]],.728)
 fringe(10.282,-8.915,4.371,2.817,3)
 fringe(9.639,-6.706,5.11,4.805,1)
 fringe(9.139,-5.357,5.31,5.486,2)
 fringe(-9.011,-10.458,2.946,2.538,3)
 fringe(4.403,-18.951,3.078,2.873,1)
 fringe(4.281,-21.331,4.013,3.325,2)
 dress(631,()=>understory(4.49,-18.886,.06,1.723,1.195,3.341,.943),0)
 greenBelt([[-9.659,-13.859,1.536],[-11.041,-16.889,1.243]],1.26)
 greenBelt([[-19.933,-16.356,2.841],[-14.13,-14.937,2.977],[-13.38,-10.797,1.894]],1.409,.843)
 greenBelt([[-9.74,-31.022,2.752],[-6.164,-29.884,3.468],[-3.815,-28.033,3.774],[.214,-28.667,3.266],[1.517,-23.569,1.964]],1.873)
 stand([[-5.88,-5.145],[-1.245,-4.161,0],[2.073,-4.153],[7.961,-3.573,1,.952],[8.22,-6.742,1],[9.865,-11.1],[9.774,-15],[10.329,-20.757,2],[-9.344,-6.351],[-13.92,-11.3,0],[-8.169,-18.72],[-5.768,-19.687],[.279,-18.813],[3.534,-19.028],[6.701,-24.92],[-16.38,-18.86],[-11.876,-17.603]])
 stand([[-14.854,-23.721],[-10.548,-22.674],[-7.424,-20.236],[-4.633,-23.195],[-.371,-22.19],[1.875,-23.06],[.265,-27.44],[-5.923,-29.229],[-9.429,-27.739],[-13.166,-28.943],[-16.65,-26.648],[-11.2,-32.251],[-4.762,-25.753],[6.787,-13.942,2],[7.743,-9.6,0],[5.29,-5.176,1]],true)
 for(let [x,z,r,h] of [[-2.676,-5.114,4.737,3.473],[6.111,-3.83,4.089,3.731],[9.123,-15.6,4.862,3.625],[-13.91,-15.72,3.922,3.112],[-7.133,-6.309,4.239,3.411],[-2.339,-27.43,5.925,4.023]])fringe(x,z,r,h)
 groveFloor([[-7.91,-15.284,2.6,5.89,62],[.381,-17.385,5.373,1.384,51],[.149,-8.019,8.82,1.254,67],[7.317,-15.73,.307,2.684,13],[-1.289,-24.591,4.472,5.573,65]])
 },0)
}


// Three neighbouring rows of cabins. The view along each lane is open;
// pines behind the doorways and staggered groups between the rows give
// each little porch its own background.
function cabinGardens(){
 dress(32968,()=>{
 // First lane. One can still walk behind the A-frame and through the lilac.
 greenBelt([[-61.596,-19.651,3.532],[-61.777,-14.169,4.038],[-61.627,-10.314,3.885],[-60.19,-6.127,2.972]],1.345)
 greenBelt([[-60.554,-3.735,2.661],[-59.755,-4.974,2.181]],1.13)
 greenBelt([[-42.221,-4.268,2.261],[-36.466,-4.012,2.824],[-29.941,-4.562,1.041],[-24.693,-4.433,1.454]],1.244)
 greenBelt([[15.631,-10.996,3.021],[17.605,-8.519,3.652],[19.628,-11.641,3.823]],1.11)
 stand([[-51.763,-15.756,1],[-50.718,-14.084,1],[-52.373,-5.912],[-44.098,-5.451,2],[-36.751,-6.636],[-30.836,-5.746,0],[-26.53,-5.772,1],[-22.863,-5.841,1],[-13.231,-5.071],[-17.895,-5.426],[-28.611,-15.143],[-38.557,-13.921],[-25.94,-20.533],[-25.803,-15.32],[19.038,-12.259],[20.762,-13.865,2]])
 for(let [x,z,r,h] of [[-60.407,-10.899,6.624,5.152],[-51.059,-16.081,5.773,4.435],[-53.316,-5.372,4.921,3.791],[-39.934,-4.067,5.411,4.718],[-34.131,-5.122,4.685,5.281],[19.914,-11.927,4.592,3.747]])fringe(x,z,r,h)
 for(let [x,z,h] of [[-38.933,-17.877,2.609],[-28.054,-16.356,2.391],[-26.183,-20.848,1.619],[-15.044,-15.455,.781],[-37.887,-14.199,.877],[-24.267,-6.591,.892],[-40.35,-6.79,.882]]){
 understory(x,z,.127,1.376,.852,h,1.089)
 }
 dress(96195,()=>{
 bench(-34.35,-8.32,PI,2.192)
 stand([[-44.614,-16.374,1,1.12],[-46.353,-14.264,1,.884],[-47.432,-20.146,1,1.22],[-50.088,-18.417,2],[ -32.47,-6.416,1,1.046],[-37.123,-5.871,1,1.134],[-41.438,-6.611,1,.874]])
 greenBelt([[-52.631,-15.708,1.718],[-48.312,-17.925,1.324],[-43.828,-18.114,1.839],[-39.824,-18.673,2.615]],1.113)
 greenBelt([[-60.898,-6.417,2.113],[-59.721,-4.153,1.261]],.917)
 groveFloor([[-44.733,-16.021,5.398,3.462,91],[-34.328,-6.615,6.673,1.112,41],[-50.829,-13.695,1.424,1.869,34]])
 },0)
 // Taper the two rows of little back gardens towards the flags. Keep the
 // gap above Genda open, including the city variant of the square.
 greenBelt([[-50.442,-23.531,3.014],[-38.92,-22.3,1.367],[-32.219,-22.644,2.081]],1.027)
 greenBelt([[-29.721,-22.581,1.507],[-24.624,-22.996,2.583],[-19.569,-22.98,1.148]],.973)
 greenBelt([[-23.927,-36.903,2.432],[-31.066,-37.857,3.116],[-39.21,-37.459,1.624],[-43.691,-37.669,2.816]],1.196)
 greenBelt([[-16.392,-37.695,2.761],[-11.818,-37.618,3.282],[-5.127,-37.41,2.207]],1.091)
 greenBelt([[-1.119,-37.472,1.327],[2.737,-37.672,2.387],[7.351,-37.688,2.578]],.974)
 for(let [x,z] of [[-35.023,-32.366],[-24.58,-31.426],[-8.23,-31.568],[1.94,-32.113],[11.683,-34.21],[-34.232,-47.592],[-24.162,-47.172],[-14.442,-46.84],[-5.32,-46.717]])greenBelt([[x,z+1.279,1.842],[x+.322,z-1.465,x<0&&x>-2?4.63:2.973]],1.029)
 stand([[-46.126,-23.415],[-27.468,-23.153],[-19.751,-22.049],[-34.079,-32.355,2],[-23.713,-35.152],[-8.495,-31.812],[-7.635,-37.509,1,.679],[1.826,-33.854,1,.414],[8.747,-35.787,1,.724],[-15.329,-37.471],[-28.448,-38.067],[-38.774,-37.772],[-46.153,-35.976],[-32.53,-45.625,0],[-24.403,-46.329],[-14.487,-46.743,2],[-4.945,-48.141,1,.433]])
 // The stage is beyond this spur of forest. The dormitories have windows
 // and a lawn on the other side, with space to pass behind the last cabin.
 greenBelt([[-45.879,-49.332,2.668],[-44.746,-43.587,3.014],[-46.934,-37.191,2.237]],1.611)
 greenBelt([[-58.67,-33.406,3.817],[-53.773,-33.17,4.163],[-49.086,-33.805,2.466]],1.553)
 greenBelt([[3.813,-54.277,2.372],[5.057,-48.847,3.857],[5.166,-45.309,3.158],[7.524,-44.051,2.312]],1.429)
 greenBelt([[9.349,-52.847,4.021],[13.471,-48.837,4.671],[13.183,-42.773,4.085],[10.567,-39.2,3.779]],1.714)
 stand([[-43.766,-46.882],[-42.518,-50.187],[-40.675,-53.07],[-36.144,-54.67],[-31.342,-53.489],[-26.032,-55.98],[-22.93,-51.3],[-17.47,-53.16],[-8.83,-53.46,1,.712],[-4.2,-54.02,1,.498],[-1.36,-52.457,1,.587],[2.513,-52.613,1,.537],[5.283,-49.721,1,.638],[6.386,-45.512,1,.717],[9.232,-47.123,1,.673],[12.591,-51.463],[11.817,-41.321,2]],true)
 for(let [x,z,r,h] of [[-46.376,-42.567,4.913,3.514],[1.556,-32.467,3.643,4.394],[2.237,-35.172,5.155,4.752],[-23.911,-32.118,4.473,3.931],[-8.172,-32.36,4.831,3.52],[5.554,-50.469,4.557,4.118],[5.176,-46.247,4.875,3.799],[12.676,-48.994,5.813,5.234],[11.618,-43.663,5.31,4.375]])fringe(x,z,r,h)
 groveFloor([[-33.216,-6.76,10.517,1.21,85],[-35.394,-13.586,11.672,1.96,74],[-23.554,-22.458,6.213,1.488,52],[-16.453,-37.448,28.447,1.39,149],[-21.11,-44.169,26.733,1.447,117],[-14.995,-28.889,32.017,1.58,124]])
 },0)
}


function clinicGarden(){
 dress(774932,()=>{
 dress(13152,()=>{
 greenBelt([[-7.225,12.969,3.332],[-5.513,12.666,3.158],[-1.86,10.391,2.437]],1.069)
 dress(124012,()=>{
 // Between the two turns, leaving the path to cabin 12 on its right.
 understory(-10.861,16.124,-.135,1.819,.788,2.732,.944)
 understory(-8.943,15.986,.371,1.482,.751,3.346,.979)
 fringe(-9.137,15.31,4.54,3.218,2)
 },0)
 fringe(-6.866,12.676,4.735,3.768)
 fringe(-6.026,11.677,4.855,3.648,3)
 },0)
 // The west gable, high windows and the open porch form one continuous
 // silhouette. The shade is concentrated along the outer edge of the lawn.
 greenBelt([[-19.187,6.891,3.173],[-20.509,1.711,4.254],[-22.971,-2.679,3.785],[-24.925,-8.131,3.194]],1.415)
 greenBelt([[-19.217,6.9,2.741],[-16.637,7.792,3.751],[-14.672,8.36,2.53]],1.178)
 greenBelt([[-9.682,-10.331,3.631],[-9.019,-5.971,2.335]],1.031)
 greenBelt([[-12.312,-4.646,3.801],[-16.52,-4.664,3.568],[-17.484,-4.887,2.098]],.739)
 greenBelt([[-5.274,-12.753,2.763],[1.326,-13.669,3.621],[5.031,-11.654,2.466]],1.437)
 greenBelt([[-6.279,13.39,3.212],[-4.849,13.706,3.77],[-3.944,14.665,3.908]],.924)
 stand([[-19.892,4.7],[-20.027,.079,0],[-23.476,-5.319],[-18.264,-4.771,2],[-11.487,-5.237],[-8.557,-9.644],[-.143,-12.18],[-16.93,7.21,0],[-8.276,17.667,2],[-11.631,16.11],[-14.652,13.161,0]])
 for(let [x,z,r,h] of [[-19.894,4.168,5.882,4.494],[-17.811,7.66,4.394,4.117],[-20.987,.742,5.776,5.126],[-15.344,-5.344,4.783,4.302],[-12.914,-5.185,5.932,3.567],[-8.689,-6.142,4.425,3.587],[-8.811,17.114,6.214,4.474],[-8.393,16.796,5.7,4.193],[-4.314,14.377,5.465,4.117]])fringe(x,z,r,h)
 groveFloor([[-12.126,-4.736,5.33,1.149,51],[-14.178,7.196,2.66,1.432,43],[-16.867,3.392,2.33,1.349,34],[-8.914,1.671,1.719,2.842,55],[-3.081,1.42,3.764,.746,47]])
 },0)
}


function libraryGarden(){
 dress(377421,()=>{
 // The reading terrace faces the alley. A grassy path around a clump of
 // pines leads to the bandstand; it first comes into view beyond the bend.
 greenBelt([[-24.46,-2.364,3.521],[-21.663,3.239,2.936],[-20.137,6.733,3.584],[-21.714,10.887,3.421],[-17.347,13.594,2.826],[-11.773,11.73,3.277],[-6.269,10.478,2.492]],1.713)
 greenBelt([[-19.462,-6.387,3.617],[-17.124,-1.699,2.866],[-17.383,3.318,2.176]],1.283)
 greenBelt([[-14.717,-8.441,2.416],[-15.008,-13.526,3.618],[-9.074,-15.141,3.247],[-5.687,-14.361,2.197],[1.495,-14.993,2.631],[6.553,-13.775,1.452]],1.504)
 greenBelt([[-15.895,.296,1.678],[-14.093,1.746,.673]],1.114)
 greenBelt([[-7.627,4.83,.681],[-4.939,4.672,.462]],.62,1.072,false)
 greenBelt([[11.962,5.136,2.173],[14.343,6.873,3.19],[16.577,7.614,3.31],[19.921,7.638,3.865],[22.234,5.861,3.916]],1.105)
 greenBelt([[22.738,14.823,3.167],[18.745,15.551,3.183],[14.37,17.758,3.773],[12.27,23.334,3.929],[12.547,27.113,2.781]],1.416)
 greenBelt([[7.984,10.246,1.646],[10.767,11.948,2.948],[13.768,14.819,3.722]],1.133)
 greenBelt([[-14.35,17.417,3.732],[-9.264,17.918,4.428],[-3.837,17.431,4.376],[.131,18.623,4.516],[3.994,17.204,3.957]],1.941)
 dress(7331,()=>understory(5.669,18.911,-.534,1.717,1.133,4.563,.964),0)
 greenBelt([[-6.422,12.753,2.678],[-1.756,11.406,3.712],[.653,13.531,3.063],[2.319,14.711,2.622]],1.514)
 greenBelt([[-8.818,24.962,2.555],[-4.832,23.172,3.577],[-.345,22.371,3.821],[2.594,21.041,2.606]],1.422)
 stand([[-19.883,3.466,0],[-17.861,1.831],[-16.529,-6.314],[-11.126,-13.335],[-8.143,-14.47,2],[-3.381,-14.728],[5.311,-13.79],[13.196,6.267,0],[17.748,7.322],[11.538,13.129],[-5.844,11.297,0],[.866,12.885],[-11.624,13.164,2],[-3.47,15.941],[4.426,17.281,0],[.017,20.381,1]])
 stand([[-22.915,8.563],[-23.145,-.159],[-13.42,-17.738],[-5.337,-18.141],[15.581,16.572],[14.064,21.403],[10.351,24.863],[-6.781,19.57],[-11.692,19.977],[-6.622,22.139],[-2.17,23.16],[7.13,12.881,2]],true)
 for(let [x,z,r,h] of [[-19.418,2.351,5.564,3.983],[-16.239,-6.134,5.719,3.513],[15.837,6.751,5.497,3.777],[19.973,7.59,4.851,3.941],[-7.448,13.271,5.794,4.022],[-7.174,17.446,6.284,4.974],[-3.782,17.07,6.731,5.74],[.753,18.23,6.733,5.423],[4.101,17.523,5.813,5.288],[5.256,18.017,4.226,4.211],[-.671,13.127,5.668,4.417],[12.597,17.884,6.055,4.397]])fringe(x,z,r,h)
 groveFloor([[-13.81,.718,2.187,4.636,53],[-9.674,11.383,8.577,2.134,74],[13.471,9.766,7.172,3.75,87],[3.682,17.923,8.321,6.721,84]])
 },0)
}
function stagePines(){
 dress(273636,()=>{
 // Between the wings, provide room for the steps, notice board and aisles.
 greenBelt([[-16.779,-6.122,3.614],[-14.661,.781,3.531],[-13.276,6.981,2.19],[-15.62,13.787,2.438],[-13.864,20.218,3.117],[-8.117,21.512,3.583]],1.622)
 greenBelt([[-17.443,23.481,3.782],[-10.682,23.435,3.901],[-6.698,24.382,3.254],[-5.53,22.004,2.579]],1.524)
 greenBelt([[10.423,-5.854,2.576],[13.754,-.846,3.52],[12.679,4.828,2.143],[15.845,9.333,2.248],[14.383,15.714,3.044],[11.217,20.688,3.386],[6.887,22.711,3.244],[3.898,26.777,3.912]],1.751)
 greenBelt([[9.078,9.823,1.327],[10.367,12.673,1.707],[9.408,16.647,1.114]],1.218)
 greenBelt([[-14.657,-9.31,2.788],[-10.674,-9.973,3.468],[-4.722,-10.846,2.875],[.787,-9.467,3.067],[6.922,-9.658,3.686],[9.864,-8.185,2.377]],1.314)
 stand([[-12.536,2.987],[-11.744,8.178,2],[-12.442,16.383],[-8.788,18.992],[-4.038,22.188,0],[8.227,19.765],[11.722,15.831,2],[12.419,6.933],[11.663,1.143],[10.461,-2.816],[9.028,-5.104,2],[-12.756,-5.178,2]])
 stand([[-16.733,2.652],[-15.446,10.738],[-13.637,19.892],[-8.501,22.081],[-7.243,24.586],[5.909,23.053],[13.72,18.614],[15.978,13.097],[16.087,7.125],[15.292,2.226],[12.811,-3.586],[-9.086,-9.274],[-5.102,-10.222],[.99,-9.207],[5.763,-9.171],[8.771,-8.43]],true)
 for(let [x,z,r,h] of [[-11.482,21.712,5.6,4.449],[-5.385,24.317,5.85,4.598],[-4.822,21.791,5.37,3.816],[12.312,19.062,6.112,4.269],[6.041,23.884,6.423,4.467],[13.146,-.915,5.484,4.576]])fringe(x,z,r,h)
 groveFloor([[-9.448,9.842,2.461,6.816,68],[10.312,10.814,2.209,7.843,64],[10.977,-1.976,1.611,4.426,43],[-4.162,18.312,3.211,4.021,56],[4.783,18.138,2.961,4.786,63]])
 },0)
}


// Foliage uses crossed quads. A trunk may clear a bend while a low bough
// still cuts through a walker's face. Move such quads out to the verge as
// intact planes before applying the indoor constraints and exporting.
function clearPromenade(p,i){
 const r=promenadeSpace
 if(abs(p[i]-r.x)>26||abs(p[i+2]-r.z)>28)return
 let left=1e4,right=-1e4,front=1e4,back=-1e4,low=1e4,high=-1e4
 for(let k=i;k<i+12;k+=3){
 const x=p[k]-r.x,z=p[k+2]-r.z,u=x*r.c-z*r.s,v=x*r.s+z*r.c
 left=min(left,u);right=max(right,u);front=min(front,v);back=max(back,v)
 low=min(low,p[k+1]);high=max(high,p[k+1])
 }
 if(low>2.113||high<.06||left>=r.w||right<=-r.w||front>=r.d||back<=-r.d)return
 let a=right+left<0?-r.w-right:r.w-left,b=front+back<0?-r.d-back:r.d-front
 if(abs(a)<abs(b))b=0;else a=0
 for(let k=i;k<i+12;k+=3){p[k]+=r.c*a+r.s*b;p[k+2]+=r.c*b-r.s*a}
}
function trimWalk(p,i){
 let low=min(p[i+1],p[i+4],p[i+7],p[i+10])
 const high=max(p[i+1],p[i+4],p[i+7],p[i+10])
 if(low>5.9||high<.797)return
 let x=(p[i]+p[i+6])*.5,z=(p[i+2]+p[i+8])*.5
 // Some older paved streets are long rectangles. Measure clearance to
 // the street axis, not to the middle of the rectangle.
 if(low<2.31){
 for(let b of pavedStreets){
 const dx=x-b.x,dz=z-b.z
 if(abs(dx*b.c-dz*b.s)>b.w+4.5||abs(dx*b.s+dz*b.c)>b.d+.18)continue
 shiftBranch(p,i,b,0,low,x,z)
 low=min(p[i+1],p[i+4],p[i+7],p[i+10])
 if(low>=2.31)return
 x=(p[i]+p[i+6])*.5;z=(p[i+2]+p[i+8])*.5
 }
 }
 const list=walkMargins.get(floor(x/4)*1024+floor(z/4))
 if(!list)return
 let nearest=null,best=26
 for(let r of list){
 if(r.ground==null||low>r.ground+2.31||high<r.ground+.866)continue
 let d=(r.x-x)**2+(r.z-z)**2
 if(d<best){nearest=r;best=d}
 }
 if(!nearest)return
 if(abs((x-nearest.x)*nearest.s+(z-nearest.z)*nearest.c)>1.88)return
 shiftBranch(p,i,nearest,nearest.ground,low,x,z)
}
function shiftBranch(p,i,nearest,y,low,x,z){
 const {c,s,w}=nearest
 let side=((x-nearest.x)*c-(z-nearest.z)*s)<0?-1:1
 let push=0
 for(let k=i;k<i+12;k+=3){
 let u=((p[k]-nearest.x)*c-(p[k+2]-nearest.z)*s)*side
 push=max(push,min(w*.796,1.887)-u)
 }
 if(!push)return
 let lift=y+2.33-low,dx=0,dz=0
 if(low<y+.451||lift>push){dx=push*c*side;dz=-push*s*side;lift=0}
 for(let k=i;k<i+12;k+=3){p[k]+=dx;p[k+2]+=dz;p[k+1]+=lift}
}



// Tangent branches around the dark centre of the shrubs. These are visible
// from the side at walking height, where cross cards alone leave flat gaps.
function leafyEdges(r,d,h,phase,tint,tex){
 detail(()=>{
 const n=9
 for(let j=0;j<n;j++){
 let a=j*TAU/n+phase,sa=sin(a)
 let half=.714+.151*sin(a*3),q=.41+.066*sin(a*4+phase)
 const tip=(k,y,rho)=>[r*rho*cos(a+k),y*h,d*rho*sin(a+k)]
 face(tip(-half,q-.398,.948),tip(half,q-.38,.916),tip(half,q+.414,1.051),tip(-half,q+.451,1.039),tone(white,tint*(.935+.11*sa)),j%3===1?3:tex)
 }
 },1)
}
