// Keep the two stone figures on the gates on their original geometry.
// The monument uses the same foot plane and crown height as sculpture(true,1).
export function bronze(change,offline){
 change('function sculpture(man,s){',castGenda.toString()+'\nfunction sculpture(man,s){\n if(man)return castGenda()')
 if(!offline)change(' gl_FragColor=vec4(result,1.);',patina+'\n gl_FragColor=vec4(result,1.);')
}

// Model coordinates in metres, before the common enlargement of the casting.
// Everything is part of the existing opaque geometry batch.
function castGenda(){
 const metal=-31,coat=0x566b60,crease=0x303e3e,edge=0x84917a
 const suit=0x4f6254,skin=0x86947c,light=0x9eaa8e,hair=0x44564e,iron=0x1a2a2e
 const panel=(a,b,c,d,color)=>face(a,b,c,d,color,metal)
 const line=(a,b,r,color,t=r,n=6)=>tube(a,b,r,color,t,n,metal,false)
 const round=(x,y,z,w,h,d,color,n=8,l=5)=>oval(x,y,z,w,h,d,color,n,l,metal)
 function stroke(points,r,color,n=5){
  for(let i=1;i<points.length;i++)line(points[i-1],points[i],r,color,r,n)
 }
 // Horizontal sections. The optional slanted rings at the knee and ankle
 // turn the folds into real ridges with their own light and shadow.
 function loft(rows,color,n=12){
  let prev
  for(let j=0;j<rows.length;j++){
   const [y,w,d,x=0,z=0,slope=0,twist=0]=rows[j],ring=[]
   for(let i=0;i<n;i++){
    const t=i*TAU/n,u=sin(t),v=cos(t)
    ring.push([x+w*u+twist*v,y+slope*u,z+d*v])
   }
   for(let i=0;i<n;i++){
    const k=(i+1)%n
    if(prev)panel(prev[i],prev[k],ring[k],ring[i],color)
    if(!j)panel(ring[k],ring[i],[x,y,z],null,color)
    if(j===rows.length-1)panel(ring[i],ring[k],[x,y,z],null,color)
   }
   prev=ring
  }
 }
 // Transport the frame along a curved sleeve to keep the elbow continuous.
 function sleeve(rows,color,n=10){
  let prev,axis=[0,0,1]
  for(let j=0;j<rows.length;j++){
   const [x,y,z,r,d=r]=rows[j],p=[x,y,z]
   const dir=unit(sub(rows[min(j+1,rows.length-1)],rows[max(j-1,0)]))
   const u=unit(cross(dir,axis)),v=cross(u,dir)
   axis=v
   const ring=[]
   for(let i=0;i<n;i++){
    const t=i*TAU/n
    ring.push(add(p,add(mul(u,r*cos(t)),mul(v,d*sin(t)))))
   }
   for(let i=0;i<n;i++){
    const k=(i+1)%n
    if(prev)panel(prev[k],prev[i],ring[i],ring[k],color)
    if(j===rows.length-1)panel(ring[k],ring[i],p,null,color)
    if(!j)panel(ring[i],ring[k],p,null,color)
   }
   prev=ring
  }
 }
 // The weight is on the straight leg. The free leg steps forward and bends.
 for(const s of [-1,1]){
  const f=s<0?-.172:.153,z=s<0?.006:-.034
  const toe=f+s*.027
  loft([[0,.073,.151,toe,z+.052],[.022,.076,.154,toe,z+.052],[.033,.074,.149,toe,z+.052]],crease)
  loft([[.029,.073,.149,toe,z+.052],[.057,.071,.148,toe,z+.052],[.078,.068,.118,f+.014*s,z+.032],[.107,.057,.078,f,z],[.159,.055,.065,f,z]],suit)
  stroke([[toe-.052,.063,z+.126],[toe,.075,z+.143],[toe+.052,.063,z+.126]],.003,edge)
  const bent=s<0,knee=bent?-.128:.13,front=bent?.089:.003
  const pleats=bent?[
   [.452,.067,.082,knee,front-.01,-.026],[.487,.076,.092,knee,front+.004,-.032],
   [.522,.074,.091,knee,front+.006,.011]
  ]:[[.48,.072,.085,knee,front,.007]]
  loft([[.081,.079,.099,f,z,.019*s],[.112,.086,.105,f,z,-.012*s],
   [.15,.068,.085,f-.004*s,z+.006,.021*s],[.187,.078,.096,f-.006*s,z,-.013*s],
   [.237,.072,.089,f-.01*s,z+.004,.017*s],[.396,.076,.085,knee+.012*s,front*.61,-.014*s],
   ...pleats,[.56,.072,.084,knee,front],
   [.692,.087,.103,s*.113,front*.67],[.833,.095,.119,s*.104,front*.22],[.94,.093,.108,s*.097]],suit,12)
  stroke([[f,.112,z+.103],[f-.011*s,.241,z+.093],[knee+.012*s,.396,front*.61+.085]],.0037,edge)
  stroke([[knee,.556,front+.085],[s*.113,.692,front*.67+.104],[s*.104,.831,front*.22+.121]],.0033,coat)
 }
 panel([-.178,.495,.159],[-.083,.445,.123],[-.135,.458,.171],null,crease)
 panel([-.141,.395,.139],[-.188,.421,.124],[-.177,.388,.119],null,edge)
 loft([[.803,.173,.11],[.887,.186,.129],[.985,.158,.117]],crease)
 // A long jacket with an open centre seam and partly turned shoulders.
 loft([[.84,.19,.132,.004,.003],[.868,.19,.134,.004,.002],
  [.975,.179,.124,.01,.001],[1.124,.171,.123,.014,.008],
  [1.271,.193,.132,.009,.014],[1.387,.22,.129,.005,.008,-.009],
  [1.441,.219,.103,0,.014,-.015],[1.484,.128,.092,.004,.016],
  [1.506,.076,.067,.004,.021]],coat,18)
 loft([[1.428,.076,.073],[1.543,.052,.06,.002,.034],[1.593,.061,.07,.005,.035]],crease)
 panel([-.033,.836,.138],[.039,.836,.138],[.011,1.012,.131],null,crease)
 line([.011,.98,.131],[.004,1.343,.148],.007,crease)
 panel([-.071,1.484,.096],[.069,1.484,.095],[.004,1.284,.152],null,edge)
 panel([-.019,1.467,.128],[.022,1.465,.128],[.014,1.273,.159],[-.006,1.278,.159],crease)
 for(const s of [-1,1]){
  const p=(x,y,z)=>[.004+s*x,y,z]
  panel(p(.071,1.494,.083),p(.122,1.422,.121),p(.082,1.412,.143),p(.006,1.266,.155),suit)
  panel(p(.081,1.415,.14),p(.133,1.387,.117),p(.007,1.227,.151),null,suit)
  line(p(.053,1.481,.111),p(.003,1.26,.16),.005,coat,.003)
  line(p(.071,1.017,.122),p(.158,1.028,.075),.007,crease)
  panel(p(.087,1.006,.121),p(.163,1.021,.071),p(.145,.988,.084),p(.086,.987,.119),coat)
  stroke([p(.202,1.367,.065),p(.168,1.216,.073),p(.159,1.124,.062)],.005,suit)
 }
 for(let j=0;j<3;j++)round(.014,1.189-.089*j,.14,.009,.009,.008,edge,6,3)
 // Hanging sleeve and gently curved fingers.
 sleeve([[-.145,1.406,.009,.066,.091],[-.199,1.38,.005,.069,.086],
  [-.211,1.286,-.009,.064,.076],[-.219,1.159,-.009,.05,.064],[-.223,1.125,-.013,.059,.064],
  [-.228,1.094,.004,.051,.057],[-.235,1.036,.016,.057,.061],[-.247,.935,.042,.049,.053],
  [-.25,.903,.049,.054,.057]],coat)
 sleeve([[-.25,.905,.049,.054,.056],[-.25,.893,.051,.054,.055]],crease)
 sleeve([[-.25,.896,.049,.034,.044],[-.252,.843,.054,.031,.046],[-.249,.811,.055,.026,.04]],skin,8)
 for(let j=0;j<4;j++){
  const z=.025+.019*j,y=.771+.004*abs(j-1)
  stroke([[-.26,.824,z],[-.254,y+.009,z],[-.228,y,z+.004]],.0097,skin,5)
 }
 line([-.234,.867,.081],[-.215,.818,.087],.015,skin,.011)
 // Forearm across the cheek, fingers touching the bridge of the glasses.
 sleeve([[.161,1.389,.016,.082,.094],[.206,1.362,.031,.074,.083],
  [.215,1.307,.117,.067,.073],[.217,1.25,.201,.065,.071],
  [.214,1.256,.235,.064,.061],[.197,1.301,.254,.062,.065],
  [.179,1.363,.243,.065,.068],[.156,1.412,.238,.057,.06],
  [.118,1.498,.218,.048,.056],[.106,1.517,.212,.054,.055]],coat,12)
 sleeve([[.106,1.517,.212,.054,.055],[.101,1.529,.209,.053,.054]],crease,12)
 sleeve([[.101,1.529,.209,.051,.049],[.094,1.544,.204,.049,.048]],edge,12)
 stroke([[.17,1.269,.285],[.189,1.338,.314],[.152,1.427,.293],[.113,1.487,.278]],.0045,edge)
 sleeve([[.094,1.534,.203,.035,.033],[.076,1.571,.191,.048,.029],[.047,1.606,.18,.043,.027]],skin)
 for(let j=0;j<4;j++){
  const p=[.021+.018*j,1.589+.009*j,.19-.013*j]
  const q=[.012+.017*j,1.631+.006*j,.174-.008*j]
  const tip=[.002+.016*j,1.651+.004*j,.154-.006*j]
  sleeve([[...p,.011],[...q,.0095],[...tip,.008]],j%2?skin:light,6)
  round(...tip,.008,.008,.008,light,6,3)
 }
 line([.051,1.56,.18],[.019,1.59,.153],.016,skin,.011)
 // The face turns slightly towards the viewer's left. Hair is formed as
 // a single swept cap rather than a set of disconnected spherical curls.
 loft([[1.536,.033,.046,0,.073],[1.555,.057,.067,-.002,.055],
  [1.591,.077,.078,-.003,.047],[1.63,.089,.094,0,.037],
  [1.666,.089,.097,.001,.035],[1.709,.092,.093,.002,.028],
  [1.752,.064,.067,.003,.027]],skin,16)
 loft([[1.579,.071,.058,.001,-.017],[1.63,.093,.077,.001,-.008],
  [1.685,.101,.109,.004,.014,-.016],[1.727,.099,.113,.004,.018,.01],
  [1.766,.073,.082,.013,.022,.013],[1.791,.021,.029,.01,.027]],hair,16)
 for(let i=0;i<5;i++){
  const u=i*.016
  stroke([[.083-u,1.745+u*.49,.089-u*.23],[.044-u,1.732+u*.38,.13-u*.134],
   [-.016-u,1.706+u*.29,.133-u*.43],[-.074-u*.29,1.701-u*.21,.095-u*.59]],.006,i%2?coat:0x788677)
 }
 for(const s of [-1,1]){
  round(s*.09,1.622,.022,.014,.027,.019,skin)
  line([-.005+.011*s,1.669,.135],[-.005+.073*s,1.667,.103],.008,hair,.005)
  round(-.006+.041*s,1.648,.124,.014,.006,.005,crease,6,4)
  const rim=i=>{
   const t=i*TAU/14
   return [-.005+s*(.044+.038*cos(t)),1.648+.032*sin(t),.148-.007*cos(t)]
  }
  for(let j=0;j<14;j++)line(rim(j),rim(j+1),.0055,iron,.0055,5)
  line(rim(0),[s*.098,1.645,.031],.004,iron)
 }
 line([-.016,1.655,.156],[.006,1.655,.156],.0045,iron)
 line([-.005,1.666,.123],[-.009,1.612,.152],.009,skin,.015)
 round(-.009,1.612,.149,.017,.009,.012,skin)
 line([-.032,1.584,.124],[.017,1.584,.124],.0037,crease)
 round(-.008,1.578,.124,.021,.005,.006,light)
}

// Existing noise channels give the cast metal irregular oxide and wear.
// Use the same branch for all views, including the night party and dusk.
const patina=`
 if(id==-31.){
  float age=smoothstep(.37,.637,.31*a.g+.46*b.r+.23*c.g);
  float wear=smoothstep(.49,.69,.57*c.r+.43*b.g);
  float polished=smoothstep(.11,.36,vC.g);
  float rim=1.-clamp(dot(n,V/dist),0.,1.);
  float facing=max(0.,dot(n,normalize(vec3(-.74,.59,.38))));
  float glow=(.16*rim*rim+.30*facing*facing)*polished;
  vec3 bronze=mix(result*vec3(1.08,.95,.84),result*vec3(.76,1.029,1.09),age);
  bronze*=mix(vec3(.62,.583,.61),vec3(.79,.799,.825),smoothstep(.43,.6,vC.g));
  bronze+=(.039*wear*polished+glow)*vec3(.945,1.,.997);
  result=mix(bronze,result+glow*vec3(.13,.53,.72),night);
 }`
