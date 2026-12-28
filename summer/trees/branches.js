// Keep the original crowns in the city and when producing geometry for export.
function crownVolume(...args){
 if(layer||skipCrown)return originalVolume(...args)
}
function leafSeed(p){
 return floor(p[0]*97781+p[1]*33019+p[2]*61121)
}
function plantedSpray(x,y,z,w,h,tex,gain){
 // The former crossed planes used one direction and three tilt samples.
 rand();rand();rand();rand()
 if(skipCrown)return
 const p=xyz([x,y,z]),pine=tex===12,bush=!pine&&y<3.8
 dress(leafSeed(p),()=>{
  if(tex===8||tex===9){
   // Retain the lilac colours, without exposing crossed planes at the porch.
   spray(p,w,h,gain*1.08,false,false,tex+66)
   spray(add(p,[w*.16,h*.14,-w*.21]),w*.68,h*.71,gain*.96,false,false,tex+66)
   return
  }
  const tint=gain*(bush?.77:.85)
  if(bush&&w>h*1.64){
   // Broad beds follow the ground. Build their outline from low, overlapping
   // tufts instead of stretching a single painted mass across the whole bed.
   const breadth=min(w*.78,max(.42,w*.43,h*1.53))
   const height=max(h,breadth*.59)
   const phase=rand()*TAU
   for(let i=0;i<4;i++){
    const a=phase+i*H
    const center=add(p,[cos(a)*w*.26,height*R(-.11,.13),sin(a)*w*.26])
    spray(center,breadth,height*R(.91,1.19),tint*R(.85,1.13),false,true)
   }
   return
  }
  spray(p,w*1.09,h*1.08,tint,pine,bush)
  const behind=add(p,[w*R(-.22,.22),-h*.12,w*R(-.21,.21)])
  spray(behind,w*.82,h*.84,tint*.79,pine,bush)
  if(w>1.8){
   const edge=add(p,[w*R(-.27,.27),h*.17,w*R(-.24,.24)])
   spray(edge,w*.63,h*.69,tint*1.09,pine,bush)
  }
 },lod)
}
function bough(x,y,z,w,h,tex,gain){
 if(layer||skipCrown)return originalBough(x,y,z,w,h,tex,gain)
 snowBranch(x,y,z,w,h)
 // Consume the same four random samples as the original bough.
 rand();rand();rand();rand()
 const p=xyz([x,y,z]),pine=tex===4||tex===12
 dress(leafSeed(p),()=>{
  const breadth=w*(pine?1.17:1.11)
  const light=gain*mix(.81,1.,clamp((y-3)/5))
  spray(p,breadth,h*1.12,light,pine)
  // Offset the inner mass towards the fork. Its depth becomes visible
  // when stepping around a branch, even looking straight up.
  // Some hand-placed boughs use a clearing, not the trunk, as their origin.
  const inner=hypot(x,z)<5?xyz([x*.56,y+h*.12,z*.56]):add(p,[w*.14,h*.12,-w*.13])
  spray(inner,w*.94,h*1.07,light*.78,pine)
  if(w>2.2){
   const tip=add(p,[R(-.28,.28)*w,h*R(.18,.38),R(-.3,.3)*w])
   spray(tip,w*.73,h*.72,light*1.09,pine)
   if(!pine){
    const fringe=add(p,[R(-.38,.38)*w,-h*R(.2,.35),R(-.29,.29)*w])
    spray(fringe,w*.49,h*.53,light*.9,false)
   }
  }
 },lod)
}
function spray([x,y,z],w,h,gain,pine,bush=false,cell=0){
 // Store the half extents in the packed normal. Keep the CPU quad at
 // its full size for bounding spheres and distance-based index lists.
 const a=clamp(round(w*127/10),1,127)/127,b=clamp(round(h*127/10),1,127)/127
 const W=5*a,H=5*b,g=batch(x,z)
 const n=[rand()<.5?-a:a,b,R(-.84,.84)*(bush?.48:1)]
 const color=cell?white:pine?0xb1ced7:pick([0xc0ddde,0xd4dac3,0xa9d1d1])
 const col=tone(color,gain*R(.89,1.08))
 // Span both ground axes for the room, promenade and footpath clearances.
 packedFace(g,[x-W,y-H,z-W],[x+W,y-H,z+W],[x+W,y+H,z-W],[x-W,y+H,z+W],
  n,col,cell||(bush?71:pine?68:65)+floor(rand()*3))
}
function hedgeEdges(r,d,h,phase,tint){
 if(skipCrown)return
 dress(floor(phase*43997),()=>{
  for(let j=0;j<9;j++){
   const a=j*TAU/9+phase
   const w=clamp((r+d)*.46,.68,1.94)
   const p=xyz([r*cos(a),h*R(.32,.56),d*sin(a)])
   spray(p,w,min(h*.91,w*1.06),tint*.73,false,true)
   if(h>w*1.4){
    spray(add(p,[.12*cos(a),h*.22,.12*sin(a)]),w*.87,w,tint*.85,false,true)
   }
  }
 },1)
}
