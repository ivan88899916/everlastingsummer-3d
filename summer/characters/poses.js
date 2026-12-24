import * as T from 'three'
const heights=[1.69,1.65,1.55,1.42,1.315,1.345]
const progress=[0,.08,.32,.7,.96,1]
function phase(t){
 // Hold the transfer of weight longer on the way up.
 if(t<.75)return 0
 if(t<1.9)return [1,2,3,4,5][[.96,1.19,1.4,1.65,1.9].findIndex(x=>x>t)]
 if(t<4)return 5
 if(t<5.1)return [4,3,2,1,0][[4.27,4.51,4.69,4.91,5.1].findIndex(x=>x>t)]
 return 0
}
const names=['Алиса','Лена','Славя','Мику','Ульяна','Женя','Юля','Электроник','Шурик','Пионер','Семён','Ольга Дмитриевна','Виола']
const sizes=[1,.975,1.01,.965,.85,.94,.925,1,1.035,1.045,1.04,1.043,1.063]
const looks=[6,7,9,10,8,11,14,15,16,17,18,12,13]
export {names,sizes,looks,progress,phase,heights}
export function seatMask(body){
  // Below the seat only the calves should project through the gap.
  // The locks and tail on the outside of the seated cel end behind the planks.
  const occlusion=new T.Vector4()
  body.material.onBeforeCompile=shader=>{
   shader.uniforms.uSeat={value:occlusion}
   shader.vertexShader='varying vec2 vCard;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvCard=position.xy;')
   shader.fragmentShader='uniform vec4 uSeat; varying vec2 vCard;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',
    '#include <alphatest_fragment>\nif(vCard.y<uSeat.x && abs(vCard.x-uSeat.y)>uSeat.z) discard;')
  }
  return occlusion
}
