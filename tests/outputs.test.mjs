import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {check} from '../summer/web/check.mjs'

const root = new URL('../summer/', import.meta.url)
test('the game uses the plaza sprites without a character picker', () => {
  const html = readFileSync(new URL('Sovyonok.html', root), 'utf8')
  assert.ok(html.includes('data:image/') && !html.includes('/*bundle*/'))
  assert.doesNotMatch(html, /actor-skip|plaza-names|data-actor/)
  const index = readFileSync(new URL('../dist/pages/index.html', root), 'utf8')
  assert.doesNotMatch(index, /Characters\.html|Atelier\.html/)
  assert.match(index, /CONTRIBUTING\.md/)
  assert.match(readFileSync(new URL('../dist/pages/credits.txt',root),'utf8'), /MIT License/)
  for (const file of ['../dist/pages/game.js','release/walk.js','cloud/duo-dist/walk.js','cloud/online-dist/walk.js']) {
    const bundle = readFileSync(new URL(file,root),'utf8')
    assert.ok(bundle.includes('MIT License') && bundle.includes('lookId') && bundle.includes('bool summerCanopy='),file)
  }
})
test('Pages has a valid manifest', () => { check() })
for (const folder of ['../dist/pages','cloud/online-dist']) {
  test(folder+' includes the Russian story with its own ending', () => {
    const read = path => readFileSync(new URL(folder+'/'+path,root),'utf8')
    assert.match(read('index.html'), /href="\.\/tale\/"/)
    const page = read('tale/index.html')
    assert.match(page, /<small>Winter Tale<\/small>/)
    assert.doesNotMatch(page, /Soviet Games|voices\/|private-archive|wintertale_en/)
    const data = JSON.parse(page.match(/id="story">([^<]+)<\/script>/)[1])
    const lines = data.frames.filter(f=>f.text)
    assert.equal(lines.length,417)
    assert.equal(lines.at(-1).text,'Команда в лице одного меня желает тебе обрести гармонию и найти свой совёнок ирл')
    for (const url of [...Object.values(data.media),...Object.values(data.turns).map(t=>t.url)]) {
      assert.ok(readFileSync(new URL(folder+'/tale/'+url,root)).length>0)
    }
  })
}
for (const mode of ['duo', 'online']) {
  test(mode+' assets match the generated manifest', () => {
    const files = JSON.parse(readFileSync(new URL('cloud/'+mode+'-files.json', root), 'utf8'))
    for (const key of ['index.html','walk.js','sound/step_path.ogg','art/sprays.webp','art/understory.webp']) assert.ok(files[key], key)
    for (const [key,entry] of Object.entries(files)) {
      const bytes = readFileSync(new URL('cloud/'+mode+'-dist/'+key, root))
      assert.equal(bytes.length, entry.bytes, key)
      assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, key)
    }
  })
}
