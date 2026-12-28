// Paths use the same metres and local axes as winterShot. Each cue is
// self-contained so loading, going back and skipping never queue old moves.
const winterDoor=[[5.54,-.65],[5.63,.36],[5.63,1.86],[5.75,3.15]]
const winterMoves={
 46:{speed:1.55,leave:true,points:[[-2.13,16.9],[-1.06,17.02],[1.6,18.55],[4,20.4]]},
 153:{speed:2.45,rise:true,points:[[-5.935,-1.89],[-5.42,-2.14],[-4.52,-2.44],[-.55,-2.54],[2.94,-2.55],[4.13,-2.03],[4.91,-1.31]]},
 160:{speed:2.64,leave:true,delay:.32,points:[[4.91,-1.31],...winterDoor]},
 178:{speed:1.42,points:[[-1.12,-8.81],[-1.19,-6.74],[-.96,-5.56]]},
 201:{speed:2.33,points:[[-.96,-5.56],[-1.06,-6.34],[-.74,-7.45],[-.65,-7.98],[-.72,-7.15]]},
 219:{speed:2.08,points:[[-.72,-7.15],[-1.04,-6.34],[-1.25,-5.73]]},
 221:{speed:2.55,leave:true,points:[[-1.25,-5.73],[-.99,-4.54],[.08,-3.29],[1.68,-2.68],[3.65,-2.50],[4.97,-1.53],...winterDoor]},
 267:{speed:1.72,leave:true,points:[[5.21,-1.83],...winterDoor]},
 283:{speed:2.37,points:[[-6.48,15.74],[-3.66,16.35],[-2.04,16.91]]},
 367:{speed:.77,points:[[-2.28,5.56],[-2.28,5.83]]}
}

// The renderer checks this same hook for companions in the online edition.
let winterVisitor=null
function nearCompanion(h){
 return winterVisitor&&hypot(winterVisitor.x-h.x,winterVisitor.z-h.z)<1.62
}

function winterRoute(n,point,heading,finishYaw){
 const cue=winterMoves[n]
 const path=new T.CatmullRomCurve3(cue.points.map(([x,z])=>point(x,z,0)))
 const length=path.getLength(),speed=cue.speed
 const delay=cue.rise?.69:cue.delay??.09
 // Symmetric acceleration and braking with a constant-speed middle section.
 const ramp=min(.48,length/speed*.42),duration=length/speed+ramp
 const end=delay+duration+.26
 let time=0
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
 function sample(dt){
  time+=dt
  const t=clamp(time-delay,0,duration),left=duration-t
  const d=t<ramp?speed*t*t/(2*ramp):left<ramp?length-speed*left*left/(2*ramp):speed*(t-ramp/2)
  const at=clamp(d/length),pos=t>=duration?path.points.at(-1).clone():path.getPointAt(at)
  if(cue.leave&&n!==46)pos.y=height(pos.x,pos.z)
  const direction=path.getTangentAt(at)
  const moving=atan2(direction.x,direction.z)
  const rest=cue.rise&&at<.5?heading:finishYaw
  const blend=ease((time-delay+.15)/.36)*(cue.leave?1:1-ease((time-delay-duration+.22)/.46))
  const yaw=rest+atan2(sin(moving-rest),cos(moving-rest))*blend
  const intensity=clamp(min(t,left)/ramp)
  const stand=cue.rise?ease((time-.12)/.51):1
  return {pos,yaw,d,speed,intensity,stand,at,elapsed:time,done:time>=end}
 }
 // Track the moving subject only when the player has left the camera free.
 // A wider view from the aisle keeps the door and the whole run visible.
 function track(state){
  const {pos,at,stand,elapsed}=state
  let shot,aim=1.06
  if(n===153){
   if(elapsed<1.19){
    shot=[-5.935,-.58,1.31]
    aim=.98+.14*stand
   }else shot=[-.26,-4.63,1.63]
  }else if(n===221||n===160||n===267){
   shot=n===221?[1.04,-5.38,1.55]:[3.83,-3.21,1.46]
  }else if(n===201||n===219){
   const k=ease(n===201?at:1-at)
   const peek=n===201?.35*ease((at-.38)/.27)*ease((1-at)/.24):0
   shot=[mix(-.49,-.10,k)+peek,mix(-4.26,-4.70,k),mix(n===201?1.23:1.42,1.38,k)]
   aim=n===201?1.25:1.24
  }else if(n===283)shot=[-2.44,18.37,1.50]
  else if(n===46)shot=[-2.44,18.37,1.51]
  else return
  camera.position.copy(point(...shot))
  const stop=n===46?.10:.72
  const target=cue.leave&&at>stop?path.getPointAt(stop):pos
  camera.lookAt(target.x,target.y+aim,target.z)
 }
 return {sample,track,leave:!!cue.leave,end}
}
