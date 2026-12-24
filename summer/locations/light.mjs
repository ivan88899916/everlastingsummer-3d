import fs from 'node:fs'
import {read} from '../environment/scene.mjs'
export function light(change,offline){
 if(offline)return
 // Fade out distant detail behind the camp buildings and dense groves.
 // Horizon geometry, nearby props and walkable surfaces are unchanged.
 change('if(touchScreen&&!layer){',`if(touchScreen&&!layer){
 grove=(quality===2?1.38:1.1)*clamp((27-hypot(p.x-97,p.z-118))/14)
 for(const i of [14,17,20,22,24,53]){
 const center=places[i]
 grove=max(grove,clamp((26-hypot(p.x-center.x,p.z-center.z))/14))
 }
 const pierView=places[40]
 grove=max(grove,.67*clamp((17-hypot(p.x-pierView.x,p.z-pierView.z))/9))`)
 const image=fs.readFileSync('assets/textures/light.png')
 if(image.readUInt32BE(16)!==2048||image.readUInt32BE(20)!==2560)throw Error('Expected a 2048 x 2560 light map in assets/textures/light.png')
 change('vec2 tc=vec2(.5+tile.x,(.5+tile.y+row)/6.);',
 'vec2 tc=(vec2(mod(row,4.),floor(row*.25))+.5+tile)/vec2(4.,5.);')
 // Preserve the first two pilots' local grading, then fade in the general map.
 const lighting=read('locations/sun.glsl')
 change('vec3 dark=col*vec3(.413,.487,.62)',lighting+'\n vec3 dark=col*vec3(.413,.487,.62)')
 change('if(indoor)result=mix(baseLight,result,roomBlend);',`if(indoor){
 // Keep both sides of a doorway on the same gradual transition. Blinds
 // and objects keep their local colour under the changing ambient light.
 if(!emit&&roomKind>0&&roomKind<7){
 float indirect=(1.-night)*(.52+.48*max(0.,n.y));
 float wall=1.-smoothstep(1.2,3.45,vP.y);
 result+=col*vec3(.043,.032,.027)*indirect*wall;
 float shade=smoothstep(.22,.405,dot(result,vec3(.26,.65,.09)));
 result*=mix(.961,1.021,shade);
 }
 result=mix(baseLight,result,roomBlend);
 }`)
}
