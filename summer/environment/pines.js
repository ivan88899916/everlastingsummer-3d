// The original generator still advances the scene seed and sets collisions.
let skipCrown=false
function pineSite(x,z){
 if(layer)return 0
 if(hypot((x-185)*.74,(z-78)*1.5)<18.3)return 1
 // Keep the dense back row separating the stage from the flags and the
 // second turn through the trees between the trail and cottage 31.
 if(hypot(x-265,z-34)<20.4&&!(z>40&&x<265))return 2
 if(hypot(x-105,z-215)<22.7&&!(z<208&&x>103))return 3
 return 0
}
function pilotTree(site,x,z,radius,small=false){
 const wood=site===3,near=wood?hypot(x-97,z-222)<14:site===1?abs(z-80)<8:hypot(x-265,z-34)<15
 const key=floor(x*43013+z*61771)
 dress(key,()=>{
 const h=R(wood?10.8:15.2,wood?16.5:22.8),r=clamp(radius*(wood?.89:.81),.099,wood?.262:.187)
 const tx=R(-.54,.54),tz=R(-.57,.57),curve=R(-.31,.31)
 const atHeight=t=>[tx*t+curve*sin(t*PI),t*h,tz*t]
 const bark=pick([0x76604b,0x88735f,0x64503d]),top=pick([0xa57656,0xb6895e,0x9d7254])
 const cut=near?7:5
 let trunk=[0,-.24,0]
 const pieces=near?3:2
 for(let i=0;i<pieces;i++){
 const t=(i+1)/pieces,p=atHeight(t)
 tube(trunk,p,r*(1-.82*i/pieces),bark,r*(1-.82*t),cut,-23,false)
 trunk=p
 }
 const bottom=wood?R(.26,.39):site===2?R(.37,.56):R(.43,.62)
 if(near)detail(()=>{
 for(let i=0;i<5;i++){
 let a=i*2.4,b=r*R(1.3,2.3)
 tube([cos(a)*b,-.055,sin(a)*b],atHeight(R(.02,.05)),r*.43,bark,r*.48,4,-5,false)
 }
 for(let i=0;i<10;i++){
 let a=i*2.39+R(-.43,.43),t=R(.15,bottom),p=atHeight(t),d=R(.11,.48)
 let e=add(p,[cos(a)*d,R(-.25,.35),sin(a)*d])
 tube(p,e,.036,bark,.009,3,-5,false)
 if(i%3===0)tube(add(p,mul(sub(e,p),.65)),add(e,[.092,.154,-.08]),.014,bark,.003,3,-5,false)
 }
 },2)
 // Small, folded sprays are gathered on the end of each woody bough.
 function needles(p,a,w,gain){
 if(typeof snowBranch==='function')snowBranch(...p,w,w*.64)
 local(p[0],p[2],a,()=>{
 const v=R(.22,.41)*w,k=R(.24,.35)*w,col=tone(white,gain*(site===1?.886:1))
 face([-.49*w,-k,-v],[.46*w,-k*.82,-v*.6],[.5*w,k*.76,.54*v],[-.47*w,k,.8*v],col,64)
 face([-.45*w,-k*.77,.9*v],[.51*w,-k*.57,.83*v],[.4*w,k,.06*v],[-.54*w,k*.73,-.61*v],tone(col,.91),64)
 if(near)detail(()=>face([-.05*w,-k,-1.32*v],[-.12*w,-k,1.21*v],[.11*w,k*1.05,1.03*v],[.09*w,k*.91,-1.2*v],tone(col,.88),64),1)
 },p[1])
 }
 const count=near?10:small?5:7
 for(let j=0;j<count;j++){
 const k=j/(count-1),t=mix(bottom,.985,k)+R(-.019,.019),a=2.4*j+R(-.54,.54)
 const d=R(1.35,2.73)*(1-.68*k),rise=R(.08,.61)+k*.51
 const p=atHeight(t),joint=add(p,[.56*d*cos(a),.16*rise,.56*d*sin(a)])
 const end=add(p,[d*cos(a),rise,d*sin(a)])
 if(near){
 tube(p,joint,r*.32,top,.029,3,-5,false)
 tube(joint,end,.032,top,.012,3,-5,false)
 }else tube(p,end,r*.29,top,.014,3,-5,false)
 const tint=.775+.247*k+R(-.09,.06)
 needles(end,a,R(2.27,3.17)*(wood?1.31:near?1.05:1.19),tint)
 if(near||j%2===0){
 for(let s of [-1,1]){
 const b=a+s*R(.57,1.11),m=R(.58,1.16)
 const tip=add(joint,[cos(b)*m,rise*R(.36,1.03),sin(b)*m])
 if(near)detail(()=>tube(joint,tip,.025,top,.009,3,-5,false),1)
 needles(tip,b,R(1.51,2.56),tint*R(.86,1.04))
 }
 }
 }
 needles(atHeight(1),R(0,TAU),2.75,1.05)
 if(site===1){
 // Delicate lower whorls between the higher crowns.
 for(let i=0;i<4;i++){
 const a=i*2.41+curve*4,p=atHeight(bottom-.15+i*.079)
 const end=add(p,[cos(a)*1.91,.31,sin(a)*1.91])
 tube(p,end,.034,bark,.009,3,-5,false)
 needles(end,a,2.2,.81)
 }
 }
 if(wood&&near){
 const a=R(-PI,PI),p=atHeight(bottom*.81)
 const e=add(p,[cos(a)*1.59,.13,sin(a)*1.59])
 tube(p,e,.05,bark,.014,4,-5,false)
 needles(e,a,2.44,.88)
 needles(add(e,[-.45,.19,.69]),a+.73,1.89,.94)
 }
 },lod)
}
