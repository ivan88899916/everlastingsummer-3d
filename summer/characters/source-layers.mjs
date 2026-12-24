import sharp from 'sharp'

// Layer order follows the sprite sets. Each expression must use the same pose.
const sets={
 0:['dv',4,'pioneer2','normal','smile'],
 1:['un',1,'pioneer','normal','smile'],
 2:['sl',1,'pioneer','normal','smile'],
 3:['mi',3,'pioneer','normal','normal'],
 4:['us',1,'pioneer','normal','grin'],
 5:['mz',1,'pioneer','normal','laugh','glasses'],
 6:['uv',3,'pioneer','grin','laugh'],
 7:['el',3,'pioneer','serious','laugh'],
 8:['sh',1,null,'smile','laugh'],
 9:['pi',1,null,'pioneer','pioneer_smile'],
 11:['mt',1,'pioneer','normal','smile','panama'],
 12:['cs',1,null,'normal','smile','stethoscope']
}
async function layers(i,size,greet){
 const [id,pose,clothes,neutral,happy,accessory]=sets[i]
 const file=k=>'assets/imported/sprites/'+size+'/'+id+'/'+id+'_'+pose+'_'+k+'.png'
 const face=greet?happy:neutral
 const parts=id==='pi'?[face]:['body',clothes,face,accessory].filter(Boolean)
 return sharp(file(parts.shift())).composite(parts.map(k=>({input:file(k)}))).png().toBuffer()
}

// Match the far pose to the lower legs at the hem. The source ends at the knees.
// [left,top,width,height of placed source, seam, foot centre, floor, crown]
const fit={
 5:[49,55,423,679,690,260,1049,220],
 6:[44,45,430,690,690,264,1049,244],
 7:[31,58,461,700,683,250,1051,163],
 8:[26,44,466,716,680,257,1048,148],
 9:[13,60,478,720,684,264,1049,153]
}
export async function original(i,emit,inline){
 const [left,top,w,h,seam,anchor,base,crown]=fit[i]
 const width=520,height=1060
 const legs=await sharp('assets/characters/refs/'+i+'.png').extract({left:0,top:seam,width,height:height-seam}).png().toBuffer()
 const poses=[]
 for(const greet of [false,true]){
  const input=await sharp(await layers(i,'far',greet)).resize(w,h,{fit:'fill'}).png().toBuffer()
  const upper=await sharp(input).extract({left:0,top:0,width:w,height:seam-top}).png().toBuffer()
  const canvas=sharp({create:{width,height,channels:4,background:'#00000000'}})
  poses.push({input:await canvas.composite([{input:upper,left,top},{input:legs,left:0,top:seam}]).png().toBuffer(),left:greet?width:0,top:0})
 }
 const preview=await sharp(poses[0].input).resize(150).webp({quality:90}).toBuffer()
 const full=await sharp({create:{width:width*2,height,channels:4,background:'#00000000'}})
  .composite(poses).webp({lossless:true}).toBuffer()
 return {src:inline('',preview),hd:emit('art/people/'+i+'-front.webp',full),
  span:(base-crown+1)/height,foot:anchor/width,bottom:base/height,aspect:width/height}
}

// Crop in native normal coordinates (quarter-scale guide). Register each head
// at the neck of the corresponding forward-facing animation frame.
const heads={
 0:[53,36,98,82,188,144,[224,224,222,224,224,224],[29,22,26,29,22,25]],
 1:[54,25,106,96,80,73,[114,112,114,112,112,113]],
 2:[72,37,78,78,55,54,[114,112,110,110,111,108]],
 3:[50,50,112,84,86,68,[112,112,112,113,112,112]],
 4:[38,104,148,75,137,69,[112,112,112,112,112,112]],
 11:[65,7,90,88,83,76,[112,112,113,112,112,112]],
 12:[70,3,80,78,66,68,[112,113,112,112,112,112]]
}
export async function portrait(i,emit){
 if(!heads[i])return null
 const [x,y,w,h,width,height,centres,tops]=heads[i]
 const parts=[]
 for(const greet of [false,true]){
  const input=await sharp(await layers(i,'normal',greet)).extract({left:x*4,top:y*4,width:w*4,height:h*4}).png().toBuffer()
  parts.push({input,top:0,left:greet?w*4:0})
 }
 const bytes=await sharp({create:{width:w*8,height:h*4,channels:4,background:'#00000000'}})
  .composite(parts).webp({lossless:true}).toBuffer()
 return {src:emit('art/people/'+i+'-face.webp',bytes),width,height,centres,tops}
}
