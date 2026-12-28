import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync, readFileSync} from 'node:fs'
import {modules} from '../summer/src/modules.mjs'
import {scene} from '../summer/locations/scene.mjs'
import sharp from 'sharp'
import {detailSheet} from '../summer/characters/detail.mjs'

test('close-up frames sharpen a soft edge without changing the silhouette', async () => {
  const raw = {width:32, height:24, channels:4}
  const pixels = Buffer.alloc(raw.width*raw.height*4)
  for (let y=3; y<21; y++) for (let x=3; x<29; x++) {
    const grey = Math.max(45, Math.min(210, 128+(x-16)*32))
    pixels.set([grey,grey,grey,255], (y*raw.width+x)*4)
  }
  const input = await sharp(pixels,{raw}).png().toBuffer()
  const plain = await sharp(input).resize(64,48).raw().toBuffer()
  const sheet = await detailSheet(input,raw.width,raw.height)
  const {data,info} = await sheet.raw().toBuffer({resolveWithObject:true})
  assert.deepEqual([info.width,info.height,info.channels],[64,48,4])
  for (let p=3; p<data.length; p+=4) assert.equal(data[p],plain[p])
  const contrast = bytes => bytes[(24*64+35)*4]-bytes[(24*64+30)*4]
  assert.ok(contrast(data)>contrast(plain))
})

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

test('Winter Tale can place the dialogue camera across the dining table', () => {
  const lunch = readFileSync(new URL('tale/lunch.js',root),'utf8')
  const seat = Function('authoring', scene(true)+'\n'+lunch+'\nbuild();return winterLunch.seat')()
  assert.equal(seat.origin.length,3)
  assert.ok([...seat.origin,seat.yaw].every(Number.isFinite))
})

test('snow stays on the surface and decorations leave the spawns open', () => {
  const result = Function('authoring', scene(true) + `
    build()
    const originalSeed = seed
    buildSnow()
    const batches = [...chunks.values()].filter(g => g.variant===snowVariant || g.variant===snowCoach)
    for (const g of batches) {
      if (g.layer || g.elements>g.i.length || g.vertices>g.capacity) throw Error('Invalid snow batch')
      if (!g.p.subarray(0,g.vertices*3).every(Number.isFinite)) throw Error('Invalid snow position')
      for (let i=0;i<g.elements;i++) if (g.i[i]>=g.vertices) throw Error('Invalid snow index')
    }
    const blockedSpawns = places.filter(p => !p.layer && snowSolids.some(s => inside(s,p.x,p.z,.24)))
    return {count:batches.length, blocked:blockedSpawns, sameSeed:seed===originalSeed}
  `)()
  assert.ok(result.count>0 && result.sameSeed)
  assert.deepEqual(result.blocked, [])
})

test('sound files can be included in both local and online builds', () => {
  const dir = new URL('assets/sound/', root)
  const files = readdirSync(dir).filter(file => file.endsWith('.ogg'))
  const registry = readFileSync(new URL('../docs/audio.md',root),'utf8')
  const documented = [...registry.matchAll(/^\| `([a-z0-9_]+\.ogg)` \|/gm)].map(m=>m[1])
  assert.deepEqual(documented.sort(),files.sort(),'Update docs/audio.md with the source of each sound')
  for (const file of files) {
    assert.match(file, /^[a-z0-9_]+\.ogg$/)
    assert.equal(readFileSync(new URL(file, dir)).toString('ascii',0,4), 'OggS', file)
  }
  for (const surface of ['grass','path','wood','snow']) assert.ok(files.includes('step_'+surface+'.ogg'))
})
