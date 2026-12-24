import fs from 'node:fs'
import assert from 'node:assert/strict'

// Keep the offline edition independent of the publisher and network.
export function pack(html,files,script,meta){
 const name='Sovyonok-HD.html'
 const code=files.get('walk.js').toString().replaceAll('</script','<\\/script')
 const cover='data:image/jpeg;base64,'+files.get('cover.jpg').toString('base64')
 const copyright=files.get('THREE-LICENSE.txt').toString()
 const fallback=fs.readFileSync('web/boot.js','utf8').split('// Start the largest')[0]
 html=html
 .replace(meta,'<meta name="referrer" content="no-referrer"><link rel="icon" href="data:,">')
 .replace('./cover.jpg',()=>cover)
 .replace(/<progress id="opening-bar"[^]*?<\/progress>/,'')
 .replace('Загружаем «Совёнок»…','Собираем лагерь…')
 .replace(/<script>[^]*?<\/body>/,()=>'<script>'+fallback+'</script><script>'+code+'</script>\n<!--\n'+copyright+'\n--></body>')
 assert(!html.includes(script)&&!/github\.io|btn-review|review-text|отзыв/i.test(html))
 assert(!/data:audio|\.ogg\b|\.mp3\b|\.wav\b|id="btn-sound"|id="post-review"|[a-z]:[\\\/]Users[\\\/]/i.test(html))
 fs.writeFileSync(name,html)
 console.log(name,Buffer.byteLength(html),'bytes, no external requests required')
}
