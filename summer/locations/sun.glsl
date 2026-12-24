// 8 local tiles above a continuous 432 x 324 m low-frequency light field.
// Use the projected map only on terrain and pavement. Doors, windows,
// movable equipment, foliage and actors keep their dynamic occlusion.
if(!winter&&!below&&!indoor&&!emit&&id!=-8.&&region<1.){
 float coverage=1.-region;
 if(vP.y<.94&&n.y>.52&&!leaf){
 vec2 uvMap=(vP.xz+vec2(40.,8.))/vec2(432.,324.);
 vec2 border=min(uvMap,1.-uvMap);
 float fade=smoothstep(.001,.019,min(border.x,border.y));
 if(fade>0.){
 vec2 squareUV=(vP.xz-vec2(226.,104.))/54.;
 vec2 gateUV=(vP.xz-vec2(97.,117.))/46.;
 bool plaza=abs(squareUV.x)<.48&&abs(squareUV.y)<.48;
 bool arch=abs(gateUV.x)<.48&&abs(gateUV.y)<.48;
 vec2 hi=plaza?squareUV:gateUV;
 vec2 texcoord=vec2(uvMap.x,.4+.6*uvMap.y);
 vec3 mask;
 if(arch||plaza){
 vec2 patchUV=(vec2(plaza?2.5:3.5,1.5)+hi)/vec2(4.,5.);
 mask=texture2D(bakedLight,patchUV).rgb;
 float edge=max(abs(hi.x),abs(hi.y));
 if(edge>.36)mask=mix(mask,texture2D(bakedLight,texcoord).rgb,smoothstep(.36,.48,edge));
 }else mask=texture2D(bakedLight,texcoord).rgb;
 float k=coverage*fade*(1.-smoothstep(.13,.94,vP.y));
 float solar=mix(mask.r,mask.g,evening);
 float bounce=smoothstep(.02,.58,mask.b);
 key=mix(key,light*(solar*(.73+.27*sunlit)+.114*bounce),.52*k*(1.-night));
 col*=1.+.118*k*(bounce-.43);
 }
 }
 float levels=.087+.383*smoothstep(.156,.423,key)+.498*smoothstep(.548,.812,key);
 key=mix(key,levels,coverage*(1.-night)*(leaf?.34:.48));
}
