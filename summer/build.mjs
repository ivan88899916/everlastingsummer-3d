import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {withCast} from './atelier/pack.mjs'
import {withPlaza} from './characters/plaza-pack.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
import {sceneSource} from './src/modules.mjs'
const legacy=process.argv.includes('--legacy')
if(process.env.TRIAL)throw Error('Unset TRIAL before building the full game')
if(process.argv.some(arg=>['--alisa','--crew'].includes(arg)))throw Error('Archived character demos are not part of this project')
const standalone=!legacy&&!process.argv.includes('--pages')&&!process.argv.includes('--portable')
const sceneCode=legacy?sceneSource():(await import('./locations/scene.mjs')).scene()
const source=legacy?sceneSource():standalone?await withPlaza(sceneCode.replace('go(start.has("view")&&places[view]?view:0)','go(start.has("view")&&places[view]?view:2)'),false,await withCast('')):await withCast(sceneCode,process.argv.includes('--pages')?'pages':false)
const additions=legacy?{}:{
 sprig:'data:image/webp;base64,'+fs.readFileSync('assets/textures/sprig.webp').toString('base64'),
 baked:'data:image/png;base64,'+fs.readFileSync('assets/textures/light.png').toString('base64')
}
if(process.argv.includes('--pages')||process.argv.includes('--portable')){
 const {buildPages}=await import('./web/build.mjs')
 if(!legacy&&process.argv.includes('--pages')){
  // The three light-map channels are independent. Preserve chroma resolution.
  const {default:sharp}=await import('sharp')
  const light=await sharp('assets/textures/light.png').avif({quality:42,effort:5,chromaSubsampling:'4:4:4'}).toBuffer()
  const needles=await sharp('assets/textures/sprig.webp').webp({quality:84,alphaQuality:100,effort:6}).toBuffer()
  additions.baked='data:image/avif;base64,'+light.toString('base64')
  additions.sprig='data:image/webp;base64,'+needles.toString('base64')
 }
 // Keep web and portable builds on the same scene, without adding any
 // external requests or changing the web publisher's file list.
 await buildPages('Object.assign(ART,'+JSON.stringify(additions)+');\n'+source,{portable:process.argv.includes('--portable')})
}else{
const ART={...additions}
for(let f of ['atlas.webp','map.jpg','clouds.jpg','sunset.jpg','night.jpg','road.jpg'])ART[f.split('.')[0]]='data:image/'+(f.includes('webp')?'webp':'jpeg')+';base64,'+fs.readFileSync('assets/textures/'+f).toString('base64')
ART.lakeSky='data:image/jpeg;base64,'+fs.readFileSync('assets/textures/lake-sky.jpg').toString('base64')
const audio={}
for(const f of fs.readdirSync('assets/sound').filter(n=>n.endsWith('.ogg')))audio[f.slice(0,-4)]=!process.argv.includes('--dev')?'data:audio/ogg;base64,'+fs.readFileSync('assets/sound/'+f).toString('base64'):'assets/sound/'+f
const r=await build({stdin:{contents:'import * as T from "three";const SOUNDS='+JSON.stringify(audio)+';const ART='+JSON.stringify(ART)+';\n'+source,resolveDir:process.cwd()},bundle:true,format:'iife',minify:true,write:false,target:'es2021'})
fs.writeFileSync('Sovyonok.html',fs.readFileSync('index.html','utf8').replace('/*bundle*/',()=>r.outputFiles[0].text.replaceAll('</script','<\\/script')))
}
