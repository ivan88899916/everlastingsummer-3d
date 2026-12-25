import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalog, validate} from '../summer/content/catalog.mjs'
import {startTour} from '../summer/content/tours.js'
import {scene} from '../summer/locations/scene.mjs'

test('each route works with the real camp and preserves existing map numbers', () => {
  const {places,blocked} = Function('authoring',scene(true)+'\nbuild();return {places,blocked}')()
  assert.equal(startTour(undefined, {places}), null)
  const tours = catalog()
  assert.ok(tours.post)
  for (const [slug,tour] of Object.entries(tours)) {
    const map = [...places], items = []
    const run = startTour(tour, {places:map, addItem:item => items.push(item)})
    assert.deepEqual(items, tour.items)
    assert.deepEqual(map.slice(0,places.length), places)
    for (const p of tour.locations) assert.equal(blocked(p.x,p.z),false,slug+' '+p.name)
    for (const step of tour.steps) {
      const {x,z,name} = map[run.target]
      assert.equal(name,step.place)
      assert.equal(run.visit(x,z,1),undefined)
      assert.equal(run.visit(x+10,z,0),undefined)
      assert.equal(run.visit(x,z,0),step.message)
    }
    assert.equal(run.target,undefined)
    assert.match(run.label,/Готово/)
  }
})

test('reject invalid content, duplicate names and missing destinations', () => {
  const post = catalog().post
  assert.throws(()=>validate({...post,title:'<img>'}))
  assert.throws(()=>validate({...post,items:[{name:'a',x:1,z:2,boxes:[[0,0,0,-1,1,1,'#abc123']]}]}))
  assert.throws(()=>startTour(post,{places:[post.locations[0]]}),/Duplicate/)
  assert.throws(()=>startTour(post,{places:[]}),/Unknown/)
})
