import * as T from 'three'

// Sample the original at its own resolution, independently of the walking sheet.
// UVs refer to one animation cell, so the face follows the weight transfer.
export function portraitLayer(body,i){
 const material=body.material,previous=material.onBeforeCompile
 const region=new T.Vector4(),face={value:material.map},mood={value:0}
 material.customProgramCacheKey=()=>i===3?'portrait-seat':'portrait'
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer)
  Object.assign(shader.uniforms,{faceTex:face,faceBox:{value:region},happy:mood})
  shader.vertexShader='varying vec2 localUV;\n'+shader.vertexShader.replace('#include <uv_vertex>',
   '#include <uv_vertex>\nlocalUV=vec2(uv.x,1.-uv.y);')
  shader.fragmentShader='varying vec2 localUV; uniform sampler2D faceTex; uniform vec4 faceBox; uniform float happy;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   if(faceBox.z>0.){
    vec2 q=(localUV-faceBox.xy)/faceBox.zw;
    if(q.y<1.){
     float mask=1.-smoothstep(.83,1.,q.y);
     vec4 paint=vec4(0.);
     if(q.x>0. && q.x<1. && q.y>0.)
      paint=texture2D(faceTex,vec2((happy+q.x)*.5,1.-q.y));
     vec4 base=diffuseColor;
     vec4 ink=vec4(paint.rgb*diffuse,paint.a);
     float alpha=mix(base.a,ink.a,mask);
     diffuseColor=vec4(mix(base.rgb*base.a,ink.rgb*ink.a,mask)/max(alpha,.0001),alpha);
    }
   }`)
 }
 return (texture,config,frame,span,greet)=>{
  face.value=texture||material.map
  if(!texture){region.z=0;return}
  const {centres,tops,width,height}=config
  const w=i?224:450,h=i?384:800
  region.set((centres[frame]-width/2)/w,tops?tops[frame]/h:381/384-span,width/w,height/h)
  mood.value=greet?1:0
 }
}
