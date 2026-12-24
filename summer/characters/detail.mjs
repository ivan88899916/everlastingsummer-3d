import sharp from 'sharp'

// Animation cells are 224x384. Refine the ink at 2x during packing, without
// changing the frame boundaries, anchors, transparency or portrait UVs.
export async function detailSheet(input,width,height){
 const raw={width:width*2,height:height*2,channels:4}
 const src=await sharp(input).resize(raw.width,raw.height,{kernel:'lanczos3'}).raw().toBuffer()
 const soft=await sharp(src,{raw}).blur(2.4).raw().toBuffer()
 const result=Buffer.from(src)
 const light=new Float32Array(raw.width*raw.height)
 for(let k=0;k<light.length;k++){
  const p=k*4
  light[k]=.25*src[p]+.625*src[p+1]+.125*src[p+2]
 }
 const w=raw.width
 // Compress broad colour transitions along their normal. Sampling actual
 // colours on both sides limits bright fringes on skin, hair and cloth.
 for(let k=4*w;k<light.length-4*w;k++){
  const p=k*4
  if(src[p+3]<100 || soft[p+3]<175 || k%w<3 || k%w>=w-3)continue
  const y=light[k]
  const gx=light[k+1]-light[k-1],gy=light[k+w]-light[k-w]
  const g=Math.sqrt(gx*gx+gy*gy)
  const step=Math.round(3*gx/(g+.01))+w*Math.round(3*gy/(g+.01))
  const a=(k-step)*4,b=(k+step)*4
  let ink=0,pull=0
  if(g>4 && src[a+3]>220 && src[b+3]>220){
   const lo=light[k-step],hi=light[k+step]
   // Avoid pulling colour across narrow lines (fingers, hair, shirt seams).
   const strength=Math.min(1,(g-4)/16)*Math.max(0,Math.min(1,(hi-lo)/g-1))
   const edge=(2*y-lo-hi)/Math.max(20,hi-lo)
   pull=strength*Math.min(.81,Math.abs(edge)*1.55)*Math.sign(edge)
   ink=strength*Math.max(0,1-Math.abs(edge)*2.5)*Math.max(0,Math.min(33,(hi-lo)*.42))
  }
  for(let c=0;c<3;c++){
   const value=src[p+c],delta=value-soft[p+c]
   const contrast=Math.max(-31,Math.min(6,delta*1.12))
   const target=src[(pull<0?a:b)+c]
   const adjusted=value+Math.abs(pull)*(target-value)+contrast*(1-Math.abs(pull))-ink
   result[p+c]=Math.round(Math.max(0,Math.min(255,adjusted)))
  }
 }
 return sharp(result,{raw})
}
