function restoreWalkView(params){
 const map=document.querySelector('.map-board-img')
 if(map.dataset.src)document.getElementById('btn-map').addEventListener('pointerenter',()=>{
  if(!map.src)map.src=map.dataset.src
 },{once:true})
 for(const url of Object.values(ART))if(url.startsWith('blob:'))URL.revokeObjectURL(url)
 for(const id of (params.get('options')||'').slice(0,5))if(/[1-5]/.test(id))setSceneOption(+id,true)
 const spot=params.get('spot')
 if(!spot||spot.length>96||!/^-?\d+(\.\d+)?(,-?\d+(\.\d+)?){4}$/.test(spot))return
 const [x,z,foot,yaw,pitch]=spot.split(',').map(Number)
 if(abs(x)>500||abs(z)>350||abs(foot)>60||abs(pitch)>1.5||abs(yaw)>3.142)return
 const anchor=camera.position
 if(hypot(x-anchor.x,z-anchor.z)>90||abs(foot-(anchor.y-walkEyeHeight))>5)return
 const floorY=height(x,z,foot)
 if(!Number.isFinite(floorY)||abs(floorY-foot)>.24||blocked(x,z,floorY))return
 camera.position.set(x,floorY+walkEyeHeight,z)
 camera.rotation.set(pitch,yaw,0,'YXZ')
}
