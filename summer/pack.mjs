import {readFileSync} from 'node:fs'
import {withPlaza} from './characters/plaza-pack.mjs'

export const banner = {js:'/*!\n'+readFileSync(new URL('../LICENSE',import.meta.url),'utf8')+'*/'}

// All browser builds share one entry point and honour explicit view links.
export async function packScene(source, compact, emit) {
  const defaultView = compact ? 0 : 2
  return 'const defaultView='+defaultView+';\n'+await withPlaza(source,compact,emit)
}
