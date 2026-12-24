// The three plots at the fork line up with the axis of the path in ext_houses_day.
// Keep all porches and their walkable stairs in the same transform as the cabin.
export function alley(change){
 change('local(-9.177,4.66,H-.037,()=>cabin(id))','local(-9.49,3.156,H+.55,()=>cabin(id))')
 change('if(n>=32){\n reserveWalk','if(n>=32||n===1||n===2){\n reserveWalk')
 change('win=front?(mt?.789:dv?-.798:null)','win=front?(mt?.789:dv?-.798:n===1?-1.38:null)')
 change('else cabin(id,({17:1','else if(id===2){\n clear(0,-2.075,7.17,8.55)\n local(-.93,.42,-.318,()=>cabin(id))\n }\n else cabin(id,({17:1')
 change('else if(n===2)clear(0,-d/2+.5,7.17,d+3.4)\n ','')
 change('local(-41.82,-14.82,-.025,()=>cabin(32))','local(-41.27,-15.69,-.194,()=>cabin(32))')
 change('[-38.933,-17.877,2.609]','[-39.573,-22.02,1.84]')
 change('[-37.887,-14.199,.877]','[-37.489,-14.528,.867]')
 change('[-39.824,-18.673,2.615]','[-39.824,-21.589,1.417]')
 change('local(-51.72,-6.03,PI-.04,()=>cabin(33))','local(-50.34,-3.402,H-.167,()=>cabin(33))')
 change('local(-55.45,2.53,H+.29,()=>cabin(34))','local(-53.95,2.64,H-.127,()=>cabin(34))')
 change("spot('Аллея домиков',-29.26,-9.97,-53.4,-12.14,.179","spot('Аллея домиков',-29.13,-9.58,-53.4,-11.82,.245")
 change("bench(-34.35,-8.32,PI,2.192)","bench(-37.06,-7.87,PI-.21,2.192)")
 change("if(i%2===0)bench(1.47,0);lamp(0,0)","if(i%2===0)bench(1.47,0);if(i!==0)lamp(0,0)")
 change('face(...p,c,-2)\n let surf','face(...p,front&&(n===1||n===2||n>=32)?tone(c,.61):c,-2)\n let surf')
 change('stair(door,.23,1.385,h,3,.276,0xb97f4d)','const deepSteps=n===2||n===32\n stair(door,.23,1.385,h,deepSteps?4:3,deepSteps?.427:.276,0xb97f4d)')
 change('door+s*.668,.068,1.15','door+s*.668,.068,deepSteps?1.997:1.15')
 change('tree(-4.545,-3.97,1,i===4?.241:.983)','tree(i===0?-6.58:i===1?-5.784:-4.545,i===1?-4.82:-3.97,1,i===4?.241:.983)')
 change('tree(i===0?-5.653:-3.778,4.357,1,.938)','tree(i===0?-6.349:-3.778,4.357,1,.938)')

 // Connect the wash path across the front of 1 to the next residential lane.
 // A few millimetres clear of the other strips at their intersections.
 change('function gardenPath(points,w=2.93,tint=0xcda369,material=-17){','function gardenPath(points,w=2.93,tint=0xcda369,material=-17,rise=0){')
 change('groundHere(X,Z)+.039,Z','groundHere(X,Z)+.039+rise,Z')
 change('function roundedLane(knots,w=2.68,col=0xcba267,m=-17){','function roundedLane(knots,w=2.68,col=0xcba267,m=-17,rise=0){')
 change('gardenPath(curve,w,col,m)','gardenPath(curve,w,col,m,rise)')
 change('let half=w*(material===-17?.742:.5)','const width=typeof w==="function"?w(u):w\n let half=width*(material===-17?.742:.5)')
 change('reserveWalk(rect(0,0,w+.144,d+.129))','reserveWalk(rect(0,0,width+.144,d+.129))')
 change('21.643,-9.49]],3.115,0xe9c99d,-3)','21.643,-9.49]],x=>3.115+1.63*clamp((-x-21)/5),0xe9c99d,-3)')
 change('side*1.59\n return [x,groundHere','side*2.403\n return [x,groundHere')
 change('roundedLane([[-47.284,-10.117],[-49.451,-10.196],[-52.515,-10.579]],1.922,0xe7cd95,-3)',`roundedLane([[-47.284,-10.245],[-49.451,-10.49],[-52.54,-12.825]],2.31,0xe7cd95,-3,.005)
 roundedLane([[-46.31,.56],[-46.916,-5.19],[-46.993,-10.24],[-47.41,-15.91],[-47.257,-20.17],[-45.793,-24.83],[-43.49,-27.55]],2.482,0xe9c99d,-3,.012)`)
}
