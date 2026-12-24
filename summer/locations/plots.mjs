// Put the visible windows on working cottages. Keep the two cross paths
// and the walk to the leader's cabin in the gaps between the roofs.
export function plots(change,offline){
 change('function homes(){',`
// Offsets in each plot's local frame, around the centre of the cabin.
// The first row opens onto the lane opposite the square.
const squarePlots={
 3:[1.69,-.71,.383],4:[-1.37,-.86,.247],5:[-.77,-.24,.016],
 6:[1.51,.12,-.261],7:[1.02,0,0],9:[3.74,0,0],10:[1.81,0,0]
}
function homes(){`)
 change('if(id===1){\n // The cabin at the turn',`if(squarePlots[id]){
 // Preserve the original clearings used by the seeded forest. Reserve
 // the new footprint at the same time as the new room and its stairs.
 if(id<9)clear(0,-2.075,id===4||id===5?6.43:7.17,8.55)
 const [x,z,angle]=squarePlots[id]
 local(x,z-2.575,angle+(id<=6?PI:0),()=>local(0,2.575,0,()=>cabin(id)))
 }else if(id===1){
 // The cabin at the turn`)
 change('if(n>=32||n===1||n===2){','if(n>=32||n===1||n===2||n<9&&squarePlots[n]){')
 // Keep the existing plot widths and the order of palette draws. Use
 // arched profiles and real glazed openings for the two rows behind.
 change('const shape=mt||n===32?', 'const profile=mt||n===32?')
 change('const w=shape?6.38:5.64,d=5.15',`const rounded=n>=3&&n<=11||n===14||n===15
 const shape=rounded?0:profile
 const w=profile?6.38:5.64,d=5.15`)
 change('const roof=pick([0x8294a7,0x99a6b5,0xb5b8ba])','const tin=pick([0x8294a7,0x99a6b5,0xb5b8ba]),roof=rounded?0x475567:tin')
 change('face(...p,front&&(n===1||n===2||n>=32)?tone(c,.61):c,-2)', 'face(...p,rounded?(n===8?0x756755:0xd7b58a):front&&(n===1||n===2||n>=32)?tone(c,.61):c,-2)')
 change('rooms.at(-1).cabinNumber=n',`rooms.at(-1).cabinNumber=n
 const squareWindow=n>=3&&n<=7||n===9||n===14
 rooms.at(-1).squareWindow=squareWindow`)
 change('win=front?(mt?.789:dv?-.798:n===1?-1.38:null)','win=front?(mt?.789:dv?-.798:n===1?-1.38:squareWindow&&n>=7?1.39:null)')
 // At a distance the drawn windows read as dark reflections. Fade to
 // normal transparency on approach, inside the room and after sunset.
 change('curtain=false,count=2){','curtain=false,count=2,squarePane=false){')
 change('board(0,y,.027,w,h,0x7eadd3,-16)','board(0,y,.027,w,h,squarePane?0x20364b:0x7eadd3,-16)')
 change('1.074,1.022,0xf2d7a6,!front)','1.074,1.022,0xf2d7a6,!front,2,squareWindow&&front===(n>=7))')
 // Tag the illuminated plane instead of checking its previous world
 // coordinates. prepareLights uses the red channel for the room switch.
 change('board(0,y,0,w,h,white,-14)','board(0,y,0,w,h,squarePane?0xffd470:white,-14)')
 if(offline)return
 change("i%3===1&&r.label!=='Домик № 6'","i%3===1&&!r.squareWindow")
 change('bool rearPane=abs(dot(vP.xz-vec2(226.044,96.048),vec2(-.17509,.98455))+15.33)<.566&&vP.x>215.&&vP.x<242.;','bool rearPane=vC.b<.5;')
 change('if(!coach)a*=1.-.427*night;',`if(!coach)a*=1.-.427*night;
 if(vC.r<.2&&!inside){
  float tint=smoothstep(14.,34.,distance(cameraPosition,vP))*(1.-night)*(1.-.65*evening);
  col=mix(col,vC,.91*tint);
  a=mix(a,.81,tint);
 }`)
}
