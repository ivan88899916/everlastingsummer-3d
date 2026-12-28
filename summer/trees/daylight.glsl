if(summerCanopy){
 // Use the painted value as well as the cast shadow. A single branch
 // contains sunlit tips and shaded needles even under uniform lighting.
 float peak=max(result.r,max(result.g,result.b));
 float pine=float(id>=68.&&id<71.);
 float shade=1.-smoothstep(.28,.83,peak)*smoothstep(.08,.65,key);
 vec3 sunTint=mix(vec3(.87,.91,.99),vec3(.78,.85,1.),pine);
 vec3 skyTint=mix(vec3(.78,.88,1.08),vec3(.71,.83,1.09),pine);
 vec3 graded=result*mix(sunTint,skyTint,shade);
 // Compress only the shoulder, retaining differences between bright leaves.
 float excess=max(0.,peak-.79);
 graded*=1.-.62*excess/(peak+.18);
 // The stage is already shaded. Use its existing world-space lightmap mask.
 result=mix(graded,result*vec3(1.,1.035,1.07),site.y*.9);
}
