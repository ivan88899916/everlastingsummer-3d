import {detailSheet} from './detail.mjs'
import {turnSheet} from './angles.mjs'
import {pack} from './atlas.mjs'
import {roles} from './plaza.js'
import {original,portrait} from './source-layers.mjs'
import sharp from 'sharp'

const inline=(_,bytes)=>'data:image/webp;base64,'+bytes.toString('base64')

// A single direction per file. Fold six frames onto two rows to stay below
// 2048 pixels on both axes, even for the 800px native artwork.
async function direction(image,i,d,idle){
 const w=i?224:450,h=i?384:800
 const cols=idle?1:3,rows=idle?1:2
 const parts=[]
 for(let row=0;row<rows;row++){
  const strip=image.clone().extract({left:row*cols*w,top:d*h,width:w*cols,height:h})
  parts.push({input:await strip.png().toBuffer(),left:0,top:row*h})
 }
 const sheet=sharp({create:{width:w*cols,height:h*rows,channels:4,background:'#00000000'}})
  .composite(parts)
 const detailed=i&&!idle?await detailSheet(await sheet.png().toBuffer(),w*cols,h*rows):sheet
 return detailed.webp({quality:95,alphaQuality:100,smartSubsample:true}).toBuffer()
}

export async function withPlaza(source,compact=false,emit=inline){
 const previewOnly=compact&&emit===inline
 const sheets=[]
 for(const [i,role] of roles.entries()){
  const walk=role==='walk',idle=role==='talk'
  const item=i?await pack(i+'-'+(walk?'walk':'sit'),true):null
  const image=item?item.image:sharp('assets/characters/walk.png')
  const cols=idle?1:6,width=compact?160:196
  const img=image.clone()
  if(idle)img.extract({left:0,top:0,width:224,height:1920})
  const bytes=await img.resize(width*cols,Math.round(width*12/7)*5,{fit:'fill'}).webp({quality:compact?85:92,alphaQuality:90}).toBuffer()
  const cells=item?item.frames.map(([x,h])=>[x/224,h/384]):Array(30).fill([.5,747/800])
  const front=idle?await original(i,emit,inline):null
  const hd=[]
  for(let d=0;d<5&&!previewOnly;d++){
   hd.push(idle&&d===0?null:emit('art/people/'+i+'-'+d+'.webp',await direction(image,i,d,idle)))
  }
  sheets.push({src:inline('',bytes),cols,cells,front,hd,turn:await turnSheet(i,previewOnly?()=>null:emit),portrait:previewOnly?null:await portrait(i,emit)})
 }
 return "import {plazaCast} from './characters/plaza.js';const campCast=plazaCast("+JSON.stringify(sheets)+");\n"+source
}
