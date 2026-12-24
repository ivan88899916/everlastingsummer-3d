// The football field has a worn transverse strip through the mouth of the
// goal. Preserve the goals, collision volumes, boundary fences and net posts.
export function sports(change,offline){
 change('14.474,13.108,13.784,-6.327,.084','12.683,12.345,12.689,-6.327,.108')
 change('pole(k*2.619,.081,0,.062,2.414,ivory)','pole(k*2.619,.081,0,.046,2.414,0xcfcab9)')
 change('2.49,0],.064,ivory)','2.49,0],.05,0xcfcab9)')
 change('const rim=(i,t=1)=>[s*(18.577',`// The outer edge of the trampled area breaks up into grass.
 for(let i=0;i<36;i++){
 const point=(i,side)=>[s*(i*.546),.074,side*(1.017+.13*sin(i+side)+.12*cos(3.4*i))]
 face(point(i,-1),point(i+1,-1),point(i+1,1),point(i,1),0xd0b679,-6)
 }
 const rim=(i,t=1)=>[s*(18.577`)
 change('if(hypot(x-105,z-215)<22.7','if(x>343&&x<395&&z>74&&z<108)return 4\n if(hypot(x-105,z-215)<22.7')
 change('bench(s*6.37,-16.79,0,3.49)',`bench(s*6.37,-16.79,0,3.49)
 for(let k=0;k<3;k++){
 const x=s*(10.26+k*1.43),z=-18.76
 pole(x,.02,z,.038,2.214,0x35514c)
 obstacle(x,z,.086,.086)
 if(k<2)tube([x,2.22,z],[x+s*1.43,2.22,z],.031,0x566366,.031,5)
 }`)
 // Chalked grips, white tapes and a shaded bench at the two smaller courts.
 change('obstacle(0,0,10,.14);bench',`both(s=>{
 for(let j=0;j<3;j++)box(s*5.037,2.33-j*.186,0,.155,.092,.155,0xfdf2dc)
 })
 box(0,1.486,0,10.152,.035,.034,0xe9d8bb)
 obstacle(0,0,10,.14);bench`)
 change('obstacle(0,0,7.611,.123);spot',`box(0,1.585,0,7.581,.055,.03,0xf1ebd0)
 both(s=>box(s*3.791,1.647,0,.14,.079,.139,0x77382a))
 obstacle(0,0,7.611,.123);spot`)
 change('tube([-4.68,h,z],[4.68,h,z],.044,iron)',`tube([-4.68,h,z],[4.68,h,z],.044,iron)
 for(let k=0;k<4;k++)both(s=>{
 const x=-3.51+k*2.338+.349*s
 tube([x-.102,h,z],[x+.102,h,z],.051,0xd1b989,.051,6)
 })
 for(let k=0;k<5;k++)pole(k*2.338-4.675,h-.217,z,.066,.102,0xcf8036)`)
 // Give the service buildings individual entrance details, outside the
 // swing of the doors and the walking volumes.
 change('flag(-3.161,2.377,6.928,red);notice',`both(s=>{
 box(2.76*s,1.85,.093,.473,.59,.106,0x63483c,-2)
 box(2.76*s,1.85,.156,.402,.52,.02,0xffedcc)
 for(let j=0;j<5;j++)box(2.76*s,1.985-j*.062,.175,j===4?.155:.303,.016,.012,0x795956)
 })
 flag(-3.161,2.377,6.928,red);notice`)
 change('spot(\'Склад\',0,6.749,0,0,.141)',`for(let x of [-4.779,4.779]){
 pole(x,.023,.17,.117,1.216,0x79563d,.109,7,-5)
 for(let i=0;i<2;i++)pole(x,.85+i*.186,.17,.121,.097,0xefbf72)
 }
 spot('Склад',.883,6.749,.088,0,.112)`)
 change('bench(-4,-2.502,PI,5)',`bench(-4,-2.502,PI,5)
 for(let i=0;i<3;i++)box(-5.173,.512+.065*i,-2.502,.399,.064,.296,i===1?0x6595af:ivory,-6)`)
 change('spot(\'Котельная\',-1.645,5.675,0,0,.174)',`for(let j=0;j<4;j++)pole(3.079,1.01+2.608*j,-4.656,.718-.078*j,.092,0x533932,.718-.078*j,12)
 spot('Котельная',-1.645,5.675,.384,0,.302)`)
 change('bench(s*3.068,-2.019,PI,2.987)',`bench(s*3.068,-2.019,PI,2.987)
 for(let k=0;k<3;k++)box(s*3.188,.494+.049*k,-2.019,.352,.048,.264,k===2?0x90bbc4:ivory,-6)`)
 if(offline)return
 change(' gl_FragColor=vec4(result,1.);',fieldLight+'\n gl_FragColor=vec4(result,1.);')
}
const fieldLight=`
if(!winter&&!below&&!indoor&&vP.x>285.&&vP.x<404.&&vP.z>71.&&vP.z<161.){
 vec2 d=vP.xz-vec2(363.542,120.139);
 float lateral=dot(d,vec2(.98348,.181));
 float along=dot(d,vec2(-.181,.98348));
 float turf=1.-smoothstep(19.,24.,max(abs(lateral),abs(along)*1.29));
 float shade=smoothstep(5.25,10.16,along+brush*7.1)*turf;
 if(vP.y<.148){
 float earth=id==-6.?1.:0.;
 if(id==0.&&turf>0.)result=mix(result,vec3(.414,.594,.287)*(.95+brush),.74*turf*(1.-night));
 vec3 cool=mix(vec3(.112,.373,.393),vec3(.465,.762,.966),earth)*(.79+brush);
 result=mix(result,cool,turf*night*.76);
 result*=1.-shade*.48;
 if(earth>.5)result+=vec3(.146,.118,.06)*turf*(1.-night);
 result+=turf*(1.-night)*vec3(.072,.104,.015)*(1.-shade);
 }
 if(leaf)result*=1.-.175*turf;
 result=mix(result,mix(vec3(.543,.769,.976),vec3(.075,.169,.329),night),.264*smoothstep(15.,45.,dist)*turf);
}
`
