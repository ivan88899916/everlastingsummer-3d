// Positions are in the same metre frame as square(). Evaluate the timetable
// directly so late arrivals and visits after a long pause need no replay.
function plazaProgramme(){
 const people=['Лёша','Нина','Вера','Гриша','Денис','Катя'].map((name,i)=>({
  name,i,side:i%2?1:-1,scale:[1.02,.965,.955,1,.99,.94][i],
  seated:i===2||i===3,phase:0,step:0,turn:0,reach:0,lift:0
 }))
 const toWorld=(u,v)=>[plaza.m*S+u*plaza.c+v*plaza.s,plaza.n*S+v*plaza.c-u*plaza.s]
 const [bx,bz]=toWorld(-10,6.4)
 const distance=b=>(b.x-bx)**2+(b.z-bz)**2
 const bench=campBenches.reduce((a,b)=>distance(a)<distance(b)?a:b)
 const ball={}
 const conversations=[
  [
   ['Слышишь? Опять репетируют.','К вечеру выучим наизусть.'],
   ['На лодочной ещё есть вёсла?','Два. Оба левых.'],
   ['Ты костёр рисовал на стенгазете?','Вообще-то это восход.'],
   ['Пройдём через аллею?','Там сейчас так пахнет липой!'],
   ['А кто сегодня дежурный?','Мы с тобой. Бежим?'],
   ['После ужина идём на пирс?','Если выдадут фонарик.'],
   ['Смотри, туча как пароход!','А вон там за ней буксир.']
  ],
  [
   ['Это наш домик?','Да. А это мы проспали линейку.'],
   ['Не шевелись, я тень обведу.','Моя тень уже ушла обедать.'],
   ['Здесь оставим место для фото.','Только подпишем всех сразу.'],
   ['У тебя синий остался?','Держи. А мне бы зелёный.'],
   ['Нарисую ещё автобус.','До отъезда же целая вечность!'],
   ['У Генды такой серьёзный вид.','А ты добавь ему воробья.'],
   ['А это что за огонёк?','У старого корпуса. Я сам видел.']
  ],
  [
   ['Только не на клумбу!','На этот раз поймаю.'],
   ['До скольки играем?','До горна!'],
   ['Теперь повыше!','Смотри за мячом.'],
   ['Счёт помнишь?','После семи я сбилась.'],
   ['Руки ковшиком!','Может, ты ещё и тренер?']
  ]
 ]
 const night=[['Смотри, вон ещё одна!','Скорей загадывай.'],['За старым корпусом был свет.','Там же нет электричества…'],['Слышишь шаги?','Это шишки с лип падают.','С лип?']]
 const disco=[['Знаешь, что поставят дальше?','Лишь бы не опять вальс!'],['Раз, два, поворот!','Я всё время путаю ноги.'],['Кажется, пошёл дождь.','Это с деревьев. Танцуем!']]
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 function place(p,u,v,yaw){
  ;[p.x,p.z]=toWorld(u,v)
  // The decorative slab in land.js sits 64 mm above the navigation plane.
  p.y=.064
  p.yaw=plaza.a+yaw
 }
 // Three stretches per circuit. Ramp speed at both ends of each stretch.
 function walk(t,dance){
  const leg=floor(t/12.5),s=t-leg*12.5,elapsed=min(s,7),r=.6
  const ramp=x=>x*x/(2*r)
  const progress=elapsed<r?ramp(elapsed):elapsed>7-r?7-r-ramp(7-elapsed):elapsed-r/2
  const a=TAU/3*((leg%3)+progress/(7-r))
  for(let i=0;i<2;i++){
   const p=people[i],side=p.side,ru=3.98+.52*side,rv=2.97+.52*side
   p.step=min(1,elapsed/r,(7-elapsed)/r)
   p.turn=ease((s-6.6)/1.05)*ease((12.5-s)/1.06)
   // Approximate arc length along each lane, in strides. Shorter actors
   // take more steps over the same path. Carry distance across circuits.
   const angle=a+TAU*floor(leg/3),radius=(ru+rv)*.5,e=(ru-rv)/(ru+rv)
   const metres=radius*((1+e*e/4)*angle-e*.5*sin(2*a)-e*e/16*sin(4*a))
   p.phase=TAU*metres/((i===1?1.18:1.068)*p.scale)+i*1.2
   const yaw=atan2(ru*sin(a),rv*cos(a))+side*1.44*p.turn
   place(p,-.75-ru*cos(a),9.24+rv*sin(a),yaw)
   p.dance=dance?p.turn:0
   p.action=p.step>.02?'walk':dance?'dance':'talk'
  }
 }
 function seats(t){
  for(let i=2;i<=3;i++){
   const p=people[i],u=p.side*.435
   p.x=bench.x+u*bench.c+bench.s*.149
   p.z=bench.z-u*bench.s+bench.c*.149
   p.y=bench.base
   p.yaw=atan2(bench.s,bench.c)-p.side*(.21+i*.075)
   p.action=i===2?'album':'sit'
   p.turn=.5+.5*sin(t*.67+i)
  }
 }
 // Both sets of hands and the flight of the ball use the same release points.
 // Each pass has a wind-up, a ballistic arc, a catch and time to recover.
 function game(t,dance){
  const pass=floor(t/2.7),s=t-pass*2.7,from=4+pass%2,to=9-from
  const flight=1.08+.12*sin(pass*2.27),u=clamp((s-.64)/flight)
  for(let i=4;i<=5;i++){
   const p=people[i],a=t*1.58+i*2
   const sway=.35*sin(a*.43)+.21*sin(a)
   place(p,(i===4?5.47:5.83)+sway,i===4?4.87:9.85,0)
   p.dance=dance?1:0
   p.reach=dance?0:i===from?1-ease((s-.74)/.62):ease((u-.32)/.6)
   p.lift=p.reach*(i===from?ease((s-.19)/.45):1-ease((s-.64-flight)/.44))
   p.action=dance?'dance':i===from&&s<.64?'throw':i===to&&u>.55?'catch':'watch'
  }
  for(let i=4;i<=5;i++){
   const p=people[i],q=people[9-i]
   p.yaw=atan2(q.x-p.x,q.z-p.z)
  }
  const a=people[from],b=people[to]
  const coord=(p,angle)=>angle*.453*p.scale
  ball.x=mix(a.x+coord(a,sin(a.yaw)),b.x+coord(b,sin(b.yaw)),u)
  ball.z=mix(a.z+coord(a,cos(a.yaw)),b.z+coord(b,cos(b.yaw)),u)
  ball.y=mix(a.y+(1.049+.262*a.lift)*a.scale,b.y+(1.049+.262*b.lift)*b.scale,u)+4.905*flight*flight*u*(1-u)
  ball.spin=(pass+u)*TAU
  ball.air=u>0&&u<1
 }
 function exchange(pair,lines,index,sec){
  if(sec<0)return
  const script=lines[index%lines.length],line=floor(sec/3.55)
  if(line>=script.length||sec-line*3.55>3.24)return
  people[pair*2+((index+line)%2)].speech=script[line]
 }
 function sample(t,period,dance){
  const quiet=period===2&&!dance
  for(const p of people){
   p.active=!quiet||p.seated
   p.speech=''
   p.dance=0
  }
  ball.active=!quiet&&!dance
  seats(t)
  if(quiet)exchange(1,night,floor(t/27),t%27-2)
  else{
   walk(t,dance)
   game(t,dance)
   exchange(0,dance?disco:conversations[0],floor(t/12.5),t%12.5-5.25)
   exchange(1,conversations[1],floor(t/17),t%17-1)
   exchange(2,dance?disco:conversations[2],floor(t/21)+1,t%21-8)
  }
 }
 return {people,ball,sample}
}
