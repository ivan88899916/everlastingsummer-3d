import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {output,site} from './config.mjs'

export function check(){
 const folder=fileURLToPath(new URL('../'+output+'/',import.meta.url))
 const manifest=JSON.parse(fs.readFileSync(new URL('../check/release-files.json',import.meta.url),'utf8'))
 const files=['README.md','THREE-LICENSE.txt','index.html','cover.jpg','walk.js',
  'atlas.webp','clouds.jpg','map.jpg','lake-sky.jpg','road.jpg','sunset.jpg','night.jpg'].sort()
 assert(fs.lstatSync(folder).isDirectory())
 assert.deepEqual(fs.readdirSync(folder).sort(),files)
 assert.deepEqual(Object.keys(manifest).sort(),files)
 for(const file of files){
  const filename=path.join(folder,file)
  const stat=fs.lstatSync(filename)
  assert(stat.isFile()&&stat.nlink===1)
  const contents=fs.readFileSync(filename)
  assert.equal(createHash('sha256').update(contents).digest('hex'),manifest[file].sha256,file+' changed since build')
  const source=contents.toString()
  assert(!/Ivant|39460276|es-mod-dev|[a-z]:[\\/]+(?:Users|Проекты)|-----BEGIN .*PRIVATE KEY-----|gh[pousr]_\w{24}|github_pat_\w{20}/i.test(source),file+' contains private material')
  if(/\.(jpg|webp)$/.test(file)){
   assert(!/Exif\0\0|http:\/\/ns\.adobe\.com\/xap\/|Photoshop 3\.0|EXIF|XMP /.test(source),file+' has unexpected metadata')
   continue
  }
  assert(!/data:audio|\.ogg\b|\.wav\b|\.mp3\b|\.m4a\b|sourceMappingURL|btn-review|review-text|post-review|\/issues|отзыв|@[\w-]+\.\w+/i.test(source),file+' contains unwanted material')
  for(const [,host] of source.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)){
   assert(host==='www.w3.org'||(site&&host===new URL(site).hostname),file+' unexpected domain '+host)
  }
 }
 const html=fs.readFileSync(path.join(folder,'index.html'),'utf8')
 assert(!/id="btn-sound"|>Звук<|<dialog|<form|<textarea|<audio|<video/i.test(html))
 assert(html.includes('id="btn-quality"')&&html.includes('id="btn-map"'))
 for(const file of files.filter(f=>/\.(jpg|webp|js)$/.test(f)&&f!=='cover.jpg')){
  assert(html.includes('./'+file+'?v='+manifest[file].sha256.slice(0,12)),'Missing or stale link to '+file)
 }
 return {files,manifest,folder}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {files,manifest}=check()
 console.log(files.length+' approved files, '+Object.values(manifest).reduce((n,b)=>n+b.bytes,0)+' bytes')
}
