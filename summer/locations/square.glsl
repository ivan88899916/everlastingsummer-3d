// The pools of shade stay fixed to the paving as the player walks.
 if(!below&&!winter&&!indoor&&!emit&&night+evening<.5&&abs(vP.x-226.)<49.&&abs(vP.z-96.)<64.){
  vec2 deck=mat2(.98455,-.17509,.17509,.98455)*(vP.xz-vec2(226.044,96.048));
  float side=abs(deck.x);
  float field=(1.-smoothstep(27.,38.,side))*(1.-smoothstep(16.,26.,deck.y))*smoothstep(-57.,-39.,deck.y);
  float dapple=smoothstep(.395,.57,.53*a.g+.27*b.r+.2*c.b);
  float air=smoothstep(22.,64.,dist);
  if(vP.y<.14&&side<10.33&&deck.y> -7.&&deck.y<24.&&id==-3.){
   float edgeX=abs(deck.x+.68+.047*deck.y);
   float fleck=.27*a.r+.32*b.g+.41*c.g;
   float branch=smoothstep(.31,.62,fleck+.099*sin(1.72*deck.x+deck.y));
   float shade=smoothstep(5.52,7.32,edgeX+branch*2.25+smoothstep(7.,14.,deck.y)*2.);
   // Broken shade along the two overhanging rows of lime trees.
   float spray=smoothstep(.463,.553,.63*b.g+.37*c.g);
   shade*=.79+.21*spray;
   shade=max(shade,.59*spray*smoothstep(9.8,13.8,deck.y)*smoothstep(.15,2.66,edgeX));
   float pool=deck.y+.694*branch+.396*sin(deck.x*1.729);
   shade=max(shade,.85*smoothstep(14.16,14.89,pool));
   vec3 pale=vec3(.857,.829,.781)+.28*(fleck-.5);
   vec3 cool=vec3(.233,.289,.369)+.167*(fleck-.5);
   shade=clamp(shade*(.73+.24*branch)+.16*(1.-sunlit),0.,1.);
   float t=smoothstep(-7.,-2.,deck.y)*(1.-smoothstep(18.,24.,deck.y))*(1.-smoothstep(9.85,10.33,side));
   result=mix(result,mix(pale,cool,shade),t*.781);
  }
  if(vP.y>.16&&length(deck-vec2(.405,-3.43))<1.78&&id!=57.&&id!=-31.){
   float pattern=smoothstep(.379,.609,.43*a.r+.37*b.g+.2*c.g);
   result=result*vec3(.72,.84,.893)*(.68+.32*pattern)+vec3(.02,.036,.058);
  }
  if(side>9.8&&vP.y<.8&&(grass||id==-1.||id==-30.)){
   vec3 meadow=mix(vec3(.23,.35,.239),vec3(.66,.719,.349),dapple*.74+.14*c.g);
   result=mix(result,meadow,.58*field*smoothstep(-18.,-10.,deck.y));
  }
  if(leaf&&!grass&&deck.y> -8.&&side>6.&&side<18.&&vP.y>3.){
   float canopy=smoothstep(3.,5.,vP.y)*smoothstep(-8.,-3.,deck.y)*(1.-smoothstep(14.,18.,side));
   float flecks=smoothstep(.487,.624,.44*b.g+.56*c.g);
   float bright=smoothstep(.162,.46,result.g);
   result*=1.-.114*canopy;
   result+=canopy*flecks*bright*vec3(.127,.137,.019);
  }
  if(deck.y< -7.&&vP.y>1.&&leaf){
   float trees=field*smoothstep(7.,13.,-deck.y);
   result*=mix(vec3(1.),vec3(.72,.814,.88),trees);
   result=mix(result,vec3(.232,.426,.612),.39*air*trees);
   float gap=(1.-smoothstep(4.,15.,abs(deck.x-3.71)))*smoothstep(36.,60.,dist);
   result=mix(result,vec3(.38,.627,.804),gap*.716*trees);
  }
  if(id==-5.&&side>11.&&vP.y<7.&&dist>17.){
   float tree=field*smoothstep(17.,22.,dist);
   result=mix(result,vec3(.89,.676,.375),tree*(.046+.22*dapple));
   result*=mix(vec3(1.),mix(vec3(.525,.647,.773),vec3(1.04,1.,.97),.22+.75*dapple),tree);
  }
  result=mix(result,vec3(.209,.347,.506),field*smoothstep(6.,14.,-deck.y)*air*.34);
 }
