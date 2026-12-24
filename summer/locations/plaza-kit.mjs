// Shared construction for the reference study and the playable square.
export function plazaLayout(change){
 // Move the footprint and compensate the real height of the casting.
 change('flat(0,.095,0,10.4,9.5,0x91ae52,-1)',`
 local(.52,-3.44,.066,()=>{
 flat(0,.073,0,11.18,9.48,0x7d985b,-1)
 for(const s of [-1,1]){
  box(s*5.59,.091,0,.123,.115,9.57,0x968765,-6)
  box(0,.091,s*4.74,11.26,.115,.128,0x9e906d,-6)
 }
 dress(81103,()=>{
 for(let j=0;j<220;j++){
  const x=R(-5.56,5.56),z=R(3.98,4.89),h=R(.091,.349)*(.72+.31*cos(1.13*x))
  board(x,.08+h*.38,z,h*1.45,h,0xdbe6bb,7)
 }
 },0)
 })`)
 change('for(let s of [-1,1]){box(s*5.2,.148,0,.16,.18,9.6,0xdbc5a0);box(0,.148,s*4.75,10.55,.18,.16,0xdbc5a0)}',
 'local(.405,-3.43,-.038,()=>{')
 change('solid(0,.29,0,2.01,.46,2,0x797966,-6)','solid(0,.202,0,2.55,.261,2.09,0x63695c,-6)')
 change('solid(0,.94,0,1.55,1.08,1.58,0x676958,-6)','solid(0,1.13,0,2.41,1.73,1.93,0x808371,-6)')
 change('for(let i=0;i<3;i++)box(0,1.45+.089*i,0,1.734-i*.095,.09,1.738-i*.095,0x929583,-6)',
 'box(0,2.016,0,2.53,.105,2.06,0xa3a990,-6)')
 change('box(0,.971,.806,1.23,.65,.066,0x434739);board(0,.972,.846,1.118,.339,white,57)',
 'box(0,1.13,.989,1.86,1.083,.062,0x343934);box(0,1.13,1.028,1.786,1.01,.031,0xadb09a);board(0,1.14,1.056,1.702,.507,0x232d29,57)')
 change('scaled(2.872,()=>local(0,0,-.11,()=>sculpture(true,1)),1.68)',
 'scaled(3.61,()=>local(0,0,-.11,()=>sculpture(true,1)),2.07)\n })')
 change('flag((i-1)*3.4,-2.64,12.837,[0xe53632,0xf5cc44,0x518c46]', 'flag(1.31+(i-1)*4.18,-5.89,17.17,[0xe33944,0xccdf82,0x43965e]')
 change('for(let k of [-1,0,1]){\n pole(k*3.4,.096,-2.64,.128,.39,0xd9d6c8,.104)\n box(k*3.4,.604,-2.57,.041,.171,.033,0x534e42)\n tube([k*3.4,.644,-2.548],[k*3.4+.047,12.784,-2.63],.009,0xb7b5ae,.008,3,-5,false)',
 'for(let k of [-1,0,1]){pole(1.31+k*4.18,.075,-5.89,.086,.31,0xbab9a9,.071)')
 change('const p=(i,o)=>[x+dx*i*.117,h-.125-i*.015+.094*sin(i*.36)-o*(1-i*.022),z+.15*sin(i*.48+o*.29)]',
 `const p=(i,o)=>h>15?[x+dx*i*.127,h-.088-i*.048+.127*sin(i*.304+x*.471)-o*(.936-i*.041),z+.186*sin(i*.28+o*.29+x)]:[x+dx*i*.117,h-.125-i*.015+.094*sin(i*.36)-o*(1-i*.022),z+.15*sin(i*.48+o*.29)]`)
 // Use the existing bench geometry and the same random stream.
 change('if(i===5)bench(s*7.053,31.946,PI,2.4);else bench(s*9.53,z+2.65,-s*H,2.4)',`
 if(i===5)bench(s*7.053,31.946,PI,2.4)
 else{
  const seats=s<0?[[-9.41,-5.12],[-9.51,-1.56],[-9.6,2.38],[-9.97,6.38],[-9.53,26.19]]:[[9.51,-4.78],[9.32,-3.29],[9.45,.24],[9.39,5.63],[9.53,26.19]]
  const [bx,bz]=seats[i]
  if(s>0&&i===0)bench(9.68,23.342,-H,2.12)
  else bench(bx,bz,-s*H+s*(i===3?.135:-.075),i===3?2.14:1.99)
 }`)
 change('box(0,.13,-3.7,1.58,.12,1.24,ink)',`
 local(9.32,2.99,.13,()=>{
  box(0,.344,0,.64,.69,.637,0xa2543d,-4)
  box(0,.698,0,.656,.035,.65,0x915948)
  box(0,.719,0,.508,.015,.51,0x292f33)
 })
 box(0,.13,-3.7,1.58,.12,1.24,ink)`)
}
export const sky=`
uniform sampler2D clouds,sunsetArt,nightArt,roadSky,lakeSky,plazaSky;
uniform bool paintedSky;
// World-space directions in the reference camera. Never project the camp
// itself onto the sky. The thin poles and three pennants cross the clear
// sky, so sample adjoining cloud colours in those small intervals.
vec3 squareCloud(vec3 ray,vec3 original){
 vec2 ahead=vec2(.243239,-.969966);
 float f=dot(ray.xz,ahead);
 float depth=.98739*f+.15833*ray.y;
 if(depth<.25)return original;
 vec2 p=vec2(.5+.50543*dot(ray.xz,vec2(.969966,.243239))/depth,
             .5-.8984*(.98739*ray.y-.15833*f)/depth);
 float x=p.x,y=p.y;
 float zone=1.-smoothstep(16.,45.,length(cameraPosition.xz-vec2(220.43,113.71)));
 float end=zone*smoothstep(-.19,-.025,y)*(1.-smoothstep(.5,.638,y));
 end*=1.-smoothstep(.28,.438,abs(x-.505));
 if(end<.0001)return original;
 vec3 blue=mix(vec3(.061,.161,.297),vec3(.213,.474,.756),smoothstep(-.02,.46,y));
 float mask=smoothstep(.247,.295,x)*(1.-smoothstep(.69,.735,x));
 mask*=1.-smoothstep(.273,.389,y)*smoothstep(.14,.18,abs(x-.5));
 mask*=smoothstep(-.046,.006,y)*(1.-smoothstep(.527,.589,y));
 vec2 uv=vec2(x,1.-y);
 float mast=.46055+clamp(floor((x-.42125)/.07861),0.,2.)*.07861;
 vec3 paint=textureLod(plazaSky,uv,.45).rgb;
 if(y>.099&&abs(x-mast)<.0055){
  paint=mix(textureLod(plazaSky,vec2(mast-.0056,uv.y),.32).rgb,textureLod(plazaSky,vec2(mast+.0056,uv.y),.32).rgb,smoothstep(mast-.0055,mast+.0055,x));
 }
 if(y>.097&&y<.191){
  // The red pennant straddles the left contour of the white cloud.
  float cover=smoothstep(.097,.114,y)*(1.-smoothstep(.168,.191,y));
  float crest=.4582+.0028*sin(126.*y)+.0021*cos(295.*y)+.0021*sin(89.*y);
  float red=smoothstep(.401,.416,x)*(1.-smoothstep(.465,.484,x));
  vec3 a=textureLod(plazaSky,vec2(.405,uv.y),.61).rgb;
  vec3 b=textureLod(plazaSky,vec2(.471,uv.y),.61).rgb;
  paint=mix(paint,mix(a,b,smoothstep(crest-.0014,crest+.0014,x)),cover*red);
  float lime=smoothstep(.476,.492,x)*(1.-smoothstep(.542,.552,x));
  float top=.103+.003*cos(x*179.);
  float bot=.171+.003*sin(x*117.);
  float cleanX=x+.003*sin(121.*y);
  vec3 upper=textureLod(plazaSky,vec2(cleanX,1.-top),1.).rgb;
  vec3 lower=textureLod(plazaSky,vec2(min(cleanX,.533),1.-bot),1.).rgb;
  paint=mix(paint,mix(upper,lower,smoothstep(top,bot,y)),cover*lime);
  float green=smoothstep(.566,.574,x)*(1.-smoothstep(.62,.639,x));
  vec3 rightBlue=textureLod(plazaSky,vec2(.637,uv.y),.66).rgb;
  float under=.161+.019*smoothstep(.574,.608,x)+.0018*sin(x*367.);
  float greenEdge=smoothstep(-.095,.012,paint.g-paint.b)*(1.-smoothstep(.53,.72,paint.r));
  float pennant=smoothstep(.102,.114,y)*(1.-smoothstep(under-.012,under+.001,y));
  paint=mix(paint,rightBlue,green*max(pennant,greenEdge*cover));
 }
 float body=(1.-smoothstep(.024,.033,abs(x-.531)))*smoothstep(.341,.366,y);
 vec3 clear=mix(textureLod(plazaSky,vec2(.493,uv.y),.43).rgb,textureLod(plazaSky,vec2(.572,uv.y),.43).rgb,smoothstep(.493,.572,x));
 paint=mix(paint,clear,body);
 // Discard the illustrated foliage at the sides of the opening.
 float edge=max(smoothstep(.142,.181,abs(x-.5)),smoothstep(.503,.581,y));
 float clean=smoothstep(.447,.73,paint.b)*smoothstep(-.014,.066,paint.b-paint.g+.12*paint.r);
 mask*=mix(1.,clean,edge*smoothstep(.109,.24,y));
 paint=mix(blue,paint,mask);
 paint=.44+(paint-.449)/1.064-.23*max(paint-.72,0.);
 return mix(original,paint,end);
}
`
