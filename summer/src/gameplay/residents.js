function plazaSpeech(group){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=108
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
 const sign=new T.Sprite(new T.SpriteMaterial({map:texture,depthWrite:false}))
 sign.layers.set(1);group.add(sign)
 const hud=document.querySelector('.hud')
 let last=''
 return p=>{
  sign.visible=!!p&&!hud.classList.contains('hidden')
  if(!sign.visible)return
  const text=p.greeting||p.speech
  if(text!==last){
   last=text
   ctx.clearRect(0,0,768,108)
   ctx.font='600 34px "Segoe UI", sans-serif'
   const x=384,w=min(752,ctx.measureText(text).width+68)
   ctx.fillStyle='#fff8e8'
   ctx.beginPath();ctx.roundRect(x-w/2,4,w,78,36);ctx.fill()
   ctx.beginPath();ctx.moveTo(x-16,79);ctx.lineTo(x,102);ctx.lineTo(x+16,79);ctx.fill()
   ctx.fillStyle='#322736';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.fillText(text,x,42,w-42)
   texture.needsUpdate=true
  }
  const h=p.d*min(innerWidth/8.4,clamp(innerHeight*.065,42,58))/innerHeight*2*Math.tan(camera.fov*PI/360)
  sign.scale.set(h*768/108,h,1)
  sign.position.set(p.x,p.y+(p.seated?1.46:1.82)*p.scale+h*.55,p.z)
 }
}

let plazaLife
function drawResidents(time){
 const cam=camera.position
 if(snowSeason||layer!==0||abs(cam.x-plaza.m*S)>52||abs(cam.z-plaza.n*S-8)>48){
  if(plazaLife)plazaLife.hide()
  return
 }
 plazaLife??=createPlazaLife()
 plazaLife.draw(time)
}

function createPlazaLife(){
 const group=new T.Group(),speak=plazaSpeech(group)
 world.add(group)
 camera.layers.enable(1)
 return campCast.plaza({group,speak,benches:campBenches,origin:plaza,S,isNight:()=>period===2})
}
