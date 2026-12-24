import * as T from 'three'

// Attachment points in the painted views, ordered by anatomical side.
// In profile the second strand emerges from behind the head.
const ties={
 9:[[[114,259],[253,259]],[[451,253],[572,250]],[[778,248],[763,249]],[[1135,247],[1067,248]],[[1502,245],[1377,245]]],
 10:[[[63,385],[305,385]],[[408,383],[612,379]],[[738,387],[778,386]],[[1153,385],[1027,383]],[[1551,392],[1311,392]]]
}
const {sin,cos,PI,min}=Math
const steps=56,around=32,stride=(steps+1)*around
export function locks(parent,uni){
 const geo=new T.BufferGeometry(),idx=[]
 const buffer=()=>new T.BufferAttribute(new Float32Array(stride*4*3),3).setUsage(T.DynamicDrawUsage)
 const coords=buffer(),colors=buffer()
 for(let n=0;n<4;n++)for(let j=0;j<steps;j++)for(let k=0;k<around;k++){
  const i=n*stride+j*around+k,l=n*stride+j*around+(k+1)%around
  idx.push(i,i+around,l,l,i+around,l+around)
 }
 geo.setAttribute('position',coords);geo.setAttribute('color',colors);geo.setIndex(idx)
 const shader=new T.ShaderMaterial({uniforms:uni,vertexColors:true,side:T.DoubleSide,
  vertexShader:`
   uniform mat4 sunMatrix;
   uniform sampler2D depthSun;
   uniform float night,evening;
   uniform bool party;
   varying vec3 paint;
   void main(){
    vec4 p=vec4(position,1.);
    vec3 q=(sunMatrix*p).xyz*.5+.5;
    float sun=step(q.z-.0006,textureLod(depthSun,q.xy,0.).r);
    vec3 light=mix(vec3(.84,.87,.97),vec3(1.,.98,.94),sun);
    light*=mix(vec3(1.),vec3(1.,.81,.67),evening);
    paint=color*mix(light,vec3(.41,.53,.75)+(party?.24:0.),night);
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`varying vec3 paint;void main(){gl_FragColor=vec4(paint,1.);}`})
 const mesh=new T.Mesh(geo,shader)
 mesh.layers.set(1);mesh.frustumCulled=false;parent.add(mesh)
 const anchor=new T.Vector3(),v=new T.Vector3(),inv=new T.Matrix4()
 let strands=0
 function add(p,card,view,a,b,top,end,flip,bow){
  const id=p.lookId
  if(!ties[id])return
  const braid=id===9,{root,torso}=p.model
  inv.copy(root.matrixWorld).invert()
  card.updateMatrixWorld()
  for(let side=0;side<2;side++){
   const [x,y]=ties[id][view][side],s=flip*(side?1:-1)
   const u=flip*((x-a)/(b-a)-.5)
   anchor.set(u,.5-(y-top)/(end-top)+(braid?.041:.063),bow*(1-4*u*u)-.024).applyMatrix4(card.matrixWorld).applyMatrix4(inv)
   // The studio can compare two illustrated copies of the same person.
   let i=strands++*stride
   for(let j=0;j<=steps;j++){
    const t=j/steps,m=min(1,t*(braid?3.7:1.85)),ease=m*(2-m)
    const beat=t*PI*13.5
    const swing=.042*p.step*sin(p.phase-t*1.8)+.012*sin(p.clock*2-t*3)+.04*p.dance*sin(6*p.clock-t)
    const width=braid?.137:.188+.049*sin(PI*t)
    const cx=anchor.x+(s*width+torso.position.x-anchor.x)*ease+t*swing+(braid?.007*sin(beat):.014*s*sin(t*8))
    const cy=anchor.y-t*(braid?.477:p.seated?.76:.91)
    const cz=anchor.z+(-.154-anchor.z)*ease-t*(.028+.048*p.step)+s*t*swing
    const tie=braid&&j>=47&&j<=49
    const radius=braid?(tie?.021:(.034-.013*t)*(1+.15*sin(2*beat))):(.041+.011*sin(5*t))*(1-.45*t*t)
    for(let k=0;k<around;k++){
     const angle=k*2*PI/around
     const ridge=sin(6*angle+3*sin(t*5)+s*t)
     const r=radius*min(1,(braid?35:15)*t,10*(1-t))*(braid?1:1+.14*ridge)
     const tip=braid?0:.068*t**6*ridge
     v.set(cx+r*sin(angle),cy+tip,cz+r*cos(angle)).applyMatrix4(root.matrixWorld)
     coords.setXYZ(i,v.x,v.y,v.z)
     const light=(.88+.14*cos(angle+.52)+.11*sin(4*angle+5*t))*
      (braid?1+.16*sin(beat*2+angle*2):.94+.154*ridge+.12*Math.max(0,sin(22*t+ridge*.37))**6)
     if(tie)colors.setXYZ(i,.83,.15,.093)
     else if(braid)colors.setXYZ(i,light,light*.792,light*.451)
     else colors.setXYZ(i,light*.389,light*.824,light*.795)
     i++
    }
   }
  }
 }
 return {add,begin(){strands=0},finish(){
  mesh.visible=!!strands
  if(strands){
   geo.setDrawRange(0,strands*steps*around*6)
   coords.needsUpdate=colors.needsUpdate=true
  }
 }}
}
