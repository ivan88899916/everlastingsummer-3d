import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import path from 'node:path'
import {build} from 'esbuild'
import sharp from 'sharp'
import {fileURLToPath} from 'node:url'
import {scene as campScene,trial} from '../locations/scene.mjs'
import {withCast} from '../atelier/pack.mjs'
import {withPlaza} from '../characters/plaza-pack.mjs'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const duo=process.argv[2]==='--duo'
const online=process.argv[2]==='--online'
const mode=online?'online':duo?'duo':''
const output=mode?'cloud/'+mode+'-dist':'cloud/dist'
const site=mode?'/':process.argv[2]||'/'
if(site!=='/'&&!/^https:\/\/[a-z0-9-]+\.pages\.dev\/$/.test(site))throw Error('Unexpected origin')

const read=name=>fs.readFileSync(name,'utf8')
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const assets=['atlas.webp','clouds.jpg','sunset.jpg','night.jpg','road.jpg','lake-sky.jpg','map.jpg']
const closeups=new Map()
function sprite(name,bytes){
 closeups.set(name,bytes)
 return './'+name+'?v='+digest(bytes).slice(0,12)
}

// Only the game bundle and the resources it needs belong in this upload.
export async function buildPages(js){
 const files=new Map(closeups)
 const put=(name,bytes)=>{
  files.set(name,Buffer.from(bytes))
  return './'+name+'?v='+digest(bytes).slice(0,12)
 }
 const art={},transfers=[],sounds={}
 for(const name of assets){
  const key=name==='lake-sky.jpg'?'lakeSky':name.split('.')[0]
  const bytes=fs.readFileSync('assets/textures/'+name)
  art[key]=put('art/'+name,bytes)
  if(key!=='map')transfers.push([key,art[key],bytes.length])
 }
 for(const [key,file] of [['baked','assets/textures/light.png'],['sprig','assets/textures/sprig.webp']]){
  const bytes=fs.readFileSync(file)
  art[key]=put('art/'+path.basename(file),bytes)
  transfers.push([key,art[key],bytes.length])
 }
 for(const name of fs.readdirSync('assets/sound').filter(n=>/^[a-z0-9_]+\.ogg$/.test(n))){
  const bytes=fs.readFileSync('assets/sound/'+name)
  if(bytes.toString('ascii',0,4)!=='OggS')throw Error('Invalid sound '+name)
  sounds[name.slice(0,-4)]=put('sound/'+name,bytes)
 }
 if(Object.keys(sounds).length!==41)throw Error('Unexpected sound inventory')
 const scene=await build({stdin:{contents:[
  'import * as T from "three";',
  'const ART='+JSON.stringify(art)+',SOUNDS='+JSON.stringify(sounds)+';',
  read('web/client.js').split('function walkLink(')[0],
  ...(mode?[read('cloud/duo/avatar.js'),...(online?[read('cloud/online/crowd.js'),read('cloud/online/chat.js')]:[]),read('cloud/'+mode+'/client.js')]:[]),js
 ].join('\n'),resolveDir:process.cwd()},bundle:true,format:'iife',minify:true,write:false,target:'es2021'})
 const script=put('walk.js',scene.outputFiles[0].contents)
 const cover=await sharp('assets/covers/cloud.jpg').resize(1200,675).jpeg({quality:80,mozjpeg:true}).toBuffer()
 put('cover.jpg',cover)
 const three=createRequire(import.meta.url).resolve('three')
 put('THREE-LICENSE.txt',fs.readFileSync(path.resolve(path.dirname(three),'../LICENSE')))
 const meta=[
  '<meta name="description" content="Фанатская 3D-прогулка по лагерю из «Бесконечного лета». Откройте карту, найдите домик вожатой и спуститесь к воде.">',
  '<meta name="theme-color" content="#193d4d">',
  '<meta name="robots" content="noindex">',
  '<meta name="referrer" content="no-referrer">',
  '<meta property="og:type" content="website">',
  '<meta property="og:locale" content="ru_RU">',
  '<meta property="og:title" content="Совёнок · Прогулка по лагерю">',
  '<meta property="og:description" content="Зайти в лагерь из «Бесконечного лета» можно прямо в браузере. Карта — M, управление — K.">',
  '<meta property="og:image" content="'+site+'cover.jpg">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="675">',
  '<meta property="og:image:alt" content="Ворота лагеря «Совёнок» в летний день">',
  '<meta name="twitter:card" content="summary_large_image">',
  '<link rel="icon" href="data:,">',
  '<link rel="preload" as="script" href="'+script+'">',
  '<link rel="prefetch" as="image" href="'+art.map+'">'
 ].join('\n')
 let html=read('index.html')
  .replace('<style>',()=>meta+'\n<style>')
  .replace('</style>',()=>read('web/style.css').split('#btn-review')[0]+'</style>')
  .replace('<body>',()=>'<body>\n'+read('web/boot.html'))
  .replace(/<script>[^]*?\/\*bundle\*\/<\/script>/,()=>'<script>'+read('web/boot.js').replace('/*textures*/[]',()=>JSON.stringify(transfers))+'</script>\n<script defer src="'+script+'" onerror="showWalkError()"></script>')
  .replace(/<!--[^]*?-->/g,'')
 if(html.includes('id="btn-review"')||!html.includes('src="'+script+'"')||!html.includes('id="btn-sound"')||html.includes('/*bundle*/'))throw Error('Unexpected page markup')
 if(mode)html=html.replace('</style>',()=>read('cloud/'+mode+'/style.css')+'</style>')
   .replace('<div class="hud">',()=>'<div class="hud">'+read('cloud/'+mode+'/panel.html'))
 put('index.html',html)
 const manifest={}
 for(const [name,buf] of files){
  if(buf.length>25*1024*1024)throw Error('Pages asset too large: '+name)
  if(/ivantyaj|github\.io|github\.com\/ivant|btn-review|post-review|отзыв|data:audio|C:\\Users/i.test(buf.toString()))throw Error('Unexpected data in '+name)
  const file=path.join(output,name)
  fs.mkdirSync(path.dirname(file),{recursive:true})
  if(!fs.existsSync(file)||digest(fs.readFileSync(file))!==digest(buf))fs.writeFileSync(file,buf)
  manifest[name]={bytes:buf.length,sha256:digest(buf)}
 }
 if(fs.readdirSync(output,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).length!==files.size)throw Error('Unexpected file in dist')
 fs.writeFileSync(mode?'cloud/'+mode+'-files.json':'cloud/files.json',JSON.stringify(manifest,null,2)+'\n')
 console.log(files.size,'files,',Array.from(files.values()).reduce((n,b)=>n+b.length,0),'bytes in total,',script)
}

if(trial)throw Error('Cannot publish a partial scene')
// Ambient loops and cues use regular Audio URLs. Fetch the four short Web
// Audio samples on first interaction instead of decoding the offline data URLs.
const js=(await (online?withPlaza(campScene(),true,'',sprite):withCast(campScene(),true)))
 .replace("!SOUNDS.step_path?.startsWith('data:')","!SOUNDS.step_path")
 .replace(/ const bytes=atob\(SOUNDS\['step_'\+surface\][^]*?stepAudio\.decodeAudioData\(buf\.buffer\)/,
 ` fetch(SOUNDS['step_'+surface]).then(res=>{
 if(!res.ok)throw Error('Step sound '+res.status)
 return res.arrayBuffer()
 }).then(bytes=>stepAudio.decodeAudioData(bytes))`)
if(!js.includes("fetch(SOUNDS['step_'+surface])")||js.includes("SOUNDS.step_path?.startsWith"))throw Error('Check web footsteps')
await buildPages(js.replace(/ const review=typeof mountReview[^]*?\}\):null/,'').replaceAll('review?.open||','').replaceAll('||review?.open','').replace(/ if\(review&&e.code===.KeyO.\).*\n/,''))
