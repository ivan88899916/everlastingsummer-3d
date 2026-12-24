import * as T from 'three'

// A single dynamic mesh for the six skirts. Each pleat has a broad lit
// panel, a rolled edge and a narrow return. Distances are in root space.
const rings=[0,.063,.086,.21,.38,.61,.8,.944,.975,1]
const columns=16*4
const arc=Array.from({length:columns},(_,i)=>{
 const a=(Math.floor(i/4)+[0,.67,.82,.94][i%4]+.21)*Math.PI/8
 const curve=x=>Math.sign(x)*Math.pow(Math.abs(x),.77)
 return {x:curve(Math.sin(a)),z:curve(Math.cos(a)),fold:[.002,.008,-.013,-.009][i%4],wave:Math.sin(a*4)}
})
const count=rings.length*columns
const {abs,max,min,sin}=Math
export function skirts(parent,uni){
 const geo=new T.BufferGeometry(),index=[]
 const position=new T.BufferAttribute(new Float32Array(6*count*3),3).setUsage(T.DynamicDrawUsage)
 const color=new T.BufferAttribute(new Float32Array(6*count*3),3)
 for(let n=0;n<6;n++)for(let j=0;j<rings.length;j++)for(let k=0;k<columns;k++){
  const v=n*count+j*columns+k
  if(j){
   const next=n*count+j*columns+(k+1)%columns
   index.push(v-columns,v,next,next,next-columns,v-columns)
  }
  const {z}=arc[k]
  const shade=(j<2?.66:j===8?.67:j===9?.49:[1.03,1.11,.57,.75][k%4])*(.89+.14*z+.07*rings[j])
  color.setXYZ(v,.212*shade,.298*shade,.454*shade)
 }
 geo.setAttribute('position',position);geo.setAttribute('color',color);geo.setIndex(index)
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni,vertexColors:true,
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
    vec3 light=mix(vec3(.82,.845,.95),vec3(1.04,1.,.985),sun);
    light*=mix(vec3(1.),vec3(1.,.82,.68),evening);
    paint=color*mix(light,vec3(.42,.53,.75)+(party?.24:0.),night);
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`varying vec3 paint;void main(){gl_FragColor=vec4(paint,1.);}`}))
 mesh.layers.set(1);mesh.frustumCulled=false;parent.add(mesh)
 const v=new T.Vector3()
 let num=0
 function drape(p){
  const {torso,root,legs}=p.model,hip=torso.position
  const l=legs[0].shin.position,r=legs[1].shin.position
  const motion=p.step*sin(p.phase-.42)
  let i=num++*count
  for(const u of rings){
   const ease=min(1,u*3),flare=.027*ease+.052*u
   // Track the intersection of each thigh with this cloth ring. A raised
   // knee reaches the same height much sooner than a straight leg.
   const drop=max(0,.397*u-.032)
   const left=l.z*min(1,drop/max(.19,hip.y-l.y))
   const right=r.z*min(1,drop/max(.19,hip.y-r.y))
   const split=abs(left-right)
   for(const {x,z,fold,wave} of arc){
    const f=fold*(.12+.88*u),side=max(-1,min(1,2.27*x))
    const leg=(l.z+r.z+(r.z-l.z)*side)/2
    let dx=x*(.126+flare+f),y=.065-u*.397,dz=z*(.097+.036*u+.009*ease+f)
    const sit=p.sitBlend??(p.seated?1:0)
    const k=u*u
    dx+=k*(.011*motion+.023*p.dance*sin(p.phase)-.42*hip.x)
    const centre=(left+right)*.5+(right-left)*.36*x
    dz+=centre+z*(.017*ease+split*(.4-.18*abs(x)))
    y+=k*(.006*wave+.012*motion*x+.088*abs(leg)+f*.24)
    if(sit){
     // The front follows the knees. The sides turn down and the back
     // gathers on the seat instead of extending through the bench.
     const front=max(0,z),back=max(0,-z)
     dx+=(x*(.127+.05*ease+.026*u+f)-dx)*sit
     dz+=(z*(.098+.038*ease+f)+u*max(0,.48+.56*z)*(.365+.25*(leg-.36))-dz)*sit
     y+=(.065+ease*(.036*front-.151*(1-front))-.012*u*back-.048*u*u*front-y)*sit
    }
    v.set(dx+hip.x,y+hip.y,dz).applyMatrix4(root.matrixWorld)
    position.setXYZ(i++,v.x,v.y,v.z)
   }
  }
 }
 return {drape,begin(){num=0},finish(){
  mesh.visible=num>0
  if(num){position.needsUpdate=true;geo.setDrawRange(0,num*(rings.length-1)*columns*6)}
 }}
}
