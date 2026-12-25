// Each walkable area has its own grid. Transfers form a much smaller graph between them.
function areaOf(p){
 if(p.layer===2)return (p.feet??p.base??0)>20?'flat':'city'
 if(p.layer===1)return p.z>26?'bunker':'mine'
 if(islands(p.x/S,p.z/S)>0)return p.x<493*S?'near':'long'
 return 'camp'
}
function nextLeg(start,end){
 const a=areaOf(start),b=areaOf(end)
 if(a===b)return end
 const seen=new Set([a]),list=[[a,null]]
 for(let i=0;i<list.length;i++)for(let link of links){
 let [u,first]=list[i]
 if(areaOf(link)!==u)continue
 const v=areaOf(places.find(p=>p.name===link.to))
 if(v===b)return first||link
 if(!seen.has(v)){seen.add(v);list.push([v,first||link])}
 }
 return null
}
const streetCells=new Map()
function onFootpath(x,z){
 // The promenade runs the full width between the benches. Walk around the
 // flower bed instead of taking the old straight map line across the plinth.
 if(x>204&&x<241&&z>80&&z<137){
 const [u,v]=plazaFrame(x,z)
 if(abs(u)<5.7&&abs(v)<5.24)return false
 if(abs(u)<8.906&&v>-9.06&&v<37.64)return true
 }
 if(!streetCells.size)for(let p of paths){
 let r=hypot(p.w,p.d)
 for(let u=floor((p.x-r)/4);u<=floor((p.x+r)/4);u++)
 for(let v=floor((p.z-r)/4);v<=floor((p.z+r)/4);v++){
 let k=u*1000+v
 if(!streetCells.has(k))streetCells.set(k,[])
 streetCells.get(k).push(p)
 }
 }
 const a=streetCells.get(floor(x/4)*1000+floor(z/4))
 if(!a)return false
 for(let p of a){
 // A curved strip is made from short sections. Narrow the sides only,
 // leaving the junctions continuous underfoot.
 if(p.ground!=null){
 let u=x-p.x,v=z-p.z
 if(abs(u*p.c-v*p.s)<p.w-.165&&abs(v*p.c+u*p.s)<p.d+.061)return true
 }else if(inside(p,x,z,-.292))return true
 }
 return false
}
function navigable(a,b,margin=.248){
 let n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/walkingIncrement),h=a.y
 for(let i=1;i<=n;i++){
 let x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n),y=height(x,z,h)
 if(y-h>.314||h-y>.787||blocked(x,z,y,margin))return false
 h=y
 }
 return abs(h-b.y)<.36
}
function simplifyTrail(seq){
 let arr=[seq[0]]
 for(let j=0;j<seq.length-1;){
 // Long straight shortcuts cut across the grass and graze shrubs on bends.
 // Retain short chords on the surface, with room to turn at walking speed.
 let k=min(seq.length-1,j+(layer===0?9:47))
 for(;k>j+1;k--)if(navigable(seq[j],seq[k],!layer&&k>j+3?.438:.287))break
 arr.push(seq[k])
 j=k
 }
 let d=0
 for(let j=arr.length-1;j>=0;j--){
 arr[j].remaining=d
 if(j)d+=hypot(arr[j].x-arr[j-1].x,arr[j].z-arr[j-1].z)
 }
 return arr
}
// Weighted A*. The generator yields regularly so that the view never waits for a long search.
function* gridSearch(start,goal,res=.356){
 let heap=[],seen=new Map()
 const finalY=height(goal.x,goal.z,goal.feet??goal.base??0)
 if(!goal.r&&hypot(goal.x-start.x,goal.z-start.z)<8.2){
 const from={x:start.x,z:start.z,y:start.feet},to={x:goal.x,z:goal.z,y:finalY}
 if(navigable(from,to,.258))return simplifyTrail([from,to])
 }
 const radius=goal.r?max(.45,goal.r*.53):.39
 const address=(x,z,y)=>(x+3000)*12288+z+3000+(y>2.93?1e8:0)
 function push(q){
 let i=heap.length
 while(i>0){
 let k=(i-1)>>1
 if(heap[k].score<=q.score)break
 heap[i]=heap[k];i=k
 }
 heap[i]=q
 }
 function pop(){
 const first=heap[0],o=heap.pop()
 if(heap.length){
 let i=0
 while(i*2+1<heap.length){
 let j=i*2+1
 if(j+1<heap.length&&heap[j+1].score<heap[j].score)j++
 if(heap[j].score>=o.score)break
 heap[i]=heap[j];i=j
 }
 heap[i]=o
 }
 return first
 }
 let origin={x:start.x,z:start.z,y:start.feet,i:0,j:0,cost:0,score:0}
 push(origin);seen.set(address(0,0,origin.y),origin)
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
 let count=0
 while(heap.length&&count<197000){
 if(++count%320===0)yield
 let q=pop()
 if(q.closed)continue
 q.closed=true
 if(hypot(goal.x-q.x,goal.z-q.z)<radius&&abs(finalY-q.y)<.65){
 const route=[]
 if(!goal.r&&navigable(q,{x:goal.x,z:goal.z,y:finalY}))route.push({x:goal.x,z:goal.z,y:finalY})
 for(let p=q;p;p=p.prev)route.push({x:p.x,z:p.z,y:p.y})
 return simplifyTrail(route.reverse())
 }
 for(let [u,v] of dirs){
 let i=q.i+u,j=q.j+v,x=start.x+i*res,z=start.z+j*res
 let k=address(i,j,q.y),old=seen.get(k)
 if(old?.closed&&!(layer===0&&abs(x-69)<16&&z>233&&z<264))continue
 let y=height(x,z,q.y)
 if(y-q.y>.314||q.y-y>.787)continue
 if((y>2.93)!==(q.y>2.93)){k=address(i,j,y);old=seen.get(k)}
 if(old?.closed)continue
 const stride=res*(u&&v?1.414214:1)
 let g=q.cost+stride
 if(old&&old.cost<=g)continue
 if(blocked(x,z,y,.246))continue
 let midY=height((q.x+x)*.5,(q.z+z)*.5,q.y)
 if(midY-q.y>.314||y-midY>.314||blocked((q.x+x)*.5,(q.z+z)*.5,midY,.246))continue
 // Prefer the planted lanes without making the lawn impassable. Weight
 // diagonals by their true length and nudge the guide away from walls.
 if(layer===0&&!onFootpath(x,z)){
 // The narrow gaps between cottage windows are passable, but a guided
 // walk should prefer the two paved junctions over those back gardens.
 let lawn=1.95
 if(x>180&&x<257&&z>50&&z<90){
 const [u,v]=plazaFrame(x,z)
 if(u> -45&&u<21&&(abs(v+33.7)<4.6||abs(v+17.8)<4.1))lawn=7.4
 }
 g+=stride*lawn
 }
 if(blocked(x,z,y,.415))g+=res*.37
 else if(!layer&&blocked(x,z,y,.722))g+=res*.282
 if(old&&old.cost<=g)continue
 if(!navigable(q,{x,z,y},.246))continue
 if(old)old.closed=true
 let p={x,z,y,i,j,cost:g,score:g+(layer===0?1.79:1.38)*hypot(goal.x-x,goal.z-z),prev:q}
 seen.set(k,p);push(p)
 }
 }
 if(res>.27)return yield*gridSearch(start,goal,.214)
 return null
}


const legCache=new Map()
function* subRoute(a,b){
 const k=[layer,danceActive(),typeof snowSeason!=='undefined'&&snowSeason,a.x,a.z,a.feet,b.x,b.z,b.feet||b.base||0,b.r||0].join('/')
 if(legCache.has(k))return legCache.get(k)
 let result=yield*gridSearch(a,b)
 if(legCache.size>352)legCache.clear()
 legCache.set(k,result)
 return result
}
function* viaPoints(a,b,mids){
 let full=[],start=a
 for(let goal of [...mids,b]){
 const route=yield*subRoute(start,goal)
 if(!route)return null
 let end=route.at(-1)
 if(full.length)full.pop()
 full.push(...route.map(p=>({...p})))
 start={layer,x:end.x,z:end.z,feet:end.y}
 }
 let distance=0
 for(let j=full.length-1;j>=0;j--){
 full[j].remaining=distance
 if(j)distance+=hypot(full[j].x-full[j-1].x,full[j].z-full[j-1].z)
 }
 return full
}
function* walkingRoute(a,b){
 if(layer!==0||areaOf(a)!=='camp')return yield*subRoute(a,b)
 const d=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 const way=[]
 if(d(a,b)>19){
 // Split at narrow approaches to avoid exploring the entire perimeter fence.
 if(d(a,places[46])<9.48&&b.x>107)way.push(places[0])
 if(a.feet>2.88&&d(a,places[55])<12)way.push(places[53])
 if((b.feet||0)>2.88&&d(b,places[55])<12)way.push(places[53])
 }
 // Anchor tight turns through an entrance on the actual steps. A distant grid can miss the landing.
 for(let {room,path,radius,other} of approaches){
 if(room.layer!==layer)continue
 const leave=inside(room,a.x,a.z),enter=inside(room,b.x,b.z)
 if(leave===enter)continue
 // There are two doors on the coach and stairs at both wings of the stage.
 // Anchor the few narrow treads so a long search can't miss the first step.
 if(other){
 const score=pts=>d(pts[0],enter?a:b)+d(pts.at(-1),enter?b:a)
 if(score(other)<score(path))path=other
 }
 if(enter){
 let index=path.findLastIndex(t=>d(t,a)<radius)
 way.push(...path.slice(index+1))
 }else{
 let index=path.findLastIndex(t=>d(t,b)<radius)
 way.unshift(...path.slice(index+1).reverse())
 }
 }
 if(way.length){
 let path=yield*viaPoints(a,b,way)
 if(path)return path
 }
 let direct=yield*subRoute(a,b)
 if(direct||d(a,places[0])<.002||d(b,places[0])<.002)return direct
 // The straight route can miss narrow steps when a grid begins at an awkward offset.
 return yield*viaPoints(a,b,[places[0]])
}
