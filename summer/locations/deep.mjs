// The viewpoints underground and around the ruin share one
// continuity of light. The winter street is on a separate scene layer.
import {underground} from './deep-mine.mjs'
import {winter} from './deep-winter.mjs'
export function deep(change,offline){
 ruin(change,offline)
 underground(change,offline)
 winter(change,offline)
}
function ruin(change,offline){
 change("16.914,13.918,1.825,-2.532,.173","14.298,11.97,1.182,-3.16,.218")
 change("-.319,-.598,-.494,-7,.053","-.742,-.534,-.856,-7,-.053")
 change("-.028,-2.971,0,-1.571,-.579","-.22,-3.08,.043,-1.654,-.758")
 change(".189,-8.991,-6,-3,-.182",".089,-9.456,-6.36,-3.742,-.126")
 change("12.219,-3.18,12.386,-9.944,-.072","12.253,-3.066,12.56,-9.936,-.12")
 // Damaged fascia, chimney pots and exposed battens on the broken slope.
 change('oldGallery()\n stair(0,-8.071',`oldGallery()
 dress(93651,()=>{
 for(const s of [-1,1]){
 const x=s*6.69
 box(x,9.781,-4.444,.82,1.159,.794,0x6b5850,-4)
 box(x,10.366,-4.444,.984,.178,.945,0x534845,-4)
 box(x,10.474,-4.444,.655,.055,.626,0x282530)
 for(let j=0;j<4;j++){
 const x=R(-11,11)
 beam([x,6.257,-5.628+s*6.48],[x+.059,9.81,-5.628],.08,.07,0x524542,-2)
 }
 beam([-11.233,6.279,-5.628+s*6.31],[11.233,6.345,-5.628+s*6.31],.126,.24,0x61514c,-5)
 }
 for(let j=0;j<17;j++){
 const x=R(-10,10)
 tube([x,6.4,.586],[x+R(-.29,.16),R(5.89,6.33),R(.73,1.17)],.052,0x4c4042,.018,4,-5,false)
 }
 // Two bare birches at the fence line, both beyond the walkway.
 for(const [x,z,r] of [[13.3,4.38,.183],[14.17,3.66,.108]]){
 const bark=0x423d41
 const base=[x,-.08,z],elbow=[x-.17,4.65,z+.38],top=[x-.36,10.85,z+.42]
 tube(base,elbow,r,bark,.116,6,-5,false)
 tube(elbow,top,.116,bark,.023,5,-5,false)
 obstacle(x,z,r*1.85,r*1.85,0,4.6)
 for(let i=0;i<17;i++){
 const a=i*2.39,t=R(0,.92),d=R(1.01,2.42)
 const root=add(elbow,mul(sub(top,elbow),t))
 const joint=add(root,[d*cos(a),R(.06,.97),d*sin(a)])
 tube(root,joint,.043,bark,.016,4,-5,false)
 for(let k=-1;k<=1;k++)tube(joint,add(joint,[cos(a+k*.51)*R(.37,.99),R(.26,1.07),sin(a+k*.55)*R(.61,1.11)]),.018,bark,.003,3,-5,false)
 }
 }
 },0)
 // Bits of weathered trim, cable loops and broken floorboards stay out
 // of the stair approach. Paper scraps are isolated from the world seed.
 dress(93532,()=>{
 for(let i=0;i<15;i++){
 const x=R(-3.68,3.61),z=R(-2.934,-.73)
 if(abs(x)<.712)continue
 local(x,z,R(-.894,.98),()=>box(0,.043,0,R(.154,.583),.025,.08,0x776756,-2))
 }
 for(let i=0;i<4;i++){
 const x=R(-.8,.63)
 ribbon([[x-1.036,5.936,-6.31],[x-.331,5.464,-6.46],[x+.97,5.76,-6.64],[x+1.137,5.892,-6.85]],.012,0x2d2b3a,3)
 }
 for(let i=0;i<13;i++){
 const x=R(-7.61,-1.63),z=R(-9.62,-2.18)
 local(x,z,R(-1.7,1.7),()=>box(0,3.246,0,R(.27,1.482),.04,.108,0x594c44,-2))
 }
 for(let j=0;j<6;j++)beam([11.33,6.03,-2.594-j*1.188],[13.072,6.014,-2.594-j*1.188],.076,.115,0x4e4145)
 })
 stair(0,-8.071`)
 if(offline)return
 change('if(torch){',ruinMoon+'\n if(torch){')
 change('if(epilogue)c=distantCity(c,v);',`if(epilogue)c=distantCity(c,v);
 if(!winter&&night>.5){
 float yard=1.-smoothstep(17.,38.,length(cameraPosition.xz-vec2(71.,258.)));
 if(yard>0.){
 vec3 storm=texture2D(nightArt,vec2(.077+.798*u,clamp(.42+(h-.519)*2.643,.034,.973))).rgb;
 float feather=smoothstep(.013,.127,min(u,1.-u))*smoothstep(.274,.437,h)*(1.-smoothstep(.611,.779,h));
 moon=mix(moon,vec3(.014,.024,.046)+storm*vec3(.363,.381,.296)*feather,yard*.873);
 }
 }`)
}
const ruinMoon=`
if(!winter&&!below&&night>.5){
 vec2 offset=vP.xz-vec2(68.724,250.884);
 vec2 ruin=vec2(.97926*offset.x+.20259*offset.y,-.20259*offset.x+.97926*offset.y);
 float yard=1.-smoothstep(17.,28.,length(ruin));
 if(yard>0.){
 float grain=smoothstep(.39,.66,a.b*.31+b.r*.47+c.g*.22);
 float entry=1.-smoothstep(.3,2.36,abs(ruin.x+.3));
 float plaster=1.-smoothstep(.15,3.17,length(vec2(ruin.x+.82,ruin.y+3.83)));
 float moon=exp(-.049*dot(ruin-vec2(3.,-5.),ruin-vec2(3.,-5.)));
 float board=1.-smoothstep(.04,.29,abs(ruin.y+.04));
 vec3 paint=result*vec3(.796,.798,.77);
 if(vP.y<.18)paint=paint*vec3(.73,.57,.88)+vec3(.042,.068,.099)*grain;
 if(leaf)paint*=.71;
 if(id==-11.&&vP.y>6.){
 float sheen=.59+.41*smoothstep(.16,.88,abs(n.y));
 paint+=vec3(.184,.223,.279)*(.56+.44*grain)*(.54+.46*moon)*sheen;
 }
 if(vP.y>3.24&&vP.y<6.7&&ruin.x>11.23)paint+=vec3(.039,.048,.075)*(.6+.4*grain);
 if(ruin.y<.21&&!leaf){
 paint*=.75+.23*grain;
 paint+=vec3(.126,.128,.134)*board*(.53+.52*grain);
 paint+=vec3(.187,.206,.25)*plaster*(.71+.26*grain);
 paint+=vec3(.046,.065,.127)*entry*smoothstep(1.9,4.87,vP.y);
 // A sliver of moonlight crosses the hatch and catches the upper steps.
 float grate=1.-smoothstep(.51,1.338,length(ruin-vec2(.16,-1.86)));
 float ironwork=1.-smoothstep(.035,.079,abs(vP.y-.102));
 paint+=vec3(.095,.137,.218)*grate*(.33+.68*ironwork)*(.42+.58*max(0.,n.y));
 float stairwell=smoothstep(2.83,3.35,vP.y)*(1.-smoothstep(3.55,4.923,vP.y));
 paint+=vec3(.082,.108,.16)*stairwell*moon*(.46+.54*grain);
 if(ruin.y< -2.81&&vP.y<3.88)paint+=vec3(.118,.141,.154)*entry*(.52+.48*max(0.,n.y))*(.81+.25*grain);
 }
 paint+=vec3(.07,.076,.094)*smoothstep(3.,17.,dist)*(1.-smoothstep(.21,4.9,vP.y));
 result=mix(result,paint,yard);
 }
}`
