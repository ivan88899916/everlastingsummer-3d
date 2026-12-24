if(region>0.&&!emit){
 float farAir=smoothstep(9.,46.,dist);
 float vegetation=leaf||id==-18.?1.:0.;
 float floorMix=receiver*(1.-vegetation*.6);
 float isDay=1.-night-evening;
 // Anchor large shadows at the bases and distinguish lit soil from sky fill.
 result*=1.+region*floorMix*(openSky-.49)*(.28-.17*night);
 vec3 image=result;
 if(id==-5.&&vP.y>1.82&&abs(n.y)<.42&&dist<22.){
 float bark=smoothstep(1.82,3.1,vP.y)*(1.-smoothstep(13.,22.,dist));
 vec2 grain=vec2(vP.x*.69+vP.z*.54,vP.y*.073);
 float groove=grit(grain+brush*.061).r*.7+grit(grain*2.69).g*.3;
 image*=1.+bark*(.12*smoothstep(.52,.74,groove)-.27*(1.-smoothstep(.27,.474,groove)));
 }
 if(isDay>.5){
 image+=floorMix*mix(vec3(.018,.033,.046),vec3(.072,.041,.016),key)*(.56+openSky);
 image=mix(image,image*vec3(.87,.861,.91)+vec3(.019,.035,.065),vegetation*.79);
 if(site.x>0.){
 image+=vec3(.054,.033,.016)*max(.2,key)*smoothstep(.04,.53,col.r);
 if(id==-3.)image=mix(image,originalPaint*vec3(1.045,.967,.918)+vec3(.184,.143,.102),.77);
 if(id==-23.)image=mix(image,image*vec3(1.12,.968,.85),.69);
 if(vegetation>.0)image*=vec3(.89,.91,.975);
 image=mix(image,vec3(.47,.76,.94),farAir*(.23+.15*vegetation));
 }
 if(site.y>0.){
 float wing=smoothstep(266.,273.,vP.x)*(1.-smoothstep(28.,37.,vP.z));
 float lawn=1.-smoothstep(.05,3.4,vP.y);
 image+=vec3(.21,.19,.105)*wing*(.3+.7*lawn);
 image+=vec3(.062,.043,.019)*lawn*(.35+.65*openSky);
 if(id==-3.)image*=.942;
 if(id==-5.&&vP.y<1.38)image+=vec3(.08,.115,.077);
 image=mix(image,vec3(.52,.78,.875),farAir*.26);
 }
 if(site.z>0.){
 image*=vec3(.94,.90,1.01);
 if(id==-17.||id==-1.){
 float track=id==-17.?1.-smoothstep(.16,.422,abs(vT.y-.5)+brush*.54):0.;
 vec3 moss=mix(vec3(.19,.32,.18),vec3(.56,.766,.33),.25+.58*key+brush*1.3);
 vec3 dust=vec3(.897,.726,.542)*(.86+.177*key+brush*.67);
 image=mix(image,mix(moss,dust,track),.66);
 }
 if(vegetation>.5)image*=vec3(.885,.956,.68);
 if(id==-23.)image*=vec3(.83,.92,.87)+vec3(.22,.195,.13)*max(0.,n.x);
 image=mix(image,vec3(.19,.463,.218),farAir*.43);
 }
 }else if(evening>.5){
 image+=floorMix*vec3(.11,.055,.018)*openSky;
 if(site.x>0.){
 float afternoon=smoothstep(.19,2.7,vP.y);
 image*=1.-.26*afternoon;
 if(id==-3.)image+=vec3(.198,.151,.094)*(.35+.74*key);
 }
 if(site.z>0.){
 image=image*vec3(.56,.78,.97)+vec3(.015,.018,.081);
 if(id==-17.)image+=vec3(.275,.279,.324)*(1.-smoothstep(.17,.451,abs(vT.y-.5)+brush*.59));
 if(leaf)image*=vec3(.73,1.23,1.01);
 }
 image=mix(image,vec3(.61,.43,.51),farAir*.22);
 }else{
 image+=vec3(.056,.091,.17)*(floorMix*openSky+.48*farAir);
 if(site.y>0.){
 vec2 d=vP.xz-vec2(263.304,28.152);
 float front=dot(d,vec2(.37092,.92866));
 float side=dot(d,vec2(.92866,-.37092));
 float edgeGlow=smoothstep(-1.4,1.45,front)*(.38+.62*abs(n.z))*(1.-smoothstep(1.45,5.8,vP.y));
 float coolRim=smoothstep(3.,7.,side)*(.5+.5*max(0.,n.x));
 image+=vec3(.215,.239,.31)*edgeGlow+vec3(.084,.115,.206)*coolRim;
 }
 if(site.z>0.){
 vec2 path=vP.xz-vec2(101.4,218.5);
 float glade=exp(-.14*dot(path,path));
 if(id==-17.)image+=vec3(.062,.133,.181)*(1.-smoothstep(.16,.461,abs(vT.y-.5)+brush*.6));
 image+=vec3(.093,.29,.385)*glade*(1.-smoothstep(.24,2.,vP.y))+vec3(.021,.082,.14)*smoothstep(6.,22.,dist);
 }
 }
 if(site.y>0.&&night>.5){
 vec2 uvStage=vP.xz-vec2(263.304,28.152);
 float side=dot(uvStage,vec2(.92866,-.37092));
 float front=dot(uvStage,vec2(.37092,.92866));
 float edgeLight=smoothstep(-4.8,6.6,side);
 if(abs(front-1.5)<.11&&vP.y<1.36&&abs(side)<7.05)image*=.616+.285*edgeLight;
 float wingLight=smoothstep(2.3,5.6,side)*smoothstep(1.28,2.27,vP.y)*(1.-smoothstep(1.15,2.16,front));
 image+=vec3(.061,.077,.155)*wingLight*edgeLight*(.61+brush);
 }
 result=mix(result,image,region);
}
// Scattered skylight in the gaps between treetops, occluded by near objects.
if(!winter&&!below&&!windowLightActive&&dist>3.){
 vec3 viewDir=-V/dist;
 float laneGlow=1.-smoothstep(5.,15.,length(cameraPosition.xz-vec2(198.,81.)));
 float pineGlow=1.-smoothstep(5.,15.,length(cameraPosition.xz-vec2(97.,225.)));
 if(laneGlow>0.&&night<.5){
 vec3 dir=normalize(vec3(-1.,.747,.469));
 float bloom=pow(max(0.,dot(viewDir,dir)),9.)*laneGlow*smoothstep(3.,21.,dist);
 result=mix(result,vec3(.877,.919,.995),bloom*(.52-.49*evening));
 }
 if(pineGlow>0.&&night>.5){
 vec3 dir=normalize(vec3(.506,.48,-.864));
 float spread=pow(max(0.,dot(viewDir,dir)),24.);
 result+=vec3(.01,.228,.423)*spread*pineGlow*smoothstep(4.5,16.,dist);
 }
}
// Restrict the length of luminous aerosol seen between a sunlit gap and
// the receiving surface. The streaks are pinned to the grove in world space.
if(evening>.5&&!winter&&!below&&!windowLightActive){
 float lane=1.-smoothstep(12.,23.,length(cameraPosition.xz-vec2(188.,79.)));
 float trail=1.-smoothstep(8.,19.,length(cameraPosition.xz-vec2(98.,221.)));
 if(lane+trail>.0){
 vec3 ray=-V/dist;
 vec3 origin=lane>0.?vec3(187.,3.96,78.):vec3(104.,4.5,216.);
 vec3 beam=normalize(lane>0.?vec3(.175,.218,1.):vec3(.83,.24,.52));
 vec3 span=normalize(cross(beam,vec3(.0,1.,.0)));
 float den=dot(ray,span);
 if(abs(den)>.14){
 float t=dot(origin-cameraPosition,span)/den;
 vec3 gap=cameraPosition+t*ray-origin;
 float h=dot(gap,cross(span,beam));
 float endFade=smoothstep(0.,5.,t)*smoothstep(.0,3.,dist-t)*(1.-smoothstep(4.,17.,abs(dot(gap,beam))));
 float stripes=.18+.53*exp(-38.*h*h)+.31*exp(-64.*(h-.42)*(h-.42))+.46*exp(-14.*(h+.83)*(h+.83));
 result+=vec3(.62,.32,.145)*stripes*endFade*(lane+trail)*exp(-.14*h*h);
 }
 }
}
