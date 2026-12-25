import {readFileSync} from 'node:fs'

// These scripts share a scope. Their order defines initialization and scene edits.
export const modules = [
  'engine/core.js',
  'engine/packed.js',
  'world/land.js',
  'world/groves.js',
  'world/avenue.js',
  'world/lake.js',
  'world/central.js',
  'world/furnish.js',
  'world/cabins.js',
  'world/home.js',
  'world/public.js',
  'world/water.js',
  'world/edge.js',
  'world/mine.js',
  'world/city.js',
  'world/world.js',
  'gameplay/navigation.js',
  'gameplay/plaza-life.js',
  'world/snow-sites.js',
  'world/winter.js',
  'engine/shaders.js',
  'engine/fx.js',
  'engine/lighting.js',
  'engine/render.js',
  'gameplay/residents.js',
  'ui/maps.js',
  'ui/guide.js',
  'gameplay/play.js',
  'ui/run.js',
]
const browserOnly = new Set(['lighting', 'shaders', 'fx', 'render', 'residents', 'maps', 'guide', 'play', 'run'])

export function sceneSource(offline = false) {
  return modules
    .filter(file => !offline || !browserOnly.has(file.split('/')[1].slice(0, -3)))
    .map(file => readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n'))
    .join('\n')
}
