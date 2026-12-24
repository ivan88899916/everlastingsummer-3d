import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync, readFileSync} from 'node:fs'
import {modules} from '../summer/src/modules.mjs'
import {scene} from '../summer/locations/scene.mjs'

const root = new URL('../summer/', import.meta.url)
test('every scene script is listed once', () => {
  const scripts = readdirSync(new URL('src/', root), {recursive:true})
    .filter(file => file.endsWith('.js')).map(file => file.replaceAll('\\', '/'))
  assert.deepEqual([...modules].sort(), scripts.sort())
})

test('the location and environment edits produce a valid scene', () => {
  const source = scene()
  assert.ok(source.includes('async function main()'))
  new Function(source)
})

test('sound files can be included in both local and online builds', () => {
  const dir = new URL('assets/sound/', root)
  const files = readdirSync(dir).filter(file => file.endsWith('.ogg'))
  for (const file of files) {
    assert.match(file, /^[a-z0-9_]+\.ogg$/)
    assert.equal(readFileSync(new URL(file, dir)).toString('ascii',0,4), 'OggS', file)
  }
  for (const surface of ['grass','path','wood','snow']) assert.ok(files.includes('step_'+surface+'.ogg'))
})
