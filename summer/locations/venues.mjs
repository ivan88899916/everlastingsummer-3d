// The three views keep the collision model and route endpoints from the camp.
// The pilot pines already run with a local seed per tree.
export function venues(change,offline){
 // At the bend, lift the lowest boughs out of the sight line. Give the pines
 // at the side of the bandstand deeper, asymmetric skirts of needles.
 change('const bottom=wood?R(.26,.39):site===2?R(.37,.56)', 'const bottom=wood?R(.36,.49):site===2?R(.265,.43)')
 change('*(wood?1.31:near?1.05:1.19)','*(wood?1.068:site===2?1.29:near?1.05:1.19)')
 change('if(wood&&near){',`if(site===2&&near){
 for(let j=0;j<3;j++){
 const a=curve*9+j*2.37,t=bottom-.085+j*.053,p=atHeight(t)
 const tip=add(p,[cos(a)*1.82,.18,sin(a)*1.82])
 tube(p,tip,.048,bark,.012,4,-5,false)
 needles(tip,a,R(2.5,3.43),.86)
 needles(add(tip,[.62*sin(a),.47,-.65*cos(a)]),a-.95,2.23,1.02)
 }
 }
 if(wood&&near){`)
 change('p=atHeight(bottom*.81)','p=atHeight(bottom*R(.65,.93))')
 // Open the planting behind the noticeboard. Preserve the tall parts of the
 // bed where it screens the neighbouring paths, and all original obstacles.
 const planting='const col=pick([0x44683a,0x436446,0x466b36,0x406f44,0x375f38])'
 change(planting,`const plantingHeight=h
 if(!layer&&u>267&&u<288&&v>12&&v<36){
 const side=(u-263.304)*.92866-(v-28.152)*.37092
 const front=(u-263.304)*.37092+(v-28.152)*.92866
 if(side>9&&side<19&&front>-6.5&&front<7.2)h=min(h,1.85+.125*sin(side+front*1.56))
 }
 `+planting)
 change('if(h>.98)leafyEdges','if(plantingHeight>.98)leafyEdges')
 change('if(narrow>.36&&h>1.64)woodEdge','if(narrow>.36&&plantingHeight>1.64)woodEdge')
 change('if(solid&&h>1.24)obstacle(0,0,r*1.239,depth*1.16,-.182,h*.843)','if(solid&&plantingHeight>1.24)obstacle(0,0,r*1.239,depth*1.16,-.182,plantingHeight*.843)')
 // Offset only the view (after the grove is placed), not the bend of the
 // trail. A taller understorey frames the bend on both sides.
 const finishViews='for(const [i,c] of adjustedViews)Object.assign(places[i],c)'
 change(finishViews,finishViews+`
 const trailView=places[50]
 trailView.x-=.879
 trailView.z-=.89
 trailView.yaw-=.208
 places[26].pitch=.124`)
 // The existing thicket on the raised bank hides the distant railway
 // when looking back from the bend. It sits well outside the trail.
 change('h*=1-open*.74;w*=1-open*.38',`h*=1-open*.39;w*=1-open*.197
 if(abs(u-98.85)<.75&&abs(v-242.88)<.75)h=max(h,1.94)`)
 change('R(.661,1.756)*(id===50?.32:1)','R(.661,1.756)*(id===50?.75:1)')
 // The individual sprays stay grouped with the existing foliage.
 // Give the pale sand under the outer limb a little breathing room.
 change('shoreTree?.344','shoreTree?.45')
 change('if(shoreTree)d=2.46*(1-k*.63)','if(shoreTree)d=(1.58+1.47*sin(PI*k))*(1-k*.44)*(cos(a)>.1?.74:1.07)')
 change('if(shoreTree)w=4.56-k*1.5','if(shoreTree)w=3.26+1.32*sin(2.59*k)')
 change('shoreTree?1.19+k*.19','shoreTree?.945+k*.34')
 change('if(!simple&&(conifer||scots))detail(()=>{',`if(shoreTree)dress(135623,()=>{
 for(let i=0;i<9;i++){
 const a=i*2.393
 const reach=(cos(a)>.12?1.86:2.69)*R(.87,1.19)
 const X=cos(a)*reach,Z=sin(a)*reach,h=R(2.19,3.62)
 const fork=[X*.58,h-.427,Z*.65]
 tube([0,1.12,0],fork,.077,col,.042,5,-5,false)
 tube(fork,[X,h,Z],.042,col,.012,4,-5,false)
 bough(X,h,Z,R(1.78,2.75),R(1.26,1.91),pick([1,2,6]),.91)
 bough(X+.41*sin(a),h+.57,Z-.46*cos(a),1.87,1.26,3,1.04)
 }
 },0)
 if(!simple&&(conifer||scots))detail(()=>{`)
 // A shallow line marks out the swimming zone. Avoid a dense cluster of
 // overlapping buoys at the ends of the old semicircle.
 change(`const buoyZ=17.4
 for(let i=0;i<27;i++){
 let t=i*PI/26,x=30.5*cos(t),z=buoyZ+30*sin(t)`,`let previousBuoy
 for(let i=0;i<27;i++){
 let t=i/26,x=23.4-53.9*t,z=20.6+4.6*sin(PI*t)`)
 change('if(i)tube([x,-.868,z],[30.5*cos((i-1)*PI/26),-.868,buoyZ+30*sin((i-1)*PI/26)],.021,white)',`const point=[x,-.868,z]
 if(i)tube(point,previousBuoy,.017,white)
 previousBuoy=point`)
 if(offline)return
 // Use the original cloud bank higher over the water, with a softer join.
 change('clamp(h*2.268,.007,.982)','clamp(h*1.96,.007,.982)')
 change('c=mix(c,sheet,m*zone*.974);','c=mix(c,sheet*vec3(.897,.935,.947),m*zone*.981);')
 change('sandColor*(.96+.123*strip+.064*brush)','sandColor*(.904+.064*strip+.064*brush)')
 // Colour separation for the three daylight views. Reuse the noise and
 // baked sky visibility already sampled by the main material.
 change('image=mix(image,vec3(.52,.78,.875),farAir*.26);',`if(side>7.){
 float fringe=smoothstep(7.,10.,side)*(1.-smoothstep(14.,23.,side));
 float fleck=smoothstep(.32,.64,key+brush*2.2);
 if(vegetation>.5){
 vec3 low=mix(vec3(.398,.539,.254),vec3(.928,.831,.446),.46+.37*fleck+brush);
 vec3 high=image*vec3(.82,.94,.98)+vec3(.094,.175,.155)*(.52+.55*fleck);
 image=mix(image,mix(low,high,smoothstep(.49,1.35,vP.y)),.84*fringe);
 }
 if(id==-23.)image+=vec3(.21,.16,.086)*fringe*(.33+.67*fleck);
 }
 if(id==64.)image+=vec3(.187,.273,.139)*smoothstep(2.,7.,vP.y)*(.51+.55*smoothstep(.13,.45,image.g));
 float audience=smoothstep(1.25,2.42,front)*(1.-smoothstep(4.54,8.74,front));
 if(vP.y<.62&&side<10.3&&side> -7.) {
 if(id==-1.||grass)image=mix(image,vec3(.718,.816,.339)+vec3(.071,.069,.035)*key+brush*.462,.56*audience);
 if(id==-2.&&n.y>.3)image+=vec3(.151,.121,.087)*audience;
 }
 if(side<7.09&&front<1.47&&front>-5.3&&vP.y>1.27&&id!=-5.){
 float ambient=smoothstep(-2.,6.,side);
 image=image*vec3(.727,.762,.882)+vec3(.084,.081,.116)*ambient;
 if(abs(front)<.35&&abs(side)<.35&&vP.y<2.97)image+=vec3(.328,.298,.164);
 else if(vP.y<2.49&&front> -4.58)image+=vec3(.079,.112,.139)*smoothstep(.11,.38,col.g);
 }
 image=mix(image,vec3(.52,.78,.875),farAir*.26);`)
 change('image=mix(image,vec3(.19,.463,.218),farAir*.43);',`float clearing=1.-smoothstep(8.,24.,length(vP.xz-vec2(101.4,218.5)));
 float freckle=smoothstep(.32,.62,openSky+brush*2.8);
 if(id==-17.||id==-1.){
 float trail=id==-17.?1.-smoothstep(.19,.41,abs(vT.y-.5)+brush*.41):0.;
 vec3 fern=mix(vec3(.232,.386,.229),vec3(.736,.89,.38),freckle);
 vec3 trailLight=vec3(1.,.825,.565)*(.79+.145*freckle+brush);
 float patchSun=1.-smoothstep(2.,5.2,length(vP.xz-vec2(99.4,221.3))+brush*4.);
 image=mix(image,mix(fern,trailLight,trail),clearing*.538);
 image+=patchSun*vec3(.174,.208,.131)*(.86-.52*trail);
 }
 if(vegetation>.5)image+=vec3(.083,.137,.124)*clearing*(.43+.56*freckle);
 if(id==-23.)image+=vec3(.143,.101,.071)*clearing*freckle*max(0.,n.x);
 image=mix(image,vec3(.32,.612,.535),smoothstep(8.,36.,dist)*.49);`)
 change('shore+=vec3(.16,.122,.081)*evening*(.28+.82*crest);',`shore+=vec3(.16,.122,.081)*evening*(.28+.82*crest);
 vec2 offset=(coveLocal-vec2(29.6,14.8))/vec2(6.84,4.15);
 float treeShade=1.-smoothstep(.63,1.28,dot(offset,offset)+.46*(rip-.5));
 shore=mix(shore,shore*vec3(.41,.593,.774)+vec3(.008,.044,.104),treeShade*noon);
 float spark=smoothstep(.71,.865,rip+.08*wave);
 shore+=vec3(.614,.568,.429)*spark*noon;
 shore=mix(shore,vec3(.44,.774,.783),noon*.16*(1.-treeShade));`)
 change('shore+=vec3(.16,.119,.059)*noon*smoothstep(1.7,6.,vP.y);',`float high=smoothstep(1.9,6.42,vP.y+brush*3.);
 shore+=noon*mix(vec3(-.032,.023,.086),vec3(.147,.186,.012),high);`)
}
