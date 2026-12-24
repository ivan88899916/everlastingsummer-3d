// The editor commits the destination immediately for undo, saving and
// seat reservations. Draw an intermediate pose without moving that anchor.
const {min,max,sin,cos,atan2,hypot,PI}=Math
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
export function changeSeat(p,from){
 const start=from.motion?.frame??from
 if(start.seated===p.seated&&!from.motion)return
 const down=p.seated
 const anchor=down?p:start
 const stand=down?start:p
 const x=anchor.x+.535*p.scale*sin(anchor.yaw),z=anchor.z+.535*p.scale*cos(anchor.yaw)
 const distance=hypot(x-stand.x,z-stand.z)
 const approach=distance<.035?0:min(3.5,.34+distance/(1.4*p.scale))
 const facing=distance<.58?anchor.yaw:atan2(x-stand.x,z-stand.z)
 const ax=anchor.x,az=anchor.z,ay=anchor.y,yaw=anchor.yaw
 const sx=stand.x,sz=stand.z,sy=stand.y,angle=stand.yaw
 const duration=approach+1.16
 let elapsed=0
 p.motion={frame:null,advance(dt){
  elapsed+=dt
  if(elapsed>=duration){p.motion=null;return p}
  const t=down?elapsed:duration-elapsed
  const u=approach?min(1,t/approach):1
  const sit=smooth((t-approach)/1.16)
  const k=smooth(u),step=min(1,distance/.55)*sin(PI*u)
  const dir=down?facing:distance<.58?yaw:facing+PI
  const frame={...p,motion:null,sitBlend:sit,
   x:mix(mix(sx,x,k),ax,sit),z:mix(mix(sz,z,k),az,sit),y:mix(sy,ay,sit),
   yaw:turn(turn(angle,dir,smooth(u*4)),yaw,smooth(u*4-3)),
   phase:p.phase+(down?k:1-k)*distance*2*PI/(1.12*p.scale),step,
   wave:0,seated:sit>.001}
  this.frame=frame
  return frame
 }}
}
