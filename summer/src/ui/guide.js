// Optional signs on the path. Points are depth tested by the same camera as the world.
let trailMesh=null,trailVisible=false
function makeTrail(){
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(72*3),3).setUsage(T.DynamicDrawUsage))
 geom.setDrawRange(0,0)
 const mat=new T.ShaderMaterial({uniforms:uni,transparent:true,depthTest:true,depthWrite:false,
 vertexShader:`uniform vec2 pixel;
 uniform float clock;
 varying float strength;
 void main(){
 vec4 eye=viewMatrix*vec4(position,1.);
 float d=length(eye.xyz);
 gl_Position=projectionMatrix*eye;
 gl_PointSize=clamp(.175/(pixel.y*max(.18,d)),3.,38.);
 strength=smoothstep(.68,1.53,d)*(1.-smoothstep(9.,25.,d))*(.806+.176*cos(float(gl_VertexID)*.65-clock*3.7));
 }`,
 fragmentShader:`varying float strength;
 void main(){
 float r=length(gl_PointCoord-.5);
 float alpha=1.-smoothstep(.21,.51,r);
 vec3 c=mix(vec3(1.,.833,.297),vec3(.163,.237,.304),smoothstep(.196,.277,r));
 gl_FragColor=vec4(c,alpha*strength);
 }`})
 trailMesh=new T.Points(geom,mat);trailMesh.visible=false;trailMesh.renderOrder=1002;trailMesh.frustumCulled=false;world.add(trailMesh)
}
function walkingGuide({getFeet,toast,closeMap}){
 const $=id=>document.getElementById(id),bar=$('guide'),label=$('guide-main'),length=$('guide-distance'),arrow=$('guide-arrow'),line=$('guide-line'),hud=document.querySelector('.hud')
 const cam=camera.position
 let destination=null,leg=null,route=null,job=null,lastStart=-1e5,next=1,section=null,atExit=false
 const state=()=>({layer,x:cam.x,z:cam.z,feet:getFeet()})
 function reset(){
 route=job=leg=null;next=1;section=null;atExit=false
 line.setAttribute('points','');trailVisible=false;bar.hidden=true
 }
 function cancel(){reset();destination=null;$('btn-clear-route').hidden=true}
 function solve(){
 reset()
 if(!destination||ride)return
 const start=state()
 section=areaOf(start);leg=nextLeg(start,destination)
 if(!leg){cancel();return}
 lastStart=performance.now()
 job=walkingRoute(start,leg)
 bar.hidden=false;label.textContent='Прокладываю путь…';length.textContent='';arrow.hidden=true
 }
 function select(id){
 destination=places[id];closeMap();$('btn-clear-route').hidden=false;solve()
 }
 function plot(){
 if(!trailMesh)makeTrail()
 const p=trailMesh.geometry.getAttribute('position')
 let j=0,run=.24
 for(let i=max(1,next-1);i<route.length&&j<p.count;i++){
 let a=route[i-1],b=route[i],l=hypot(a.x-b.x,a.z-b.z)
 for(;run<l&&j<p.count;run+=.638){
 let x=mix(a.x,b.x,run/l),z=mix(a.z,b.z,run/l),y=height(x,z,mix(a.y,b.y,run/l))
 p.setXYZ(j++,x,y+.158,z)
 }
 run-=l
 }
 p.needsUpdate=true;trailMesh.geometry.setDrawRange(0,j)
 }
 function update(now){
 trailVisible=false
 if(!destination)return
 if(ride){bar.hidden=true;return}
 if(areaOf(state())!==section)solve()
 if(job){
 const until=performance.now()+5.6
 do{
 let t=job.next()
 if(!t.done)continue
 job=null;route=t.value
 if(!route){cancel();toast('Нет прохода. Отойдите от препятствия и выберите путь снова');return}
 line.setAttribute('points',route.map(p=>sheetPoint(layer,p.x,p.z,p.y).map(k=>k.toFixed(1)).join(',')).join(' '))
 plot()
 break
 }while(performance.now()<until)
 }
 if(!route)return
 let left=hypot(cam.x-leg.x,cam.z-leg.z),sameLevel=abs(getFeet()-height(leg.x,leg.z,leg.feet??leg.base??0))<1.24
 atExit=leg.to&&left<leg.r&&sameLevel
 if(!leg.to&&left<.935&&sameLevel){
 let n=destination.name
 cancel();toast('Вы на месте · '+n);return
 }
 if(atExit){
 label.textContent=destination.name
 length.textContent='Нажмите E';arrow.hidden=true;return
 }
 let best=Infinity,idx=1,part=0
 for(let i=1;i<route.length;i++){
 let a=route[i-1],b=route[i],u=b.x-a.x,v=b.z-a.z
 let t=clamp(((cam.x-a.x)*u+(cam.z-a.z)*v)/(u*u+v*v||1))
 let d=hypot(cam.x-a.x-u*t,cam.z-a.z-v*t,getFeet()-mix(a.y,b.y,t))
 if(d<=best+.001){best=d;idx=i;part=t}
 }
 if(best>2.1&&now-lastStart>832){solve();return}
 if(idx!==next){next=idx;plot()}
 let q=route[min(idx,route.length-1)]
 if(part>.9&&idx<route.length-1)q=route[idx+1]
 let r=hypot(cam.x-q.x,cam.z-q.z)+q.remaining
 arrow.hidden=false
 arrow.style.transform='rotate('+(camera.rotation.y-atan2(cam.x-q.x,cam.z-q.z))+'rad)'
 label.textContent=leg.to?leg.text:destination.name
 length.textContent=max(1,round(r))+' м'
 bar.title=leg.to?'Конечная точка — '+destination.name:destination.name
 trailVisible=!hud.classList.contains('hidden')
 }
 $('btn-clear-route').onclick=cancel
 $('btn-guide-stop').onclick=cancel
 window.summer.walkTo=select
 return {cancel,solve,select,update}
}

