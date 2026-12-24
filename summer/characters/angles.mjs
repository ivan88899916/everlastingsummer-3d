import sharp from 'sharp'
import {isolate} from './atlas.mjs'
import {original} from './source-layers.mjs'
import {names} from './poses.js'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

// Keep the original antialiased contour. Place the pivot between the ankles,
// independently of long hair, a waving hand or a tail.
async function slices(path,count){
 const {data,w,h,rows}=await isolate(path)
 const boxes=rows.flat().filter(p=>p.b-p.t>h*.56).sort((a,b)=>a.l-b.l)
 if(boxes.length!==count)throw Error(path+' expected '+count+' figures, found '+boxes.length)
 return Promise.all(boxes.map(async({l,r,t,b},i)=>{
  const left=Math.max(0,l-3),right=Math.min(w,r+4),top=Math.max(0,t-3)
  if(i&&l<boxes[i-1].r)throw Error(path+' overlapping bounds '+i)
  const ankles=[]
  for(let y=b-Math.floor((b-t)*.12);y<b-(b-t)*.055;y++){
   let lo=w,hi=-1
   for(let x=l;x<=r;x++)if(data[(y*w+x)*4+3]>140){lo=Math.min(x,lo);hi=x}
   if(hi>=lo)ankles.push((lo+hi)/2)
  }
  const pivot=ankles.sort((a,b)=>a-b)[ankles.length>>1]??(l+r)/2
  const width=right-left,height=Math.min(h,b+4)-top
  const input=await sharp(path).extract({left,top,width,height}).png().toBuffer()
  return {input,width,height,pivot:pivot-left,span:b-t+1,bottom:b-top+1}
 }))
}
async function angles(i){
 const turns=await slices('assets/characters/turns/'+i+'.png',4)
 let front
 if(i>=5&&i<=9){
  const f=await original(i,(_,bytes)=>bytes,()=>null)
  front=await sharp(f.hd).extract({left:0,top:0,width:520,height:1060}).png().toBuffer()
 }else if(i>=11)front=(await slices('assets/characters/turns/staff.png',2))[i-11].input
 else front=i?'assets/characters/refs/'+i+'.png':'assets/characters/front.png'
 return [(await slices(front,1))[0],...turns]
}

export async function turnSheet(i,emit){
 const figures=await angles(i)
 const width=512,height=896
 const parts=[],cells=[]
 for(const [j,f] of figures.entries()){
  const scale=Math.min(1,(height-10)/f.height,(width-8)/f.width)
  const w=Math.round(scale*f.width),h=Math.round(scale*f.height)
  const left=Math.floor((width-w)/2),top=height-h-5
  const input=await sharp(f.input).resize(w,h,{fit:'fill'}).png().toBuffer()
  parts.push({input,left:left+j%3*width,top:top+Math.floor(j/3)*height})
  cells.push([(left+f.pivot*w/f.width)/width,f.span*h/f.height/height,(top+f.bottom*h/f.height)/height])
 }
 const png=await sharp({create:{width:width*3,height:height*2,channels:4,background:'#00000000'}}).composite(parts).png().toBuffer()
 const hi=await sharp(png).webp({quality:96,alphaQuality:100,smartSubsample:true}).toBuffer()
 const small=await sharp(png).resize(384,448).webp({quality:90}).toBuffer()
 return {cells,hd:emit('art/people/'+i+'-angles.webp',hi),src:'data:image/webp;base64,'+small.toString('base64')}
}

if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const list=[]
 for(const [i,name] of names.entries()){
  if(!fs.existsSync('assets/characters/turns/'+i+'.png'))continue
  try{
   const sheet=await turnSheet(i,(_,bytes)=>'data:image/webp;base64,'+bytes.toString('base64'))
   list.push({...sheet,name})
   console.log(i,name,sheet.cells.map(c=>Math.round(c[1]*896)))
  }catch(e){console.error(e.message);process.exitCode=1}
 }
 if(list.length===names.length)fs.writeFileSync('Angles.html',fs.readFileSync('characters/angles.html','utf8').replace('/*sheets*/',()=>JSON.stringify(list)))
}
