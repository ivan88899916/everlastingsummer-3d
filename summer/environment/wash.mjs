// Face along the trough from the grass. The close shot uses the single
// basin on its right so the trough is outside the silhouette of the tap.
export function wash(change,offline){
 change('4.537,6.57,1.136,0,.055,','6.38,7.274,.71,0,.076,')
 change('6.886,1.836,6.134,.642,-.332,','5.524,1.806,6.13,.716,-.307,')
 change('-5.631,5.873,-.961,-1.263,.189,','-8.662,5.806,-1.646,-2.769,.113,')
 change('h*=shrubScale(u,v,h)',`h*=shrubScale(u,v,h)
 const clearing=min(hypot(u-98,v-174.7),hypot(u-181,v-105))
 const trim=clamp((4.7-clearing)*.48,0,1)
 h*=1-.83*trim;w*=1-.28*trim`)
 change('if(j%3===1&&s===1)','if(j%2!==0&&s===1)')
 change('0x798a8c,-11)',`0x6a7579,-11)
 both(s=>box(0,3.223,s*2.46,10.854,.051,.05,0xffedc3))
 dress(705,()=>{
 for(let k=0;k<30;k++){
 const x=R(-5.14,4.96),z=R(1.16,3.91)
 flat(x,.09+k*.00019,z,R(.13,.51),R(.04,.115),0xe9d6bc,-6)
 }
 for(let k=0;k<5;k++) fern(-5.813+R(-.63,.63),2.417+R(-.12,.52),R(.55,1.24))
 })`)
 change('glow(.156,2.669,.237,2.464)','glow(.156,2.669,.237,1.43)')
 change('glow(.719,.382,1.577,3.461)','glow(.719,.382,1.577,2.52)')
 if(offline)return
 change('if(winter){\n if(leaf)result+=.312*col;',color+'\nif(winter){\n if(leaf)result+=.312*col;')
}
const color=`
// A narrow white edge on the jet and a travelling ring of refracted sky.
// The ripple is evaluated only inside the two real basins.
if(!winter&&!below&&vP.x>160.&&vP.x<190.&&vP.z>88.&&vP.z<108.){
 vec2 basin=mat2(.98455,-.17509,.17509,.98455)*(vP.xz-vec2(175.072,98.095));
 float mask=1.-smoothstep(7.5,12.,length(basin));
 if(id==-8.&&vP.y>.81&&mask>.0){
 vec2 pool=vec2(abs(basin.x)-6.131,basin.y-.701);
 float r=length(pool);
 float ring=1.-smoothstep(0.,.03,abs(mod(r-clock*.243,.241)-.12));
 float caustic=smoothstep(.52,.77,grit(vP.xz*vec2(1.4,4.6)+clock*.17).g);
 result+=vec3(.236,.32,.327)*(.26+.57*caustic+ring*max(0.,1.-r*2.7)+1.43*exp(-r*14.))*(1.-night*.81);
 }
 if(mask>0.&&evening+night<.02){
 vec3 wash=result;
 if(id==-7.)wash*=vec3(1.16,.99,.872)*(1.-.23*max(edge(uv.x*12.,.039),edge(uv.y*12.,.039)));
 float wet=1.-smoothstep(1.1,4.49,abs(basin.y-.62));
 if(vP.y<.12){
 float glints=smoothstep(.561,.682,grit(vP.xz*vec2(1.7,4.1)).r+.6*brush);
 wash+=vec3(.47,.435,.35)*wet*(.18+glints);
 if(id==-1.)wash+=vec3(.241,.26,.045);
 }
 if(id==0.&&vP.y<1.81&&vP.y>1.02)wash+=vec3(.413,.443,.517)*smoothstep(.1,.83,n.y);
 float spray=exp(-8.*abs(vP.y-.968))*(1.-smoothstep(.2,.756,abs(basin.y-.36)));
 wash+=vec3(.24,.341,.567)*spray;
 wash=mix(wash,vec3(.51,.747,.968),.28*smoothstep(9.,18.,dist));
 result=mix(result,wash,mask);
 }
}
if(night>.5&&!winter&&!below&&vP.x>83.&&vP.x<120.&&vP.z>149.&&vP.z<185.){
 vec2 q=vP.xz-vec2(100.,165.);
 float mask=1.-smoothstep(10.,18.,length(q));
 float blue=clamp(.52+.71*brush+.54*max(n.y,0.),0.,1.);
 vec3 wash=result*vec3(.74,.89,1.12);
 if(id==-11.)wash+=vec3(.085,.243,.329)*blue;
 if(vP.y<.136)wash+=vec3(.042,.158,.194)*blue;
 if(leaf)wash+=vec3(.029,.102,.168)*smoothstep(9.,17.,dist);
 result=mix(result,wash,mask);
}
`
