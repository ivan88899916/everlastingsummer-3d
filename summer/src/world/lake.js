// A separate woodland pool. Days 2 and 6 describe the walk and the water,
// but don't pin it on the map. The new trail passes through a gap in the
// western fence; the lake cannot be seen from the clubhouse.
const poolX=56.187,poolZ=48.117
function inPoolArea(x,z){return x>8&&x<104&&z>14&&z<82}
function poolOutline(a){return 1+.071*sin(3*a+.7)+.053*cos(5*a-.6)+.036*sin(8*a)}
function poolRadius(x,z){
 const u=(x-poolX-.175*(z-poolZ))/21.631,v=(z-poolZ)/14.415
 return hypot(u,v)/poolOutline(atan2(v,u))
}
function poolPoint(a,t=1){
 const r=t*poolOutline(a),v=14.415*r*sin(a)
 return [poolX+21.631*r*cos(a)+.175*v,poolZ+v]
}
function pondMargin(x,z){
 const u=(x-poolX-.175*(z-poolZ))/21.631,v=(z-poolZ)/14.415
 const t=atan2(v,u)
 for(let i=0;i<12;i++){
 const p=poolPoint(t+.263*sin(i*2.51+x),1.12+.459*abs(sin(z+x*.374+i*1.873)))
 if(!coversWalk(...p,1.03))return p
 }
 return poolPoint(t,1.792)
}
const lakeTrail=[[135.32,116.3],[135.8,111.93],[135.211,107.816],[130.342,104.656],[125.724,99.83],[121.321,93.453],[122.481,87.117],[119.453,82.153],[112.852,80.541],[106.886,79.435],[100.676,78.133],[95.443,74.244],[94.073,67.377],[97.143,61.647],[94.781,56.434],[88.618,56.736],[81.931,62.648],[77.184,63.14],poolPoint(.92,1.166)]
function forestPool(){
 flat(poolX,-.91,poolZ,58.236,39.765,0x3c8d8d,-8)
 // Open wicket on the side of the path. The short return leaves the
 // original brick piers in place and allows free movement both ways.
 local(106.886,79.435,-.16,()=>{
 both(s=>{
 solid(0,1.077,1.498*s,.36,2.161,.412,0xa66a45,-4)
 box(0,2.178,s*1.498,.463,.102,.507,iron)
 })
 local(1.274,1.311,.094,()=>{
 both(s=>box(0,.292+(s+1)*.703,0,2.524,.059,.063,0x426150))
 for(let i=0;i<17;i++){
 let x=(i-8)*.152
 box(x,.999,0,.03,1.723,.033,0x476957)
 }
 obstacle(0,0,2.515,.085)
 beam([-1.226,.293,0],[1.222,1.713,0],.051,.053,0x425c52)
 })
 })
}
function lakePath(){
 roundedLane(lakeTrail,1.89,0xc6a969)
 reserveWalk(rect(74.526,61.316,6.757,5.899),false)
 const room={...rect(54,47,62.11,54.47),layer}
 approaches.push({room,path:lakeTrail.map(([x,z])=>({x,z,base:ground(x,z),layer})),radius:3.533})
}
function lakesidePines(){
 // An uneven second skyline, a low shelf of willow scrub and a few
 // isolated overhanging trees leave some sunlit bank below the forest.
 dress(418942,()=>{
 for(let [n,t,r] of [[39,1.35,.131],[51,1.669,.176],[49,2.067,.253]]){
 for(let i=0;i<n;i++){
 const a=(i+R(-.365,.38))*TAU/n
 const [x,z]=poolPoint(a,t+R(-r,r))
 if(x<2||z<7||x>91||z>80||a>.48&&a<1.17&&t===1.35)continue
 groveTree(x,z,pick([1,1,1,0,0,2]),R(.79,1.22),2.26,t>1.54)
 }
 }
 for(let [a,b] of [[1.264,2.613],[2.735,4.915],[5.093,6.682]]){
 const points=[],n=Math.ceil((b-a)*6.71)
 for(let i=0;i<=n;i++){
 let phi=mix(a,b,i/n),[x,z]=poolPoint(phi,1.281+.076*sin(7*phi))
 points.push([x,z,R(1.402,3.326)])
 }
 copse(points,1.728)
 }
 for(let i=0;i<43;i++){
 const a=1.634+i*.1048,[x,z]=poolPoint(a,1.588+R(-.11,.18))
 fringe(x,z,R(4.14,7.44),R(2.72,6.21),pick([1,2,3,6]),R(.813,1.06))
 }
 groveFloor([[30,47,8.58,18.28,179],[52,28,18,6,98],[59,67,17,5,120],[78,55,7,11,141]])
 },0)
 forestTrailTrees()
 summerOnly(reedsAndLilies)
}

function forestTrailTrees(){
 dress(727263,()=>{
 copse([[136.184,102.774,3.234],[131.674,99.919,2.263],[128.343,95.372,1.614],[127.107,91.314,2.347],[126.981,87.732,2.915]])
 copse([[117.116,87.71,2.575],[115.764,92.188,3.719],[117.459,95.177,2.842],[120.814,100.124,1.847]])
 copse([[103.092,74.448,2.518],[100.724,71.837,3.416],[99.742,67.576,2.174]])
 copse([[91.23,76.702,1.873],[89.624,70.383,3.694],[90.113,66.612,2.982],[91.292,61.604,2.196]])
 copse([[81.827,54.753,2.472],[84.516,52.551,3.156],[89.674,51.688,1.917],[94.927,52.543,2.724]])
 copse([[101.761,61.971,2.41],[102.568,57.531,3.647],[100.117,54.751,3.241]])
 stand([[127,93,1],[132.51,101.71,0],[117.684,89.517,1],[115.433,84.82,2],[112.64,84.62,0],[119.844,96.773],[101.723,73.428],[90.139,71.843,0],[93.916,62.268],[89.185,64.998,2],[97.056,52.186],[83.937,55.76],[78.653,59.357,2],[76.616,66.521],[72.432,65.191,0],[81.693,67.317,1]])
 copse([[69.214,73.52,2.647],[74.911,72.646,3.571],[80.966,74.638,3.792],[86.447,78.679,3.11],[90.581,82.441,3.621],[97.73,83.827,2.312]])
 stand([[73.46,71.86],[79.411,75.08,0],[82.741,73.377],[86.03,76.527,0],[88.258,79.11,2],[93.488,82.33]],true)
 groveFloor([[129,102,7.7,5.1,68],[119,89,6.6,9.1,94],[100,76,8.6,5.7,83],[94,63,6.7,11,124],[83,59,7,6,89]])
 },0)
}
function reedsAndLilies(){
 dress(715512,()=>{
 // Clumps follow the waterline, leaving a small bare patch at the trail end.
 for(let [start,end,n] of [[.073,.738,34],[1.118,1.525,25],[1.873,2.126,14],[2.47,3.781,46],[4.486,4.769,12],[5.455,6.312,32]]){
 for(let i=0;i<n;i++){
 const phi=R(start,end),[x,z]=poolPoint(phi,R(.973,1.025))
 local(x,z,rand()*TAU,()=>{
 const h=R(.36,1.087)
 for(let j=0;j<9;j++){
 let a=j*2.4,u=cos(a),v=sin(a),r=R(.141,.485),w=R(.033,.069)
 const H=h*R(.58,1.27),x=r*u,z=r*v
 let p=[.5*x,-.21,.5*z],q=[x,H*.72,z],tip=[1.6*x,H,1.6*z],c=pick([0x779d47,0x4c854b,0x99b952,0xb2c453])
 const l=[v*w,0,-u*w]
 face(add(p,l),sub(p,l),sub(q,l),add(q,l),tone(c,.696))
 face(add(q,l),sub(q,l),tip,null,c)
 if(j===3&&i%2===0){
 tube([x,-.183,z],[x*1.12,h*1.212,z],.012,0x7e9e43,.009,4,0,false)
 tube([x*1.107,h*1.046,z],[x*1.12,h*1.212,z],.029,0x683922,.023,5)
 }
 }
 },-.91)
 }
 }
 },1)
 dress(2881,()=>{
 for(let [a,t] of [[.715,.841],[1.181,.92],[2.247,.875],[4.479,.903],[5.962,.831]]){
 const [x,z]=poolPoint(a,t)
 for(let i=0;i<19;i++){
 const r=R(.079,.216),dist=R(.155,1.997),u=2.399*i
 local(x+dist*cos(u),z+dist*sin(u),R(0,TAU),()=>{
 const c=pick([0x547f33,0x93b94b,0x509359,0x4b854d])
 const edge=n=>[r*cos(n),.009,r*.867*sin(n)]
 for(let j=1;j<=8;j++)face([0,0,0],edge((j+1)*TAU/9),edge(j*TAU/9),null,c)
 if(i===6||i===13){
 for(let k=0;k<7;k++)local(0,0,k*TAU/7,()=>face([-.024,.018,0],[0,.092,.096],[.024,.018,0],null,white))
 tube([0,.01,0],[0,.058,0],.029,0xffcd47,.02,6)
 }
 },-.893+i*.00061)
 }
 }
 },1)
}
