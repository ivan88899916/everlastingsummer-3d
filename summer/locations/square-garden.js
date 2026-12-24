// Meadow in the side openings. Keep screening on the back edges by the
// service buildings, and leave the grounds of the cabins themselves alone.
function plazaGrassland(x,z){
 const [X,,Z]=xyz([x,0,z])
 if(layer||X<186||X>263||Z<58||Z>121)return false
 const [u,v]=plazaFrame(X,Z),side=abs(u)
 if(v>13.35||side>13.41||v< -13.5)return false
 if(rooms.some(r=>!r.layer&&inside(r,X,Z,.46)))return false
 if(u<0&&side>8.1&&side<14.1)return true
 return v< -5.85&&side<11.1||side>8.1&&side<12.65&&v> -4.58
}
function consumeBush(generate){
 const start=collisions.length,prev=skipCrown
 skipCrown=true
 generate()
 skipCrown=prev
 collisions.length=start
}
function understory(x,z,...args){
 if(!layer&&plazaGrassland(x,z))return consumeBush(()=>beltPlant(x,z,...args))
 beltPlant(x,z,...args)
}
function plazaTrunkFits(x,z,r){
 const [X,,Z]=xyz([x,0,z])
 if(coversWalk(X,Z,r+.32)||pavedStreets.some(p=>inside(p,X,Z,r+.26)))return false
 if(rooms.some(p=>!p.layer&&inside(p,X,Z,r+1.59)))return false
 if(collisions.some(p=>!p.layer&&inside(p,X,Z,r+.46)))return false
 if(places.some(p=>!p.layer&&hypot(X-p.x,Z-p.z)<2.14))return false
 obstacle(x,z,r*1.81,r*1.81)
 return true
}
// Asymmetric branches support individual leaf clusters. A small central
// crown maintains volume from below. Only close views get secondary sprays.
function squareLinden(X,Z,r){
 dress(floor(X*71413+Z*27139),()=>{
  const h=R(7.72,10.68),bend=R(-.68,.68),lean=R(-.65,.59),wood=pick([0x775131,0x594530,0x6e5037])
  const trunk=[[0,-.18,0],[bend*.24,1.42,lean*.32],[bend*.63,2.62,lean*.48],[bend,h*.62,lean],[bend*1.28,h-.21,lean*.67]]
  for(let j=0;j<4;j++)tube(trunk[j],trunk[j+1],r*(1.16-.19*j),wood,r*(.95-.2*j),7,-5,false)
  for(let j=0;j<5;j++){
   const a=j*2.4,d=R(.31,.65)
   tube([cos(a)*d,-.079,sin(a)*d],[0,.58,0],.098,wood,.06,4,-5,false)
  }
  const turn=R(0,TAU)
  for(let j=0;j<11;j++){
   const a=turn+j*2.397+R(-.28,.28),t=j/10
   const base=trunk[j<3?1:j<7?2:3]
   const h1=mix(4.39,h,t)+R(-.26,.52),d=R(2.04,3.62)*(1-.55*t)
   const end=[bend+cos(a)*d,h1,lean+sin(a)*d]
   const elbow=add(mul(add(base,end),.5),[R(-.32,.32),R(-.25,.41),R(-.39,.39)])
   tube(base,elbow,r*(.51-.19*t),wood,.061,5,-5,false)
   tube(elbow,end,.062,wood,.025,4,-5,false)
   const w=R(2.41,3.58),gain=.69+.19*t
   bough(...end,w,w*R(.68,.93),pick([1,2,3,6]),gain)
   for(const s of [-1,1]){
    const theta=a+s*R(.6,1.33)
    const tip=add(end,[cos(theta)*w*.409,R(-.46,.75),sin(theta)*w*.41])
    tube(elbow,tip,.033,wood,.008,3,-5,false)
    bough(...tip,.61*w,.53*w,pick([1,2,3,6]),gain*R(.937,1.16))
    detail(()=>{
     for(let k=0;k<3;k++){
      const p=add(tip,[R(-.68,.68),R(-.86,.74),R(-.69,.69)])
      const u=R(.52,1.22)
      local(p[0],p[2],theta+R(-.78,.78),()=>board(0,p[1],0,u*1.13,u,tone(white,gain*R(1.13,1.56)),pick([2,3,6])))
     }
    },1)
   }
  }
  crownVolume(bend,h,h*.43,2.25,2,bend,7)
 },0)
}
// Low branches on the trees between the paths. The distant tops of
// the new masts stay behind foliage from the cabin windows.
function cabinBranches(){
 const y=ground(232,58)
 if(plazaTrunkFits(232,58,.165)){
  tube([232,y-.11,58],[232.45,6.14,58.1],.165,0x785539,.046,7,-5,false)
  crown(232.45,6.31,58.1,3.8,3.34,2)
  crown(232.3,5.24,58.07,3.22,2.53,3)
 }
 for(const [x,z,h,u,v,b,r] of [
  [207.95,62.09,4.89,208.12,63.22,6.48,3.72],
  [240.3,74.16,4.69,242.1,75.67,7.12,3.86],
  [236.96,82.75,2.06,235.73,82.55,2.88,3.13],
  [211.4,88.71,2.15,211.15,86.62,3.24,3.48]
 ]){
  tube([x,h,z],[u,b,v],.075,0x634b31,.029,5,-5,false)
  crown(u,b,v,r,r*.84,2,.847)
  crown(u+.45,b+.38,v-.15,r*.77,r*.74,3,.932)
 }
}
function squareMeadow(){
  for(const sign of [-1,1]){
   for(let j=0;j<487;j++){
    const x=sign*R(10.11,23.22),z=R(-12,14.5)
    const group=.5+.21*sin(x*.97+z*.21)+.22*cos(z*1.17-x*.53)
    grass(x,z,R(.18,.54)+group*.29,false,groundHere(x,z)+.025)
   }
   for(let j=0;j<94;j++){
    const x=sign*R(10.13,11.4),z=R(-6,13)
    grass(x,z,R(.33,.69),false,groundHere(x,z)+.037)
   }
   for(let j=0;j<62;j++){
    const x=R(-5.03,5.03),z=-3.44+sign*R(3.98,4.69)
    grass(x,z,R(.16,.41),false,.115)
   }
   detail(()=>{for(let i=0;i<272;i++){
    const z=R(-9,12),x=sign*R(10.27,15.2),y=groundHere(x,z)
    const h=R(.074,.23)*(.69+.391*cos(.97*x+1.63*z))
    for(let j=0;j<5;j++){
     const a=x+R(-.14,.14),b=z+R(-.12,.12),w=R(.016,.039)
     face([a-w,y-.013,b],[a+w,y-.013,b],[a+R(-.119,.116),y+h*R(.6,1.53),b+.04],null,0xacc070,-30)
    }
   }
   },2)
   const trunks=sign<0?
    [[13.2,2.7],[15.35,-6.84],[18.8,-5.25],[20.26,-6.5],[11.71,-7.01],[13.1,-13.21],[16.2,-13.18],[28,-13.42]]:
    [[12.82,-12.89],[14.86,-3.96],[16.07,-2.94],[18.57,-11.86],[21.05,-3.79],[13.1,1.44],[13.39,-5.04],[12.92,-.49]]
   for(const [width,z] of trunks){
    const x=sign*width
    const y=groundHere(x,z),r=R(.095,.191),h=R(10,17)
    if(!plazaTrunkFits(x,z,r))continue
    const dx=R(-.31,.36)
    tube([x,y-.16,z],[x+dx,y+h,z],r,pick([0xb08050,0xb48661,0xc0925f]),r*.53,6,-5,false)
    for(let k=0;k<3;k++){
     const head=[x+dx+R(-1.2,1.2),y+h-R(.1,2.49),z+R(-1.3,1.3)]
     tube([x+dx*.72,y+h-3.7,z],head,.086,0x705037,.026,4,-5,false)
     crown(...head,R(2.38,3.66),R(1.22,2.43),12,.83)
    }
   }
  }
  // Smaller forked deciduous trees in front of the vertical pine trunks.
  for(const [x,z,bend,h] of [[-12.62,-1.97,-.86,4.85],[11.82,-1.36,.37,5.39],[12.51,3.98,-.18,4.75],[-9.11,-8.53,.32,4.02]]){
   if(!plazaTrunkFits(x,z,.151))continue
   const y=groundHere(x,z),root=[x,y-.11,z],fork=[x+.21*bend,y+1.72,z]
   tube(root,fork,.151,0x6b5035,.113,7,-5,false)
   for(let i=-1;i<2;i++){
    const elbow=[x+bend*.63+i*.957,2.73+y,z+.279*i],end=[x+bend+i*1.79,y+h+R(-.55,.54),z+R(-.81,.84)]
    tube(fork,elbow,.088,0x543e29,.066,5,-5,false)
    tube(elbow,end,.07,0x61432e,.025,5,-5,false)
    for(let j=0;j<4;j++){
     const tip=add(end,[R(-.778,.788),R(-.54,.799),R(-.42,.492)])
     crown(...tip,R(1.6,2.31),R(1.27,2.06),pick([2,3,6]),R(.721,.923))
    }
   }
  }

}
