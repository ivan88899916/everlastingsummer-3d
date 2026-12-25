import {readFileSync} from 'node:fs'
import {catalog} from './content/catalog.mjs'
import {withPlaza} from './characters/plaza-pack.mjs'

export const banner = {js:'/*!\n'+readFileSync(new URL('../LICENSE',import.meta.url),'utf8')+'*/'}

// All browser builds share this single entry point. Keep narrative data out
// of the legacy text transformations used to assemble the base scene.
export async function packScene(source, compact, emit) {
  const data = JSON.stringify(catalog()).replaceAll('<','\\u003c')
  return "import {startTour} from './content/tours.js';\nconst defaultView="+(compact?0:2)+",tours="+data+";\n"+
    await withPlaza(source,compact,emit)
}
