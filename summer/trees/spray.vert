if(cell>=65.){
 vec2 corner=(uv*2.-1.)*abs(normal.xy)*5.;
 vec3 anchor=position-vec3(corner,corner.x*(1.-2.*uv.y));
 if(normal.x<0.)vT.x=1.-uv.x;
 // A branch faces the observer, not the centre of the screen. Project
 // the camera's right axis onto that plane for a stable view underneath.
 vec3 eye=normalize(cameraPosition-anchor+vec3(0.,.00001,0.));
 vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
 if(abs(dot(right,eye))>.999)right=vec3(0.,1.,0.);
 right=normalize(right-eye*dot(right,eye));
 vec3 up=cross(eye,right);
 float phase=dot(anchor.xz,vec2(.41,.26));
 float wave=sin(clock*1.18-phase);
 float flick=sin(clock*2.37+anchor.y+phase*2.+normal.z);
 float angle=normal.z*.34+.022*wave+.014*flick;
 vec2 offset=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*corner;
 vP=anchor+right*offset.x+up*offset.y;
 vP.xz+=(vec2(.052,.028)*wave+vec2(.028,-.018)*flick*uv.y)*(cell>=71.?.42:1.);
 vN=normalize(eye+.34*(right*(uv.x-.5)+up*(uv.y-.5)));
}
