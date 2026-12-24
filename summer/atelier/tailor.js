// Cloth and articulated limbs for the illustrated version. Positions along a
// bone are in fractions of its IK length. Widths and offsets are in metres.
import * as T from 'three'
import {skirts} from './skirt.js'
import {outfit} from './roster.js'

function profile(rows,folds=0){
 const n=folds?32:20,xyz=[],index=[]
 for(let j=0;j<rows.length;j++){
  const [y,w,d=w,z=0,tuck=0]=rows[j]
  for(let k=0;k<n;k++){
   const a=k*2*Math.PI/n
   const r=1+folds*tuck*Math.cos(8*a)
   xyz.push(w*r*Math.sin(a),y,z+d*r*Math.cos(a))
   if(j){
    const i=(j-1)*n+k,l=(j-1)*n+(k+1)%n
    index.push(i,l,i+n,i+n,l,l+n)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setIndex(index);geo.computeVertexNormals()
 return geo
}

// The outline expands along world-space normals. This avoids a thicker line
// at the end of a long, foreshortened forearm.
const vertex=`
 uniform mat4 sunMatrix;
 uniform sampler2D depthSun;
 uniform vec3 sun;
 uniform float night,evening;
 uniform bool party;
 varying vec3 paint;
 void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  mat3 m=mat3(instanceMatrix);
  vec3 n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  #ifdef INK
   paint=instanceColor*.32+vec3(.069,.05,.113);
   p.xyz+=n*.00155;
  #else
   vec3 q=(sunMatrix*p).xyz*.5+.5;
   float sunny=step(q.z-.0006,textureLod(depthSun,q.xy,0.).r);
   float side=dot(n,sun);
   vec3 lit=mix(vec3(.82,.805,.90),vec3(1.025,.996,.977),smoothstep(-.18,.12,side));
   lit+=.038*n.y+.045*max(0.,side);
   vec3 shade=mix(vec3(.895,.921,.985),vec3(1.,.985,.95),sunny);
   shade*=mix(vec3(1.),vec3(1.,.795,.641),evening);
   shade=mix(shade,vec3(.415,.521,.744)+(party?.234:0.),night);
   paint=instanceColor*lit*shade;
  #endif
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
const fragment=`varying vec3 paint;void main(){gl_FragColor=vec4(paint,1.);}`
const trousers=0x364b6a,trim=0x253452,cloth=0xfff6ed,cream=0xfff8db


export function tailor(parent,uni){
 const drapes=skirts(parent,uni)
 const palm=new T.Matrix4(),along=new T.Vector3(),across=new T.Vector3(),normal=new T.Vector3()
 const groups=[],mat=new T.ShaderMaterial({uniforms:uni,vertexShader:vertex,fragmentShader:fragment})
 const ink=new T.ShaderMaterial({uniforms:uni,vertexShader:vertex,fragmentShader:fragment,side:T.BackSide,defines:{INK:1}})
 const colours=new Map()
 const transform=new T.Matrix4(),offset=new T.Matrix4(),v=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3()
 function cut(geo,count=16,outline=true){
  const main=new T.InstancedMesh(geo,mat,count)
  main.instanceMatrix.setUsage(T.DynamicDrawUsage)
  main.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage)
  const edge=outline?new T.InstancedMesh(geo,ink,count):null
  if(edge){edge.instanceMatrix=main.instanceMatrix;edge.instanceColor=main.instanceColor}
  for(const piece of [main,edge])if(piece){
   piece.layers.set(1);piece.frustumCulled=false;parent.add(piece)
  }
  groups.push({main,edge})
  return (bone,hex,x=0,y=0,z=0,w=1,h=1,d=1,turn=0)=>{
   const i=main.count++
   if(i>=count)throw Error('Outfit capacity')
   if(!colours.has(hex))colours.set(hex,new T.Color(hex).convertLinearToSRGB())
   offset.compose(v.set(x,y,z),rotation.set(0,0,Math.sin(turn/2),Math.cos(turn/2)),scale.set(w,h,d))
   main.setMatrixAt(i,transform.multiplyMatrices(bone.matrixWorld,offset))
   main.setColorAt(i,colours.get(hex))
  }
 }
 const oval=cut(new T.SphereGeometry(.5,16,12),18)
 const seam=cut(new T.SphereGeometry(.5,12,8),6*18,false)
 const neck=cut(profile([[.39,.067,.063],[.455,.052,.05],[.491,.048,.046],[.523,.047,.047],[.528,0]]))
 const waist=cut(profile([[-.098,.097,.081],[-.061,.153,.092],[.009,.164,.103],[.052,.139,.094],[.062,.132,.076],[.064,0]]))
 const sleeve=cut(profile([[-.128,0],[-.106,.032],[-.055,.051],[.012,.064,.069],[.25,.068,.073,0,.65],[.49,.071,.079,0,1],[.513,.07,.078,0,.85],[.515,0]],.046))
 const cuff=cut(profile([[.46,.072,.0795],[.508,.073,.081],[.511,0]]),16,false)
 const upper=cut(profile([[.34,.044],[.58,.042],[.84,.036],[1,.035],[1.08,.025],[1.108,0]]),16)
 const lower=cut(profile([[-.096,0],[-.076,.023],[.017,.035],[.234,.038],[.41,.036],[.81,.024],[1.03,.022],[1.071,0]]))
 const shorts=cut(profile([[-.1,.055,.059],[.02,.0835,.097],[.32,.086,.097,.004,.75],[.596,.088,.094,.004,1],[.64,.089,.095,.004,.9],[.644,0]],.047))
 const hem=cut(profile([[.593,.089,.096,.004,1],[.624,.09,.097,.004,1]] , .048),16,false)
 const thigh=cut(profile([[.45,.073],[.654,.068],[.784,.061],[.956,.052],[1.01,.05],[1.096,.036],[1.13,0]]))
 const shank=cut(profile([[-.102,0],[-.081,.035],[.016,.051],[.19,.054],[.409,.048],[.56,.041],[.616,0]]))
 const sock=cut(profile([[.411,0],[.411,.051],[.527,.047],[.72,.037],[.874,.032],[.966,.034],[1.06,.04],[1.08,0]]))
 const stripe=cut(profile([[.45,.0515],[.48,.05]]),16,false)
 const shoe=cut(profile([[-.06,0],[-.058,.057,.119,.052],[-.02,.058,.123,.055],[-.007,.056,.116,.052],[.015,.049,.081,.026],[.027,.046,.056],[.03,0]]))
 const sole=cut(profile([[-.076,0,.001,.051],[-.075,.057,.117,.052],[-.07,.06,.123,.055],[-.056,.06,.124,.055],[-.054,.059,.12,.055]]))
 function dress(p){
  const {torso,arms,legs,solve,root}=p.model
  const {id:i,skin,shadow,skirt}=outfit(p)
  const navy=i===4?0x2a4264:trousers,slim=skirt?.819:.884
  const relaxed=!p.seated&&!p.reach&&!p.wave&&!p.speech&&!p.dance&&!p.carryBook
  const rolled=i===6
  // The same endpoint constraints as the old body keep the book and volley
  // in place. Only the shoulder sockets and sleeve lengths move upwards.
  for(const {s,upper,lower,hand} of arms){
   upper.position.set(s*.158*slim,.382,0)
   if(relaxed){
    hand.position.x*=skirt?1.08:.955
    hand.position.y+=.014
    // Small differences at rest. Blend back to the shared swing when walking.
    const rest=1-p.step
    if(i===1||i===7){
     hand.position.x+=(s*.034-hand.position.x)*rest
     hand.position.z+=.177*rest
     hand.position.y+=.064*rest
    }
    if((i===5||i===6)&&s===1){
     hand.position.x+=(.162-hand.position.x)*rest
     hand.position.y+=.152*rest
     hand.position.z+=.027*rest
    }
   }
   const hip=(i===5||i===6)&&s===1&&relaxed?1-p.step:0
   const clasp=(i===1||i===7)&&relaxed?1-p.step:0
   const wave=s===1?p.wave:0
   const swing=p.step*Math.sin(p.phase-.21)*s
   solve(upper,lower,hand.position,.277,s*(.34+hip+clasp+.46*wave-.07*swing),-.52-.42*wave,-.87+.52*hip+.59*clasp+.75*wave+.13*swing)
   if(wave===1)hand.rotation.set(.06,-.25,(.4-hand.position.x)*3)
   else{
    // Define the wrist from the forearm and the body's lateral axis.
    // Pointing a palm straight down must not introduce a 180 degree twist.
    along.subVectors(hand.position,lower.position).normalize()
    across.set(1,0,0).addScaledVector(along,-along.x).normalize()
    normal.crossVectors(across,along)
    hand.quaternion.setFromRotationMatrix(palm.makeBasis(across,along,normal))
    hand.rotateY(s*(p.seated?.35:p.reach?.87:1.05-.65*clasp))
    hand.rotateX(.18+.086*p.step*Math.sin(p.phase-.46)*s)
    if(wave){
     rotation.copy(hand.quaternion)
     hand.rotation.set(.06,-.25,(.4-hand.position.x)*3)
     hand.quaternion.slerp(rotation,1-wave)
    }
   }
  }
  root.updateMatrixWorld(true)
  neck(torso,shadow,0,0,0,slim,1,slim)
  waist(torso,navy,0,0,0,skirt?.78:.88,skirt?.85:1,skirt?.81:.9)
  if(skirt)drapes.drape(p)
  for(const {s,upper:a,lower:b,hand:h} of arms){
   upper(a,skin,0,0,0,.91,1,.91);lower(b,skin,0,0,0,.91,1,.91)
   sleeve(a,rolled?0xfff1db:0xf8f1f1,0,0,0,slim,rolled?.801:1,slim)
   cuff(a,rolled?0xb84b36:0xcac6dc,0,0,0,slim,rolled?.81:1,slim)
   oval(h,skin,0,.027,0,.068,.105,.047)
   seam(h,skin,-s*.028,.023,.003,.035,.069,.032,s*.48)
   for(let j=0;j<4;j++){
    const len=[.073,.081,.076,.059][j]
    const waving=p.wave&&s===1
    seam(h,skin,s*(j-1.5)*(waving?.017:.0132),.052+len*.23,0,.019,len,.024,waving?(1.5-j)*.11:-.095*s)
   }
  }
  for(const {thigh:a,shin:b,foot:f} of legs){
   thigh(a,skin,0,0,0,.894,1,.894);shank(b,skin,0,0,0,.894,1,.894)
   if(skirt)shorts(a,trim,0,0,0,.796,.83,.78)
   else{shorts(a,navy,0,0,0,.88,1,.9);hem(a,trim,0,0,0,.88,1,.9)}
   sock(b,cloth,0,0,0,.894,1,.894);stripe(b,i===5||i===8?0xc64132:trim,0,0,0,.894,1,.894)
   shoe(f,i===5||i===8?0xb83e33:skirt?0x723c39:0x35344a)
   sole(f,0x292539)
   seam(f,cream,0,-.05,.057,.12,.011,.251)
   for(let j=0;j<3;j++)seam(f,cream,0,.025-j*.007,.065+j*.021,.067,.009,.012)
  }
 }
 return {dress,begin(){drapes.begin();for(const {main} of groups)main.count=0},finish(){
  drapes.finish()
  for(const {main,edge} of groups){
   main.visible=!!main.count
   if(edge){edge.count=main.count;edge.visible=main.visible}
   if(main.visible){main.instanceMatrix.needsUpdate=true;main.instanceColor.needsUpdate=true}
  }
 }}
}
