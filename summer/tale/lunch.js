// The table, the two chairs and the dialogue camera share the hall's local axes.
function winterLunch(x,z,h){
 const top=h+.001
 winterLunch.seat={origin:xyz([x,top,z]),yaw:a0}
 dress(488525,()=>local(x, z,0,()=>{
  const china=0xfff9e6
  box(-.52,-.004,0,1.837,.008,.856,0xe8debe,-2)
  box(.105,.009,.065,.495,.017,.305,0x566d90)
  box(.105,.019,.065,.464,.004,.278,0xc3d1d9)
  pole(-.014,.022,.04,.062,.065,china,.1,32)
  pole(-.014,.087,.04,.096,.002,0xf2cc84,.096,32)
  hoop(-.014,.09,.04,.099,.004,china,32,1)
  for(let i=0;i<36;i++){
   const a=R(0,TAU),r=R(.009,.086)
   oval(r*cos(a)-.014,.09,.04+r*sin(a),.006,.002,.004,pick([0x50814a,0xd98345,0xf9efa9]),6,3)
  }
  pole(.218,.022,.046,.087,.026,china,.118,32)
  hoop(.218,.048,.046,.115,.004,china,32,1)
  oval(.258,.066,.071,.042,.021,.058,0x9f5229,14,7)
  for(let i=0;i<63;i++){
   const a=i*2.4,r=.074*sqrt(i/63),u=.191+r*cos(a)*.81,v=.035+r*sin(a),y=.073-.275*r
   tube([u,y,v],[u+.011,y+.004,v+.009],.005,pick([0xffc455,0xeebe63,0xffdb76]),.005,7)
  }
  oval(-.156,.013,.012,.022,.008,.036,0xabbcc6,12,5)
  tube([-.156,.015,.038],[-.15,.014,.195],.007,0xb3c7d7)
 },top))
}

// UV silhouette shared by the three 1920 × 1080 illustrations. Holes between
// the locks let the actual dining hall show through. The source art stays intact.
function lunchSilhouette(){
 const mask=document.createElement('canvas')
 mask.width=1920;mask.height=1080
 const c=mask.getContext('2d')
 c.fillStyle='white'
 c.fill(new Path2D(`
 M 802 292 Q 800 192 862 139 Q 924 77 989 96
 Q 1038 76 1124 129 Q 1215 188 1202 353
 Q 1194 376 1206 406 Q 1219 444 1209 465
 Q 1233 484 1231 521 Q 1232 587 1283 616
 Q 1315 638 1341 665 Q 1317 644 1263 617
 L 1272 646 Q 1292 664 1335 705 L 1317 701
 Q 1328 721 1349 740 Q 1368 757 1380 786
 L 1366 786 Q 1356 759 1336 742 L 1340 786
 L 1279 786 L 1277 774 L 1270 786 L 1256 786
 Q 1244 801 1210 821 Q 1199 828 1185 820
 Q 1177 813 1141 803 L 1128 788 L 1097 787
 Q 1084 793 1053 790 L 994 789 Q 970 797 928 788
 L 862 787 Q 839 806 819 815 Q 795 824 767 807
 L 755 785 L 711 785 L 721 752 L 695 784 L 606 785
 Q 611 766 632 754 L 639 739 L 620 728 L 644 729
 Q 666 695 708 669 Q 740 644 753 609
 Q 771 514 777 514 Q 782 479 792 475 L 803 439
 Q 809 429 814 423 L 792 441 L 811 420
 Q 777 351 802 292 Z
 M 817 437 L 827 458 L 817 460 Z
 M 655 781 Q 673 714 739 660 L 706 707 L 675 729 L 662 772 Z
 M 675 740 L 707 725 L 692 747 L 666 766 Z
 M 1282 745 L 1294 785 L 1305 785 L 1309 756 L 1293 717 Z
 M 1333 784 L 1321 739 L 1315 784 Z
 `),'evenodd')
 return new T.CanvasTexture(mask)
}

function seatedLunch(images,media){
 const {origin,yaw}=winterLunch.seat
 const group=new T.Group()
 group.position.set(...origin)
 group.rotation.y=yaw
 group.visible=false
 world.add(group)
 // Only the player camera should render this sprite, never the sun's depth pass.
 camera.layers.enable(1)
 const maps=new Map()
 function texture(name){
  if(!maps.has(name))maps.set(name,loader.load(media[images[name]]))
  return maps.get(name)
 }
 const life=winterPerformance(1,texture)
 const cloth=new T.ShaderMaterial({
  transparent:true,uniforms:{...life.u,mask:{value:lunchSilhouette()},seated:{value:true}},
  vertexShader:`
   ${winterPoseGLSL}
   varying vec2 st;
   uniform bool seated;
   void main(){
    st=uv;
    vec3 p=seated?pose(position,.65-position.y,.72,.32):pose(position,1.-uv.y-.22,1.6,.22);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   ${winterFaceGLSL}
   varying vec2 st;
   uniform bool seated;
   uniform sampler2D mask;
   void main(){
    vec4 face=expression(st);
    if(seated)face.a*=texture2D(mask,st).g;
    if(face.a<.06)discard;
    vec2 px=vec2(st.x,1.-st.y)*vec2(seated?1920.:437.,1080.);
    gl_FragColor=vec4(eyelids(face.rgb,px)*vec3(.875,.875,.89),face.a);
   }`
 })
 const standing=new T.Mesh(new T.PlaneGeometry(.646,1.60,1,48),cloth)
 standing.layers.set(1)
 standing.position.set(-.16,.559,-.982)
 group.add(standing)
 const geometry=new T.PlaneGeometry(1,1,1,216)
 const {position,uv}=geometry.attributes
 // The bottom of the illustration crosses the far edge at row 785. Lay the
 // elbows forward on the tabletop, preserving their size from the player's seat.
 const eye=.414,chair=.682,edge=-.426,scale=.000935
 for(let i=0;i<position.count;i++){
  const x=(uv.getX(i)*1920-996)*scale,y=(785-1080*(1-uv.getY(i)))*scale
  const k=y>=0?1:eye/(eye-y)
  position.setXYZ(i,x*k,max(0,y)+.002,chair+(edge-chair)*k)
 }
 const girl=new T.Mesh(geometry,cloth)
 girl.name='Славя за столом'
 girl.layers.set(1)
 group.add(girl)
 // Soft contact shadows directly under the sleeves and scarf.
 const stamp=document.createElement('canvas')
 stamp.width=stamp.height=128
 const ctx=stamp.getContext('2d'),brush=ctx.createRadialGradient(64,64,0,64,64,64)
 brush.addColorStop(0,'rgba(49,24,36,.48)')
 brush.addColorStop(1,'rgba(49,24,36,0)')
 ctx.fillStyle=brush;ctx.fillRect(0,0,128,128)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(stamp),transparent:true,depthWrite:false})
 const shadows=new T.Group()
 group.add(shadows)
 for(const x of [-.166,0,.166]){
  const shadow=new T.Mesh(new T.PlaneGeometry(x ? .24 : .49,x ? .177 : .119),shade)
  shadow.layers.set(1)
  shadow.rotation.x=-H
  shadow.position.set(x,.001,x ? -.338 : -.368)
  shadows.add(shadow)
 }
 let action=0,time=0,frame,pitch=null
 function display(name){
  const cut=!group.visible||standing.visible!==(name==='sl normal')
  standing.visible=name==='sl normal'
  shadows.visible=girl.visible=!standing.visible
  cloth.uniforms.seated.value=girl.visible
  life.eyes(girl.visible?winterPortraitEyes.lunch:winterPortraitEyes.sl)
  life.line(frame,name,cut,'sl')
  group.visible=!!name
 }
 function changeSeat(){
  // Only the standing portrait moves across the aisle. The other pose
  // has the elbows drawn on the table and is anchored to the table edge.
  const t=clamp(time/.81),k=t*t*(3-2*t)
  if(action===84){
   standing.position.x=-.16-.70*(1-k)
   standing.position.y=.559+.013*sin(k*PI*4)
  }else{
   const rise=action===118?k:1-k
   pitch=mix(-.169,-.012,rise)
   const up=rise>.19
   if(up!==standing.visible)display(up?'sl normal':frame.bg)
   standing.position.set(-.16*rise,.298+.261*rise,-.62-.362*rise)
   girl.position.z=-.28*min(.19,rise)
  }
  if(t===1)action=0
 }
 return {
  sit(arriving){
   camera.position.copy(group.localToWorld(new T.Vector3(0,eye,chair)))
   camera.rotation.set(arriving ? -.012 : -.169,yaw,0,'YXZ')
  },
  tick(dt,reduced){
   pitch=null
   if(action){time+=dt;changeSeat()}
   if(group.visible)life.tick(dt,reduced)
   return pitch
  },
  snapshot:()=>group.visible?life.snapshot():null,
  expression(name,f,animate){
   action=name&&animate&&[84,87,118].includes(f.count)?f.count:0
   frame=f;time=0
   standing.position.set(-.16,.559,-.982)
   girl.position.z=0
   display(action===87||name&&!animate&&f.count===118?'sl normal':name)
   if(action)changeSeat()
  }
 }
}
