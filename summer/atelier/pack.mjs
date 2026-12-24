import {fileURLToPath} from 'node:url'
import sharp from 'sharp'

export async function castSheets(compact=false){
 const files=['boys','girls','shirt','friends','club','camp','guys']
 return Object.fromEntries(await Promise.all(files.map(async id=>{
  const image=sharp(fileURLToPath(new URL('../assets/characters/gallery/'+id+'.png',import.meta.url)))
  if(compact==='pages'){
   // Match the hard alpha cutoff used for the depth-writing cels. A binary
   // mask preserves transparent silhouettes at a fraction of the web size.
   const {data,info}=await image.resize(id==='shirt'?752:466).ensureAlpha().raw().toBuffer({resolveWithObject:true})
   for(let i=3;i<data.length;i+=4)data[i]=data[i]>=122?255:0
   const bytes=await sharp(data,{raw:info}).avif({quality:41,effort:6}).toBuffer()
   return [id,'data:image/avif;base64,'+bytes.toString('base64')]
  }
  if(compact)image.resize(id==='shirt'?870:670)
  const bytes=await image.webp({quality:compact?82:93,alphaQuality:compact?75:100,effort:5}).toBuffer()
  return [id,'data:image/webp;base64,'+bytes.toString('base64')]
 })))
}

export async function withCast(source,compact=false){
 return "import {makeCast} from './atelier/game.js';\nconst campCast=makeCast("+JSON.stringify(await castSheets(compact))+");\n"+source
}
