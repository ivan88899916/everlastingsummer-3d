// Units are metres. A local facade faces +Z, its floor is y=0.
// Map coordinates refer to a copy of map.jpg scaled to 1100 x 619.
// The coach parks across the approach. Looking out of the gate, +X in its local frame is on the left.
const entranceAngle=-1.69, gateLeft=7.34, gateOut=16.74
const S=.414, PI=Math.PI, H=PI/2, TAU=PI*2, {sin,cos,sqrt,hypot,abs,min,max,floor,round,atan2,pow}=Math
// Front step of № 17, in sheet coordinates. Also anchors the lilacs and porch light.
const leaderCabin=[562.4,119.8,-.185]
const walkingIncrement=.083
let seed=410
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const R=(a,b)=>a+(b-a)*rand(),pick=a=>a[floor(rand()*a.length)],clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,k)=>a+(b-a)*k
const pos=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=a=>mul(a,1/(hypot(...a)||1))
const ink=0x273347,iron=0x425264,ivory=0xfff1cc,pine=0x976041,brass=0xd9a454,red=0xd23735,white=0xf9f8f2
const palette=new Map()
function rgb(c){if(typeof c!=='number')return c
 if(!palette.has(c))palette.set(c,[(c>>16)/255,(c>>8&255)/255,(c&255)/255])
 return palette.get(c)}
const tone=(c,k)=>mul(rgb(c),k)
let ox=0,oz=0,oy=0,a0=0,co=1,si=0,layer=0,lod=0,part='Парк'
const xyz=([x,y,z])=>[ox+co*x+si*z,oy+y,oz+co*z-si*x]
function local(x,z,a,f,y=0){
 const old=[ox,oy,oz,a0,co,si]
 ;[ox,oy,oz]=xyz([x,y,z]);a0+=a;co=cos(a0);si=sin(a0)
 f()
 ;[ox,oy,oz,a0,co,si]=old
}
function at(x,z,a,f,y=0){
 if(typeof authoring==='function')named(authoring(x,z,part),()=>local(x*S,z*S,a,f,y))
 else local(x*S,z*S,a,f,y)
}
const coachX=246*S+gateLeft*cos(entranceAngle)+gateOut*sin(entranceAngle)
const coachZ=283*S-gateLeft*sin(entranceAngle)+gateOut*cos(entranceAngle)
function coachPlace(fn){named('Икарус',()=>local(coachX,coachZ,entranceAngle+PI,fn))}
function detail(f,l=1){let prev=lod;lod=l;f();lod=prev}
function named(n,f){let old=part;part=n;f();part=old}
let hinge=null,variant=0
// Positive groups appear in the selected story state. Negative groups are visible by default.
function summerOnly(fn){
 if(typeof document==='undefined'||typeof snowVariant==='undefined')fn()
 else storyGroup(-snowVariant,fn)
}
function storyGroup(code,fn){
 const saved=variant
 variant=code;fn();variant=saved
}
const panes=[],chunks=new Map(),collisions=[],floors=[],places=[],links=[],rooms=[],trees=[],exclusions=[],paths=[],lights=[]
const approaches=[]
function approach(label,points,radius=1.243,other){
 const room=rooms.find(r=>r.label===label&&r.layer===layer)
 const pathFor=list=>list.map(([x,z])=>{let [u,y,v]=xyz([x,0,z]);return {x:u,z:v,base:y,layer}})
 approaches.push({room,path:pathFor(points),radius,other:other&&pathFor(other)})
}
function zone(x,z,w,d,label,sound='int_cabin_day'){rooms.push({...rect(x,z,w,d),label,sound,layer})}
function rect(x,z,w,d){const [X,Y,Z]=xyz([x,0,z]);return {x:X,z:Z,w:w/2,d:d/2,c:co,s:si,base:Y}}
function inside(r,x,z,b=0){let u=x-r.x,v=z-r.z;return abs(u*r.c-v*r.s)<r.w+b&&abs(v*r.c+u*r.s)<r.d+b}
function obstacle(x,z,w,d,b=-.1,h=2.4){collisions.push({...rect(x,z,w,d),b:b+oy,h:h+oy,layer})}
function walk(x,z,w,d,y,end=y){floors.push({...rect(x,z,w,d),y:y+oy,end:end+oy,layer})}
function clear(x,z,w,d){exclusions.push(rect(x,z,w,d))}
function spot(name,x,z,tx=0,tz=0,pitch=0,group='Лагерь',ref=''){
 const p=xyz([x,0,z]),t=xyz([tx,0,tz]);places.push({name,x:p[0],z:p[2],yaw:atan2(p[0]-t[0],p[2]-t[2]),pitch,layer,group,ref})
}
function link(x,z,text,to,r=2.1){const p=xyz([x,0,z]);links.push({x:p[0],z:p[2],text,to,r,layer,base:p[1]})}
function glow(x,y,z,r=4,source=true){lights.push([...xyz([x,y,z]),r,layer,source])}
// The railway and hills have no local detail tiles or walkable surfaces.
const horizonLOD=4
function batch(x,z,glass=false){
 let key=hinge||layer*1e7+lod*1e5+floor(x/20)*200+floor(z/20)
 if(lod===horizonLOD)key='horizon/'+part
 if(glass)key='glass/'+layer+'/'+floor(x/45)+'/'+floor(z/45)
 if(typeof authoring==='function'&&!hinge)key=part+'/'+key
 if(variant&&!hinge)key='state'+variant+'/'+key
 let b=chunks.get(key)
 if(!b){b={part,layer,lod,hinge,variant,glass,p:[],n:[],c:[],uv:[],m:[],i:[]};chunks.set(key,b)}
 return b
}
// m: integer atlas cell, or negative procedural material. uv in local cell.
function face(A,B,C,D,col,mat=0,uv=null){
 let a=xyz(A),b=xyz(B),c=xyz(C),d=D&&xyz(D)
 const n=unit(cross(sub(b,a),sub(c,a))),g=batch(a[0],a[2],mat===-16),i=g.p.length/3
 const color=rgb(col)
 if(typeof packedFace==='function')return packedFace(g,a,b,c,d,n,color,mat,uv)
 g.i.push(i,i+1,i+2)
 if(d)g.i.push(i,i+2,i+3)
 function push(p,u,v,k){
 g.p.push(...p);g.n.push(...n);g.c.push(...color);g.m.push(mat)
 if(uv)g.uv.push(uv[k],uv[k+1]);else g.uv.push(u,v)
 }
 push(a,0,0,0);push(b,1,0,2);push(c,1,1,4);if(d)push(d,0,1,6)
}
function box(x,y,z,w,h,d,col,mat=0){
 const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2
 const A=[l,b,f],B=[r,b,f],C=[r,t,f],D=[l,t,f],E=[l,b,k],F=[r,b,k],G=[r,t,k],J=[l,t,k]
 face(A,B,C,D,col,mat);face(F,E,J,G,col,mat);face(E,A,D,J,col,mat);face(B,F,G,C,col,mat);face(D,C,G,J,col,mat);face(E,F,B,A,col,mat)
}
function solid(x,y,z,w,h,d,c,m=0){box(x,y,z,w,h,d,c,m);obstacle(x,z,w,d,y-h/2,y+h/2)}
function board(x,y,z,w,h,c,m=0){face([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,m)}
function flat(x,y,z,w,d,c,m=0){face([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m)}
function deck(x,y,z,w,d,c,m=0,h=.15){box(x,y-h/2,z,w,h,d,c,m);walk(x,z,w,d,y)}
function beam(A,B,w,h,col,m=0){
 const q=unit(sub(B,A)),u=mul(unit(cross(q,abs(q[1])>.98?[1,0,0]:[0,1,0])),w/2),v=mul(unit(cross(q,u)),h/2)
 let a=[],b=[]
 for(const t of [add(u,v),sub(v,u),mul(add(u,v),-1),sub(u,v)]){a.push(add(A,t));b.push(add(B,t))}
 for(let i=0;i<4;i++){let j=(i+1)%4;face(a[i],a[j],b[j],b[i],col,m)}
 face(...b,col,m);face(...a.reverse(),col,m)
}
function tube(A,B,r,col,r2=r,n=8,m=0,cap=true){
 const q=unit(sub(B,A)),u=unit(cross(q,abs(q[1])>.96?[1,0,0]:[0,1,0])),v=cross(q,u)
 let a,b
 for(let i=0;i<=n;i++){
 const t=i*TAU/n,k=add(mul(u,cos(t)),mul(v,sin(t))),p=add(A,mul(k,r)),e=add(B,mul(k,r2))
 if(i){
 face(a,p,e,b,col,m)
 if(cap){face(A,p,a,null,col,m);face(B,b,e,null,col,m)}
 }
 a=p;b=e
 }
}
function pole(x,y,z,r,h,c,r2=r,n=8,m=0){tube([x,y,z],[x,y+h,z],r,c,r2,n,m)}
function oval(x,y,z,rx,ry,rz,c,n=8,l=5,m=0){
 function point(u,v){return [x+rx*cos(u)*cos(v),y+ry*sin(v),z+rz*sin(u)*cos(v)]}
 for(let j=0;j<l;j++)for(let i=0;i<n;i++){let u=i*TAU/n,v=j*PI/l-H;face(point(u,v),point(u,v+PI/l),point(u+TAU/n,v+PI/l),point(u+TAU/n,v),c,m)}
}
function hoop(x,y,z,r,t,c,n=20,plane=0){
 function p(i){let a=i*TAU/n,u=r*cos(a),v=r*sin(a);return plane===0?[x+u,y+v,z]:plane===1?[x+u,y,z+v]:[x,y+u,z+v]}
 for(let i=0;i<n;i++)tube(p(i),p(i+1),t,c,t,6,0,false)
}
function span(a,b,f){const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);local((a[0]+b[0])/2,(a[1]+b[1])/2,atan2(dx,dz),()=>f(len))}
function stair(x,z,w,h,count=4,run=.28,c=0xb58554,m=-2){
 for(let i=0;i<count;i++){let y=h*(count-i)/count;box(x,y/2,z+(i+.5)*run,w,y,run+.002,c,m);box(x,y-.016,z+(i+1)*run,w+.035,.038,.042,tone(c,1.18))}
 walk(x,z+count*run/2,w,run*count,h,.03)
}
function ribbon(points,r,c,n=6){for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,c,r,n,0,false)}
function both(fn){fn(-1);fn(1)}

