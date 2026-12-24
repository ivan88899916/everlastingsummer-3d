import fs from 'node:fs'
import {castSheets} from './pack.mjs'
import {build} from 'esbuild'
import {scene} from '../locations/scene.mjs'

// The scene loader changes the working directory to summer.
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n')
const data=(buf,type)=>'data:'+type+';base64,'+buf.toString('base64')
const media=(path,type='image/webp')=>data(fs.readFileSync(path),type)
const ART={sprig:media('assets/textures/sprig.webp'),baked:media('assets/textures/light.png','image/png')}
for(const f of ['atlas.webp','clouds.jpg','sunset.jpg','night.jpg','road.jpg','lake-sky.jpg']){
 ART[f.startsWith('lake')?'lakeSky':f.split('.')[0]]=media('assets/textures/'+f,f.endsWith('jpg')?'image/jpeg':'image/webp')
}
const sheets=await castSheets()
const font=f=>media('assets/fonts/'+f+'.woff2','font/woff2')
const licenses=['Marck','Onest'].map(name=>read('assets/fonts/'+name+'-LICENSE.txt')).join('\n')
const html=read('atelier/index.html').replace('ONESTCYR',font('onest-cyrillic')).replace('ONESTLAT',font('onest-latin')).replace('MARCK',font('marck'))
const source=scene()
const main=source.indexOf('async function main(){')
if(main<0||!source.includes('function residentBatches(group)'))throw Error('Check camp API')
const contents=`
import * as T from 'three'
import {studio} from './atelier/studio.js'
const ART=${JSON.stringify(ART)}
const portraits=${JSON.stringify(sheets)}
${source.slice(0,main)}
async function openStudio(){
 build()
 quality=touchScreen?1:2
 const models=Object.fromEntries(await Promise.all(Object.entries(portraits).map(async ([k,url])=>[k,await loader.loadAsync(url)])))
 await initRender()
 if(!touchScreen)target.samples=4
 go(2)
 camera.layers.enable(1)
 const env={uni,world,camera,models,renderer,plaza,plazaFrame,S,campBenches,blocked,height,fit,
  plazaProgramme,residentBatches,residentModel,poseResident,draw,get stats(){return stats},
  setLight(mode){period=mode;party=false}}
 studio(env)
}
openStudio().catch(e=>{console.error(e);document.querySelector('main').textContent='Не удалось запустить примерку. '+e.message})
`
// The studio supplies its own residents on layer 1, outside the static sun pass.
const hook="if(typeof showAlisa==='undefined')drawResidents(time)"
if(contents.split(hook).length!==2)throw Error('Check render hook')
const r=await build({stdin:{contents:contents.replace(hook,''),resolveDir:process.cwd()},bundle:true,format:'iife',minify:true,charset:'utf8',write:false,target:'es2021'})
const output=html.replace('/*bundle*/',()=>r.outputFiles[0].text.replaceAll('</script','<\\/script'))+'\n<!--'+licenses+'-->'
fs.writeFileSync('Atelier.html',output)
console.log('Atelier.html', (Buffer.byteLength(output)/1048576).toFixed(2),'MiB')
