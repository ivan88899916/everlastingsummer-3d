// Six lightmaps share a sampler. Coordinates are fixed in the camp, never camera-relative.
/*ZONES*/
vec3 rangeXZ=vec3(max(abs(zone0.x),abs(zone0.y)),max(abs(zone1.x),abs(zone1.y)),max(abs(zone2.x),abs(zone2.y)));
vec3 extraRange=vec3(max(abs(zone3.x),abs(zone3.y)),max(abs(zone4.x),abs(zone4.y)),max(abs(zone5.x),abs(zone5.y)));
vec3 site=1.-smoothstep(vec3(.32),vec3(.48),rangeXZ);
// Cross the narrow overlap of the lane and sinks in open shade.
site.x*=1.-smoothstep(87.,90.,vP.z);
vec3 nextSite=1.-smoothstep(vec3(.31),vec3(.477),extraRange);
nextSite.y*=smoothstep(90.,93.,vP.z);
float region=(!winter&&!below&&!indoor&&id!=-8.)?dot(site+nextSite,vec3(1.)):0.;
float key=sunlit*light;
float openSky=0.;
float receiver=0.;
if(region>0.){
 // Static floor + moving detail (doors and wind) from the original shadow map.
 float bank=nextSite.x>0.&&id==-1.?1.55:0.;
 if(vP.y<.95+bank){
 vec2 tile=site.x>0.?zone0:site.y>0.?zone1:site.z>0.?zone2:nextSite.x>0.?zone3:nextSite.y>0.?zone4:zone5;
 float row=site.x>0.?0.:site.y>0.?1.:site.z>0.?2.:nextSite.x>0.?3.:nextSite.y>0.?4.:5.;
 vec2 tc=vec2(.5+tile.x,(.5+tile.y+row)/6.);
 vec3 baked=texture2D(bakedLight,tc).rgb;
 openSky=smoothstep(.03,.73,baked.b);
 receiver=(1.-smoothstep(.12,.94,vP.y-bank))*(leaf?.35:1.);
 float sunMask=mix(baked.r,baked.g,evening);
 float moving=mix(.72,1.,smoothstep(.05,.77,sunlit));
 float direct=sunMask*moving*light;
 key=mix(key,direct,region*receiver*.73*(1.-night));
 }
 float bands=.105+.345*smoothstep(.16,.39,key)+.54*smoothstep(.54,.79,key);
 key=mix(key,bands,.69*region*(1.-night));
}
