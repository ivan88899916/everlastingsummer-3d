// The location and animation belong to a role. A drawing, proportions and
// clothes belong to the person assigned to that role.
export const roster=[
 ['Лёша',1.02,false,0xffcfaa,0xe39a76],
 ['Нина',.965,true,0xffcea6,0xe6936b],
 ['Вера',.955,true,0xffcfac,0xe59979],
 ['Гриша',1,false,0xffcfaa,0xeea682],
 ['Денис',.99,false,0xeaa174,0xc87745],
 ['Катя',.94,true,0xffc49a,0xe09270],
 ['Алиса',.981,true,0xffb180,0xd98255],
 ['Лена',.957,true,0xffc9a8,0xe99472],
 ['Ульяна',.866,true,0xffa36a,0xdb7549],
 ['Славя',1,true,0xffba92,0xdc875d],
 ['Мику',.963,true,0xffd1b5,0xe69e7e],
 ['Женя',.946,true,0xffd2b1,0xeaa17c],
 ['Ольга Дмитриевна',1.043,true,0xffb787,0xd8865a],
 ['Виола',1.063,true,0xffd1b5,0xe89e81],
 ['Юля',.918,true,0xffcca9,0xe49870],
 ['Электроник',.99,false,0xffc39b,0xe79068],
 ['Шурик',1.028,false,0xffc69b,0xe59266],
 ['Пионер',1.016,false,0xe5a068,0xbf7040],
 ['Семён',1.035,false,0xffccac,0xe39771]
].map(([name,scale,skirt,skin,shadow],id)=>({id,name,scale,skirt,skin,shadow}))
export const presets=[
 ['Отряд',[0,1,2,3,4,5]],
 ['Героини',[6,7,9,10,8,11]],
 ['Лагерь',[15,16,12,13,18,14]]
]
export const outfit=p=>roster[p.lookId??p.i]
export function assign(p,id){
 const {name,scale}=roster[id]
 Object.assign(p,{lookId:id,name,scale})
 p.model?.root.scale.setScalar(scale)
}
export function swap(ids,slot,id){
 const next=ids.slice(),other=next.indexOf(id)
 if(other>=0)next[other]=ids[slot]
 next[slot]=id
 return next
}
