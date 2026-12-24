// A small jointed hiker. Keep its meshes out of the static camp shadow pass.
function makeCompanion(){
 const root=new T.Group(),torso=new T.Group(),head=new T.Group()
 root.add(torso);torso.add(head);head.position.y=1.54
 const cap=new T.MeshLambertMaterial({flatShading:true})
 const materials=new Map(),ball=new T.SphereGeometry(.5,14,10),box=new T.BoxGeometry()
 const skin=0xffc494,hair=0x57352a,navy=0x263854,shirt=0xfff3d4,boots=0x643e33
 function part(parent,color,x,y,z,w,h,d,geo=ball){
  // The camp's post-processing pass expects display-space colours.
  if(color!=='cap'&&!materials.has(color))materials.set(color,new T.MeshLambertMaterial({
   color:new T.Color(color).convertLinearToSRGB(),flatShading:true
  }))
  const m=new T.Mesh(geo,color==='cap'?cap:materials.get(color))
  m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const light=new T.HemisphereLight(0xfffaff,0xefe7db,2.38)
 const sun=new T.DirectionalLight(0xfff6df,1.12)
 sun.position.set(-3,6,-4);world.add(light,sun)
 part(torso,shirt,0,1.128,0,.516,.607,.334)
 part(torso,navy,0,.908,0,.451,.258,.32)
 part(torso,skin,0,1.381,0,.164,.185,.165)
 part(torso,0xd8392c,0,1.341,0,.346,.089,.29)
 part(torso,0xe3442b,0,1.25,-.14,.085,.19,.064).rotation.z=.23
 part(torso,'cap',0,1.13,.194,.398,.478,.22)
 part(torso,0x94522a,0,1.053,.279,.293,.18,.113)
 part(head,skin,0,0,0,.385,.423,.371)
 part(head,hair,0,.046,.065,.41,.397,.324)
 part(head,'cap',0,.142,0,.46,.283,.449)
 part(head,'cap',0,.097,-.156,.432,.045,.35)
 part(head,shirt,0,.195,-.19,.087,.083,.032)
 part(head,0x963d34,0,-.081,-.17,.071,.015,.013)
 const limbs=[]
 for(const s of [-1,1]){
  part(head,hair,s*.161,.04,-.078,.063,.145,.09)
  part(head,skin,s*.19,-.008,0,.062,.092,.069)
  part(head,0x302633,s*.075,.005,-.174,.035,.056,.024)
  part(torso,0x805334,s*.152,1.219,-.105,.046,.295,.051).rotation.x=.18
  const arm=new T.Group(),leg=new T.Group(),shin=new T.Group()
  arm.position.set(s*.234,1.29,0);leg.position.set(s*.113,.866,0)
  shin.position.y=-.393;leg.add(shin);torso.add(arm,leg)
  arm.rotation.z=s*.099
  part(arm,shirt,0,-.087,0,.162,.26,.194)
  part(arm,skin,0,-.327,-.018,.115,.397,.121).rotation.x=.13
  part(arm,skin,0,-.537,-.061,.112,.154,.122)
  part(leg,navy,0,-.14,0,.215,.405,.253)
  part(leg,skin,0,-.34,0,.149,.247,.151)
  part(shin,skin,0,-.11,0,.135,.319,.14)
  part(shin,shirt,0,-.267,0,.142,.249,.15)
  part(shin,boots,0,-.385,-.05,.17,.144,.287)
  part(shin,0x362d31,0,-.436,-.05,.145,.033,.237,box)
  limbs.push({arm,leg,shin,s})
 }
 const shade=new T.Mesh(new T.CircleGeometry(.34,24),new T.MeshBasicMaterial({color:0x291e29,transparent:true,opacity:.25,depthWrite:false}))
 shade.rotation.x=-H;shade.scale.y=.7;shade.position.y=.018;root.add(shade)
 root.traverse(o=>o.layers.set(1));camera.layers.enable(1)
 root.visible=false;world.add(root)
 let phase=0,amplitude=0
 function stride(speed,dt){
  const running=speed>3.6
  amplitude=mix(amplitude,min(speed/2.4,1)*(running?.83:.54),1-Math.exp(-17*dt))
  phase+=dt*min(speed,6)*(running?2.45:3.9)
  pose(phase,amplitude)
 }
 function pose(phase,amplitude){
  for(const {arm,leg,shin,s} of limbs){
   const swing=amplitude*sin(phase)*s
   arm.rotation.x=.09-swing
   leg.rotation.x=swing
   shin.rotation.x=-max(0,s*cos(phase))*amplitude*1.34
  }
  torso.position.y=-.026+abs(sin(phase))*.065*amplitude
  torso.rotation.y=.13*sin(phase)*amplitude
  light.intensity=period===2||layer===1?1.27:2.38
  sun.intensity=period===2||layer===1?.57:1.12
 }
 return {root,stride,pose,cap,ball,box,shade,color:slot=>cap.color.set(slot===1?0xf36830:0x149ca5).convertLinearToSRGB()}
}
