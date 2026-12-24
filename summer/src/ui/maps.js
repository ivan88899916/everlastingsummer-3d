// All map projections use the same 1100 × 619 sheet. Disconnected floors
// have their own insets, so markers and walking routes never overlap floors.
function sheetPoint(which,x,z,h=0){
 if(which===0){
 // The marker and guide share the same smooth warp back to the illustrated shoreline.
 const m=x/S,n=z/S
 // The old camp sits against the bottom of the illustrated sheet. Ease
 // the part of the path beyond the fork inwards, including the route line.
 let tail=max(n-477,0)
 let bottom=(tail-131*Math.tanh(tail/131))*easeBank((326-m)/101)
 return [m,n-coveOffset(m)*easeBank((n-376)/66)*easeBank((575-n)/86)-bottom]
 }
 if(which===1)return z>26?[112+x*8.35,88+(z-36)*8.35]:[566+x*8.35,425+z*8.35]
 return h>20?[921+(x-13.096)*24.2,309+(z-15.19)*24.2]:[367+x*6.44,288+z*8.16]
}
// The woodland pool isn't on the original drawing. This separate SVG layer
// shares the actual shoreline and route coordinates with the 3D terrain.
function pondOnMap(){
 const point=p=>sheetPoint(0,...p).map(k=>k.toFixed(1)).join(',')
 const edge=Array.from({length:65},(_,i)=>point(poolPoint(i*TAU/64)))
 document.getElementById('map-lake').setAttribute('d','M'+edge.join(' L')+' Z')
 document.getElementById('map-lake-walk').setAttribute('points',lakeTrail.map(point).join(' '))
}
function drawSheet(which){
 const dark=which===1
 const bg=dark?'#173239':'#dae7ec',fg=dark?'#efeed9':'#264b60',faint=dark?'#739599':'#7fa0b0'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="619" preserveAspectRatio="none" viewBox="0 0 1100 619"><rect width="1100" height="619" fill="'+bg+'"/>'
 function box(x,y,w,h,c,r=0,stroke='none',s=0){
 svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+s+'"/>'
 }
 function line(x,y,u,v,c,s,dash=''){
 svg+='<path d="M'+x+' '+y+' L'+u+' '+v+'" fill="none" stroke="'+c+'" stroke-width="'+s+'" stroke-dasharray="'+dash+'"/>'
 }
 function label(x,y,text,size=17,color=fg,anchor='start',weight=500){
 svg+='<text x="'+x+'" y="'+y+'" font-family="Calibri, Arial, sans-serif" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'" fill="'+color+'">'+text+'</text>'
 }
 for(let i=0;i<1100;i+=23)line(i,0,i,619,faint,.266)
 for(let j=0;j<619;j+=23)line(0,j,1100,j,faint,.266)
 if(dark){
 line(288,24,288,595,faint,1)
 label(30,45,'КАТАКОМБЫ',21,fg,'start',700)
 label(327,45,'ШАХТА',21,fg,'start',700)
 const A=(x,z)=>sheetPoint(1,x,z)
 const v=(x,z)=>A(x,z)[1]
 box(94,88,36,v(0,93)-88,'#89a5a0',2,fg,2)
 box(78,v(0,58),68,109,'#89a5a0',2,fg,2)
 for(let z of [39,72,91])line(96,v(0,z),128,v(0,z),bg,4)
 for(let z of [61,64.5,68])box(128,v(0,z)-7,10,14,'#526f72')
 for(let z of [60,62,64,66])box(82,v(0,z)-5,5,11,'#526f72')
 label(148,127,'Провал',19)
 label(162,327,'Убежище',18)
 label(145,417,'Гермодверь',17)
 label(144,540,'Под старым',17)
 label(144,561,'корпусом',17)
 for(const [col,w] of [[fg,29],['#779995',24],['#4e7172',11]]){
 for(const [i,j] of mineEdges){
 let a=mineNodes[i],b=mineNodes[j]
 line(...A(a[0]*mineSpace,a[1]*mineSpace),...A(b[0]*mineSpace,b[1]*mineSpace),col,w)
 }
 line(...A(36,-36),...A(36,-41.5),col,w)
 }
 const [vx,vy]=A(36,-41.686)
 box(vx-35,vy-34,70,68,'#799792',4,fg,2)
 label(vx+46,vy-6,'Выход',18)
 label(vx+46,vy+16,'на площадь',18)
 label(420,384,'Привал',17,fg,'middle')
 label(992,393,'Забой',17,fg,'middle')
 label(596,530,'К провалу',18)
 for(let i=1;i<=13;i++){
 let a=mineNodes[i],p=A(a[0]*mineSpace,a[1]*mineSpace)
 box(p[0]-14,p[1]-14,28,28,'#243f40',13,'#f6dfae',2)
 label(p[0],p[1]+6,String(i),18,'#fff1c5','middle',700)
 }
 line(322,576,405.5,576,fg,3);label(419,582,'10 м',17)
 label(1057,582,'Номера на развилках',17,'#c3d3cf','end')
 }else{
 label(31,48,'ЗИМНЯЯ УЛИЦА',21,fg,'start',700)
 label(774,48,'КВАРТИРА СЕМЁНА',21,fg,'start',700)
 line(737,25,737,594,faint,1)
 const A=(x,z,h=0)=>sheetPoint(2,x,z,h)
 for(let i=0;i<9;i++){
 let x=27+i*76
 box(x,81,67,60+i%3*16,'#abc3d2',3,'#7398ad',1.4)
 box(x,457+i%3*12,67,76-i%3*12,'#abc3d2',3,'#7398ad',1.4)
 }
 box(0,239,735,98,'#92aabe')
 box(0,248,735,80,'#7c94a7')
 line(0,288,723,288,'#e7e7ce',2,'16 12')
 for(let j=0;j<6;j++)box(187+j*7.69,251,3.67,74,'#f2f4ed')
 box(146,137,119,55,'#9f8485',3,'#805558',2)
 label(201,175,'Магазин',17,'#ffffff','middle')
 for(let [x,z] of [[-16,-2],[-9,-2],[-33,2],[-43,2],[13,-2],[24,2]]){
 let [u,v]=A(x,z)
 box(u-13,v-7,26,14,'#566f80',4)
 }
 box(327,292,77,23,'#e5d295',3,'#73563a',1.9)
 label(379,276,'ЛиАЗ',17,'#fff7db','middle',700)
 box(348,346,39,23,'#c88e55',2)
 label(320,401,'Остановка',18,fg,'middle')
 box(416,385,71,54,'#70939f',2,'#517584',1.8)
 box(421,384,22,26,'#bed7df',2)
 label(499,418,'Подъезд',18)
 label(57,373,'Перекрёсток',18)
 line(581,573,645.4,573,fg,3);label(658,579,'10 м',17)
 box(790,232,262,154,'#f6f1e0',4,'#678999',5)
 box(832,228,33,11,'#b38c61')
 box(889,386,68,4,'#599ed4')
 box(904,352,63,24,'#b48d65',2)
 box(841,287,23,51,'#7796ac',2)
 box(993,245,18,125,'#a18a71',2)
 box(889,265,71,69,'#dfd3ab',3)
 label(839,202,'К лифту',18,fg,'middle')
 label(919,423,'Окно',18,fg,'middle')
 label(922,512,'Девятый этаж',22,fg,'middle',700)
 label(922,542,'Из подъезда на лифте',17,fg,'middle')
 }
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg+'</svg>')
}

