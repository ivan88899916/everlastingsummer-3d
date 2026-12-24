import {plazaLayout} from './plaza-kit.mjs'
import {read} from '../environment/scene.mjs'
import fs from 'node:fs'

// Layout and traversable surfaces use the same local coordinates as the map.
export function square(change,offline){
 plazaLayout(change)
 // The hedge beside the clinic stays behind the bend of the footpath.
 change('walk(0,0,10.41,9.51,.095)','local(.52,-3.44,.066,()=>walk(0,0,11.19,9.49,.073))')
 change('walk(0,-3.7,1.58,1.24,.207)','walk(-.46,-6.8,1.58,1.24,.207)')
 change('if(abs(u)<5.7&&abs(v)<5.24)return false',`const dx=u-.52,dz=v+3.44
 if(abs(dx*.997823-dz*.065952)<5.76&&abs(dx*.065952+dz*.997823)<4.92)return false`)
 change('z+.186*sin(i*.28+o*.29+x)','z+.186*min(i*.32,1)*sin(i*.28+o*.29+x)')
 change('face(p(j,0),p(j,1),p(j+1,1),p(j+1,0),color,-10)',`const u=j/18,v=(j+1)/18
 face(p(j,0),p(j,1),p(j+1,1),p(j+1,0),color,-10,[u,0,u,1,v,1,v,0])`)
 change('obstacle(i*3.4,-2.64,.129,.129)','obstacle(1.31+i*4.18,-5.89,.172,.172)')
 change('box(0,.344,0,.64,.69,.637,0xa2543d,-4)','solid(0,.344,0,.64,.69,.637,0xa2543d,-4)')
 change('box(0,.13,-3.7,1.58,.12,1.24,ink)',`local(-.46,-6.8,0,()=>{
 box(0,.13,0,1.58,.12,1.24,ink)
 for(const s of [-1,1]){
  box(s*.783,.191,0,.068,.049,1.269,0x967457)
  box(0,.191,s*.603,1.577,.049,.06,0x967457)
 }`)
 change('box(0,.198,-4.26+i*.1,1.56,.036,.039,iron)','box(0,.198,-.56+i*.1,1.56,.036,.039,iron)')
 change("link(0,-3.7,'Спуститься под площадь','Решётка под площадью')",`link(0,0,'Спуститься под площадь','Решётка под площадью',1.96)
 })`)
 // Walk up to the grate facing back toward the statue. This also changes
 // the guide's surface arrival, not just the shortcut on the map.
 change('"4":[1.286,-5.12,-0.118,-3.23,-0.423]', '"4":[0.46,-8.15,-0.46,-6.8,-0.59]')
 change("spot('За памятником',1.355,-5.103,0,-3.136,-.462", "spot('За памятником',.46,-8.15,-.46,-6.8,-.59")
 change('"3":[-2.655,6.93,-0.12,0,0.271]', '"3":[-2.655,6.93,0.405,-3.43,0.224]')
 // Keep the existing stage of the party and its collision boxes in one frame.
 change('local(0,3.476,.017,()=>{','local(.38,2.86,.017,()=>{')
 // Make space for the foreground benches and keep the loudspeaker attached.
 change('if(i%2===0)lamp(s*9.69,z-.87,4.27)','if(i%2===0)lamp(s*(i===0?10.45:9.69),z-.87,4.27)')
 change('if(j===1)continue\n local(x,z,0,()=>{','if(j===1)continue\n local(x,j===0?(s<0?.34:1.91):z,0,()=>{')
 change('if(i!==0)lamp(0,0)','if(i!==0)lamp(i===3?1.76:0,0)')
 // Shrubs are omitted together with their solids. Run their original generator
 // with the original RNG so the rest of the park does not change position.
 change('function understory(x,z,a,r,depth,h,tint,solid=true){',read('locations/square-garden.js')+'\nfunction beltPlant(x,z,a,r,depth,h,tint,solid=true){')
 change('function shrub(x,z,w=1.8,h=1.5,tex=1,y=0){',`function shrub(x,z,...params){
 if(!layer&&plazaGrassland(x,z))return consumeBush(()=>lowShrub(x,z,...params))
 lowShrub(x,z,...params)
 }
 function lowShrub(x,z,w=1.8,h=1.5,tex=1,y=0){`)
 change('crown(x,groundHere(x,z)+(h+lift)*k,z,r*sqrt(k),r*.83*k,tex,glow)',`
 const raised=plazaGrassland(x,z)
 crown(x,groundHere(x,z)+(h+lift)*k+(raised?1.74+.44*sin(.47*u+.31*v):0),z,r*sqrt(k)*(raised?.85:1),r*.83*k,tex,glow)`)
 change('function grass(x,z,size=1,flower=false,y=0){',`function grass(x,z,size=1,flower=false,y=0){
 if(!layer&&size>.46&&plazaGrassland(x,z))size=.46`)
 change("named('Парк',campGardens)","named('Парк',campGardens)\n onPlaza(()=>dress(217221,squareMeadow,0))\n dress(93319,cabinBranches,0)")
 // Limit only the skyline behind the flags. Leave courtyard trees at their
 // original bases, including their original collision radii.
 change('const site=shoreTree?0:pineSite(p[0],p[2])',`
 const [sx,sz]=plazaFrame(p[0],p[2])
 const broad=!layer&&!shoreTree&&!kind&&abs(abs(sx)-12.62)<1.53&&sz>-5.8&&sz<25
 const site=broad?0:shoreTree?0:pineSite(p[0],p[2])
 if(broad){squareLinden(p[0],p[2],r);skipCrown=true}
 if(!layer&&sz< -7.4&&sz> -63.){
  const depth=18.37-sz,angle=abs((sx+2.44)/depth-.112)
  const ceiling=4.22+.085*depth
  const t=(1-easeBank((angle-.116)/.37))*easeBank((-sz-7.4)/9)
  high=mix(high,min(high,ceiling),t)
 }`)
 // Replace the old two-dimensional overlapping canopy strips over the benches.
 change('const x=s*11.55,z=-3+j*7.46', 'const x=s*11.55,z=-3+j*7.46\n const oldSkip=skipCrown;skipCrown=true')
 change('crown(...p,R(2.59,3.59),R(1.71,2.44),k?2:3,.794)\n }','crown(...p,R(2.59,3.59),R(1.71,2.44),k?2:3,.794)\n }\n skipCrown=oldSkip')
 change('z=R(3.38,4.52)','z=R(.21,1.03)')
 // Let short grasses through on the lawn only. Keep cards clear of both
 // the pavement and the grate, even on the rotated rear edge.
 change('clearPromenade(P,v)',`let lawn=false
 if(m===7||m===15){
  const [x,z]=plazaFrame((P[v]+P[v+6])*.5,(P[v+2]+P[v+8])*.5)
  const dx=x-.52,dz=z+3.44
  lawn=abs(dx*.997823-dz*.065952)<5.43&&abs(dx*.065952+dz*.997823)<4.58
  if(abs(x+.46)<1.16&&abs(z+6.8)<1.03){
   for(let k=v;k<v+12;k+=3)P[k+1]=min(P[k+1],.068)
   lawn=true
  }
 }
 if(!lawn)clearPromenade(P,v)`)
 if(offline)return
 change("onFootpath(x,z)||hypot(x-225,z-110)<18?'path':'grass'","onFootpath(x,z)?'path':'grass'")
 change('if(cell==-10.)vP.z+=.064*sin','if(cell==-10.)vP.z+=.064*smoothstep(0.,.18,uv.x)*sin')
 change('float lateral=abs(abs(p.x)-9.761)','float lateral=abs(abs(p.x)-mix(10.45,9.69,smoothstep(1.,6.,p.y)))')
 change('float stone=1.-smoothstep(.62,1.37,length(p));','float stone=1.-smoothstep(1.16,1.87,length(p-vec2(.405,-3.43)));')
 change('if(id==0.||id==-6.)result+=stone','if(id==0.||id==-6.||id==-31.)result+=stone')
 change('abs(p.x)<3.427&&p.y>2.651&&p.y<5.11','abs(p.x-.38)<3.427&&p.y>2.06&&p.y<4.54')
 const cloud=fs.readFileSync('assets/textures/square-sky.webp').toString('base64')
 change("set('sprig',sprig)",`set('sprig',sprig)
 set('plazaSky',await loader.loadAsync('data:image/webp;base64,${cloud}'))`)
 change('uniform sampler2D clouds,sunsetArt,nightArt,roadSky,lakeSky;','uniform sampler2D clouds,sunsetArt,nightArt,roadSky,lakeSky,plazaSky;')
 change('if(epilogue)c=distantCity(c,v);',`
 if(!winter&&night<.5&&evening<.5&&v.z<-.2){
  float fade=1.-smoothstep(17.,42.,length(cameraPosition.xz-vec2(220.43,113.71)));
  vec2 front=vec2(.243239,-.969966);
  float fwd=dot(v.xz,front),den=.98739*fwd+.15833*v.y;
  if(fade>0.&&den>.25){
   vec2 pos=vec2(.5+.50543*dot(v.xz,vec2(.969966,.243239))/den,
                 .5-.8984*(.98739*v.y-.15833*fwd)/den);
   fade*=smoothstep(-.18,-.025,pos.y)*(1.-smoothstep(.5,.638,pos.y));
   float reach=length((pos-vec2(.5,.236))*vec2(1.,.526));
   fade*=1.-smoothstep(.188,.397,reach);
   c=mix(c,texture2D(plazaSky,(pos-vec2(.1,.66))/vec2(.80,-.86)).rgb,fade);
  }
 }
 if(epilogue)c=distantCity(c,v);`)
 change(' gl_FragColor=vec4(result,1.);',read('locations/square.glsl')+'\n gl_FragColor=vec4(result,1.);')
}
