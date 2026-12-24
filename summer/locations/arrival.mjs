// At the same ticket stop the view across the road opens up after the
// Ikarus has left. Keep geometry, steps, room, lights and exit link together.
export function arrival(change,offline){
 change('coachPlace(()=>ikarus())',`coachPlace(()=>{
 const lists=[rooms,floors,links,collisions,lights]
 const starts=lists.map(group=>group.length)
 storyGroup(-7,()=>ikarus())
 for(let i=0;i<lists.length;i++)for(const item of lists[i].slice(starts[i]))coachParts.push(item)
 })`)
 change('function outskirts(){','const coachParts=[]\nfunction outskirts(){')
 change('0,7.497,0,0,.186','0,7.041,0,0,.186')
 change('-.21,4.672,3.163,17.211,.021','-.077,11.969,5.017,16.773,.049')
 change('-2.951,17.298,-6.734,39.192,.048','3.42,1.91,18.45,11.84,.044')
 change('const boarding=x=>',`const seatPoint=xyz([.792,0,0])
 Object.assign(places.at(-2),{x:seatPoint[0],z:seatPoint[2],pitch:-.157})
 const boarding=x=>`)
 change('20.3,2,-20.53,.354,.135','22.99,1.554,-19.435,.964,.11')
 change('4.87,101.426,-53.229,106.534,.079','4.87,101.426,-53.229,106.534,.154')
 // Lower overhangs frame the bends of the entrance walk. They grow
 // from existing trunks outside the walkable strip.
 change('function westRoad(){',`function westRoad(){
 dress(918042,()=>{
 tube([102.4,2.786,125.4],[103.96,3.11,126.72],.08,0x664936,.038,5,-5,false)
 crown(103.83,3.361,126.59,3.12,2.417,1,.9)
 },0)`)
 // A low grazing sun leaves a warm narrow line below each window.
 change('box(x,1.5,z+s*.052,1.151,.023,.029,0xd7a887)',`box(x,1.5,z+s*.052,1.151,.023,.029,0xe4ba8a)
 box(x,1.554,z+s*.071,1.151,.009,.011,0xffdaaa)`)
 change('if(!city)glow(x,2.669,0,2.37)',`if(!city){
 glow(x,2.669,0,2.37)
 both(s=>box(x,2.946,.126*s,1.153,.046,.017,0xa49081))
 }`)
 change('let steel=0x435265','let steel=0x3d495a')
 change('3.82+2.32*sin(i*PI/36)','3.82+2.197*sin(i*PI/36)')
 change('2.32*sqrt(1-(x/2.94)**2)','2.197*sqrt(1-(x/2.94)**2)')
 change('0,4.919,.055,3.816,1.11','0,4.898,.055,3.612,1.054')
 change('0,4.922,.055,3.72,1.12','0,4.898,.055,3.612,1.054')
 change('for(let x of [-9.1,10.6])',`dress(416,()=>{
 for(let s of [-1,1]){
 for(let i=0;i<12;i++)grass(s*R(3.4,5.56),R(1.73,2.39),R(.42,.98),i%4===0)
 tube([s*2.95,.34,.149],[s*2.95,3.674,.149],.013,0xffecb6,.013,4,0,false)
 }
 })
 for(let x of [-9.1,10.6])`)
 // Open the field in the direction of the pylons. Keep the position of
 // each trunk and all random draws, shorten the hedgerow on the horizon.
 change('if(shoreTree)high=6.63',`if(shoreTree)high=6.63
 const pasture=!layer&&p[0]<38&&p[2]>64&&p[2]<125
 if(pasture)high*=.22
 const entryGap=!layer&&p[0]>104&&p[0]<148&&abs(p[2]-117-.118*(p[0]-102))<4.61+.26*(p[0]-102)
 if(entryGap)high=min(high,3.72+.052*(p[0]-104))`)
 change('if(shoreTree)w=4.56-k*1.5','if(shoreTree)w=4.56-k*1.5;if(pasture)w*=.43;if(entryGap)w*=.57')
 if(offline)return
 change('function go(id){',`function setCoachAway(away){
 if(away!==variations.has(7)){
 if(away)variations.add(7);else variations.delete(7)
 for(const item of coachParts){
 if(Array.isArray(item))item[4]=away?-1:0
 else item.layer=away?-1:0
 }
 forceShadow=true
 }
 }
 function go(id){`)
 change('layer=p.layer;camera.position.set',`setCoachAway(p===places[75])
 layer=p.layer;camera.position.set`)
 // The footpath to the winter scene goes through a real door on the coach.
 // Restore it before planning, without putting the passenger inside a step.
 change('destination=places[id];closeMap();',`if(variations.has(7)&&(places[id].layer===2||[46,47,77].includes(+id))){
 const room=rooms.find(r=>r.label==='Икарус № 410')
 if(inside(room,cam.x,cam.z,1.72)){
 cancel();closeMap();toast('Отойдите от места посадки и выберите маршрут снова');return
 }
 setCoachAway(false)
 }
 destination=places[id];closeMap();`)
 change('let r=circuits[i],x=p.x-r.x,z=p.z-r.z','let r=circuits[i],x=p.x-r.x,z=p.z-r.z;if(r.layer!==layer)continue')
 change('a=.279+.287*grazing;',`a=.279+.287*grazing;
 if(!winter)a+=.397*(1.-night);`)
 change(' gl_FragColor=vec4(result,1.);',arrivalLight+'\n gl_FragColor=vec4(result,1.);')
}
const arrivalLight=`
if(!below&&!winter&&vP.x<124.&&vP.z>57.&&vP.z<144.){
 float atGate=1.-smoothstep(9.,21.,length(vP.xz-vec2(101.844,117.162)));
 float roadside=1.-smoothstep(29.,48.,abs(vP.z-100.));
 if(roomKind==7&&indoor&&night<.5){
 float beam=smoothstep(.13,.68,n.y*.43+.41+brush*.81);
 result+=vec3(.152,.103,.182)*(.53+.49*beam)*roomBlend;
 result=mix(result,vec3(.777,.834,1.),smoothstep(.78,4.96,dist)*.39*roomBlend);
 result+=vec3(.276,.206,.112)*max(0.,n.y)*smoothstep(1.39,3.5,dist);
 }
 if(!indoor&&night<.5){
 // The original daylight pass already adds sky fill near the gate.
 // Keep the sunset tint, and leave headroom before bloom during the day.
 if(id==-6.||id==-3.)result+=vec3(.106,.076,.04)*atGate*evening;
 if(leaf)result*=1.-.171*atGate;
 vec3 view=-V/dist;
 float gleam=pow(max(0.,dot(view,normalize(vec3(.95,.65,-.57)))),9.)*atGate;
 result=mix(result,vec3(.883,.934,1.),gleam*.48*smoothstep(1.,9.,dist));
 // Warm reflections over the front of the coach, in world space.
 float nose=1.-smoothstep(1.2,4.12,length(vP.xz-vec2(85.06,116.51)));
 result+=nose*vec3(.16,.104,.053)*smoothstep(.06,.62,vP.y)*(1.-.54*evening);
 if(id==54.)result*=.853;
 if(vP.y<.18&&id==-1.)result+=vec3(.087,.119,.032)*roadside;
 result=mix(result,vec3(.571,.795,.983),smoothstep(17.,65.,dist)*.22*roadside);
 if(atGate>0.&&evening<.5&&!leaf&&!emit){
 vec2 offset=vP.xz-vec2(101.844,117.162);
 vec2 localGate=mat2(-.11892,-.9929,.9929,-.11892)*offset;
 float nearby=1.-smoothstep(5.6,11.8,length(offset));
 float lane=1.-smoothstep(2.66,4.11,abs(localGate.x));
 // A canopy shadow crosses the left wing and breaks up on the paving.
 float mottled=smoothstep(.365,.645,.44*b.g+.36*c.g+.2*a.r);
 float shade=(1.-smoothstep(-1.98,.87,localGate.x-.23*vP.y+.59*mottled))
             *(1.-smoothstep(1.53,3.84,abs(localGate.y)))*mix(.19,1.,lane);
 float ground=1.-smoothstep(.15,.36,vP.y);
 float stone=(id==-6.||id==-3.||id==0.)?1.:0.;
 vec3 painted=result;
 painted*=1.-stone*lane*(.09+.14*mottled)*ground;
 painted=mix(painted,painted*vec3(.435,.512,.612)+vec3(.011,.039,.05),
             shade*stone*(.84+.16*mottled));
 // Compress highlights proportionally, preserving the hue of the metal.
 float peak=max(max(painted.r,painted.g),painted.b);
 float excess=max(0.,peak-.645);
 painted*=1.-excess*excess/(max(.001,peak)*(.344+excess));
 result=mix(result,painted,nearby);
 }
 }
 if(night>.5&&id==-6.&&vP.x<42.)result*=vec3(.619,.586,.655);
}
`
