import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {check} from '../summer/web/check.mjs'

const root = new URL('../summer/', import.meta.url)
for (const name of ['Sovyonok', 'Atelier']) {
  test(name+' has an embedded bundle', () => {
    const html = readFileSync(new URL(name+'.html', root), 'utf8')
    assert.ok(html.includes('data:image/') && !html.includes('/*bundle*/'))
  })
}
test('Pages has a valid manifest', () => { check() })
for (const mode of ['duo', 'online']) {
  test(mode+' assets match the generated manifest', () => {
    const files = JSON.parse(readFileSync(new URL('cloud/'+mode+'-files.json', root), 'utf8'))
    for (const key of ['index.html','walk.js','sound/step_path.ogg']) assert.ok(files[key], key)
    for (const [key,entry] of Object.entries(files)) {
      const bytes = readFileSync(new URL('cloud/'+mode+'-dist/'+key, root))
      assert.equal(bytes.length, entry.bytes, key)
      assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, key)
    }
  })
}
