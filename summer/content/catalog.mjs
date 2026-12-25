import {readFileSync, readdirSync} from 'node:fs'

export function validate(tour) {
  const label = s => typeof s === 'string' && s.trim() && s.length <= 140 && !/[<>&]/.test(s)
  const coords = p => Number.isFinite(p.x) && Number.isFinite(p.z)
  if (!label(tour.title) || !Array.isArray(tour.steps) || !tour.steps.length ||
      !Array.isArray(tour.locations) || !Array.isArray(tour.items)) throw Error('Invalid tour')
  for (const p of tour.locations) {
    if (!label(p.name) || !coords(p) || !Number.isFinite(p.yaw) || !Number.isFinite(p.pitch))
      throw Error('Invalid location '+p.name)
  }
  for (const item of tour.items) {
    if (!label(item.name) || !coords(item) || !Array.isArray(item.boxes) || !item.boxes.length)
      throw Error('Invalid item '+item.name)
    for (const b of item.boxes) {
      if (!Array.isArray(b) || b.length !== 7 || !b.slice(0,6).every(Number.isFinite) ||
          !b.slice(3,6).every(n => n > 0) || !/^#[0-9a-f]{6}$/i.test(b[6]))
        throw Error('Invalid box in '+item.name)
    }
  }
  for (const step of tour.steps) {
    if (!label(step.place) || !label(step.message)) throw Error('Invalid step '+step.place)
  }
}

export function catalog() {
  const dir = new URL('./', import.meta.url)
  const entries = readdirSync(dir).filter(name => name.endsWith('.json')).sort()
  return Object.fromEntries(entries.map(name => {
    try {
      if (!/^[a-z][a-z0-9-]*\.json$/.test(name)) throw Error('Use a lowercase slug')
      const tour = JSON.parse(readFileSync(new URL(name, dir), 'utf8'))
      validate(tour)
      return [name.slice(0,-5), tour]
    } catch (err) {
      throw Error(name+' — '+err.message, {cause:err})
    }
  }))
}
