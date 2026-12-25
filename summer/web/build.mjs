import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import path from 'node:path'
import {build} from 'esbuild'
import {banner} from '../pack.mjs'
import sharp from 'sharp'
import {site,output} from './config.mjs'

const read=name=>fs.readFileSync(name,'utf8')
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const assets=['atlas.webp','clouds.jpg','sunset.jpg','night.jpg','road.jpg','lake-sky.jpg','map.jpg']

// Only files in this flat allow-list may be uploaded from a browser.
// Never copy a previous checkout or place Git metadata here.
export async function buildPages(js,{portable=false}={}){
 const files=new Map()
 const put=(name,bytes)=>{
  files.set(name,Buffer.from(bytes))
  return './'+name+'?v='+digest(bytes).slice(0,12)
 }
 const art={},transfers=[]
 for(const name of assets){
  const key=name==='lake-sky.jpg'?'lakeSky':name.split('.')[0]
  // All dimensions and the entire alpha channel are preserved.
  const source=sharp('assets/textures/'+name)
  const bytes=await (key==='atlas'?source.webp({quality:portable?86:76,alphaQuality:100,effort:portable?5:6}):source.jpeg({quality:key==='map'?92:87,mozjpeg:true})).toBuffer()
  art[key]=portable?'data:image/'+(key==='atlas'?'webp':'jpeg')+';base64,'+bytes.toString('base64'):put(name,bytes)
  if(key!=='map')transfers.push([key,art[key],bytes.length])
 }
 const scene=await build({banner,stdin:{contents:[
  'import * as T from "three";',
  'const ART='+JSON.stringify(art)+',SOUNDS={};',
  read('web/client.js'),js
 ].join('\n'),resolveDir:process.cwd()},bundle:true,format:'iife',minify:true,write:false,target:'es2021'})
 const script=put('walk.js',scene.outputFiles[0].contents)
 const cover=await sharp('assets/covers/pages.jpg').resize(1200,675).jpeg({quality:portable?81:66,mozjpeg:true}).toBuffer()
 put('cover.jpg',cover)
 put('README.md',read('web/README.public.md').replaceAll('{{SITE}}',site||'./'))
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
  '<link rel="preload" as="script" href="'+script+'">'
 ].join('\n')
 let html=read('index.html')
  // Warm the map on intent, keeping the first transfer for the scene and actors.
  .replace('class="map-board-img"',()=>portable?'class="map-board-img"':'class="map-board-img" data-src="'+art.map+'"')
  .replace('<style>',()=>meta+'\n<style>')
  .replace('</style>',()=>read('web/style.css')+'</style>')
  .replace('<body>',()=>'<body>\n'+read('web/boot.html'))
  .replace(/<button id="btn-sound"[^]*?<\/button>/,'')
  .replace(/<li><span class="muted">Звук<\/span><span>V<\/span><\/li>/,'')
  .replace(/<script>[^]*?\/\*bundle\*\/<\/script>/,()=>'<script>'+read('web/boot.js').replace('/*textures*/[]',()=>JSON.stringify(transfers))+'</script>\n<script defer src="'+script+'" onerror="showWalkError()"></script>')
  .replace(/<!--[^]*?-->/g,'')
 if(!html.includes('id="btn-quality"')||html.includes('review')||!html.includes('src="'+script+'"')||html.includes('id="btn-sound"')||html.includes('/*bundle*/'))throw Error('Unexpected page markup')
 if(portable){
  const {pack}=await import('./portable.mjs')
  pack(html,files,script,meta)
  return
 }
 put('index.html',html)
 if(fs.existsSync(output)){
  if(!fs.lstatSync(output).isDirectory())throw Error('Release folder must be a directory')
  for(const name of fs.readdirSync(output)){
   const existing=fs.lstatSync(path.join(output,name))
   if(!files.has(name)||!existing.isFile()||existing.nlink!==1)throw Error('Unexpected file in release folder: '+name)
  }
 }
 const manifest={}
 for(const [name,buf] of files){
  const file=path.join(output,name)
  fs.mkdirSync(path.dirname(file),{recursive:true})
  if(!fs.existsSync(file)||digest(fs.readFileSync(file))!==digest(buf))fs.writeFileSync(file,buf)
  manifest[name]={bytes:buf.length,sha256:digest(buf)}
 }
 fs.mkdirSync('check',{recursive:true})
 fs.writeFileSync('check/release-files.json',JSON.stringify(manifest,null,2)+'\n')
 const {check}=await import('./check.mjs')
 check()
 console.log(files.size,'files,',Array.from(files.values()).reduce((n,b)=>n+b.length,0),'bytes in total,',script)
}
