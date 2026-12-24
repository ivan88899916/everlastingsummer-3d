import sharp from 'sharp'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const dir=fileURLToPath(new URL('../assets/characters/',import.meta.url))
const W=224,H=384
// The generated sheets use uneven gutters. Locate connected figures first,
// then pack each full drawing with a margin to avoid texture bleeding.
export async function isolate(file){
 const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const ids=new Int32Array(w*h),queue=new Int32Array(ids.length),parts=[]
 let id=0
 for(let i=0;i<ids.length;i++){
  if(ids[i]||data[i*4+3]<110)continue
  id++;ids[i]=id;queue[0]=i
  let l=w,r=0,t=h,b=0,n=1
  for(let j=0;j<n;j++){
   const p=queue[j],x=p%w,y=Math.floor(p/w)
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
   for(const k of [p-1,p+1,p-w,p+w])if(!ids[k]&&data[k*4+3]>=110){ids[k]=id;queue[n++]=k}
  }
  if(n>1500)parts.push({l,r,t,b,id,n})
 }
 const rows=Array.from({length:5},()=>[])
 for(const p of parts)rows[Math.min(4,Math.floor((p.t+p.b)*2.5/h))].push(p)
 for(const row of rows)row.sort((a,b)=>a.l+a.r-b.l-b.r)
 return {data,w,h,ids,rows}
}
export async function pack(key,raw=false){
 const path=dir+'sheets/'+key+'.png'
 const {data,w,h,ids,rows}=await isolate(path)
 if(rows.some(row=>row.length!==6))throw Error(key+' '+JSON.stringify(rows.map(row=>row.map(o=>[o.l,o.r,o.t,o.b]))))
 const target=Buffer.alloc(W*H*30*4),frames=[]
 const walk=key.endsWith('walk')
 for(const [d,row] of rows.entries()){
  for(const [j,p] of row.entries()){
   const {l,r,b,t,id}=p
   if(r-l>=W-4||b-t>=H-4)throw Error('too large '+key+' '+d+' '+j)
   const left=Math.floor((W-r+l)/2),base=H-4
   const anchors=[]
   for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
    const q=y*w+x
    if(ids[q]!==id)continue
    if(walk?(y-t>.13*(b-t)&&y-t<.21*(b-t)):(b-y>.065*(b-t)&&b-y<.11*(b-t)))anchors.push(x-l+left)
    const a=((d*H+base+y-b)*6*W+j*W+left+x-l)*4
    target.writeUInt32LE(data.readUInt32LE(q*4),a)
   }
   anchors.sort((a,b)=>a-b)
   frames.push([anchors[anchors.length>>1]??W/2,b-t+1])
  }
 }
 const image=sharp(target,{raw:{width:W*6,height:H*5,channels:4}})
 if(raw)return {image,frames}
 const bytes=await image.webp({quality:94,alphaQuality:100,effort:4}).toBuffer()
 return {src:'data:image/webp;base64,'+bytes.toString('base64'),frames}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 for(const file of fs.readdirSync(dir+'sheets').filter(f=>f.endsWith('.png'))){
  const key=file.slice(0,-4)
  try{const result=await pack(key);console.log(key,result.frames.length)}
  catch(e){console.log(e.message)}
 }
}
