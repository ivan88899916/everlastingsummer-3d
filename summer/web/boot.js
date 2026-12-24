function showWalkError(){
 if(document.body.classList.contains('ready'))return
 document.getElementById('arrival').classList.add('failed')
 document.getElementById('opening').textContent='Не удалось открыть 3D-прогулку'
 document.getElementById('opening-error').hidden=false
 const retry=document.getElementById('reload-walk')
 retry.hidden=false
 retry.href=location.href
 retry.onclick=e=>{e.preventDefault();location.reload()}
}
window.addEventListener('error',showWalkError)
window.addEventListener('hashchange',()=>{if(/^#view=\d+/.test(location.hash))location.reload()})
// Start the largest downloads while Chrome is parsing the scene. The total
// uses the actual bytes in this build, even if the host omits Content-Length.
const walkTransfers=/*textures*/[]
const walkProgress=document.getElementById('opening-bar')
const walkTotal=walkTransfers.reduce((sum,row)=>sum+row[2],0)
const walkLoaded=walkTransfers.map(()=>0)
function trackWalkTransfer(i,received){
 if(document.getElementById('arrival').classList.contains('failed'))return
 walkLoaded[i]=Math.min(received,walkTransfers[i][2])
 const percent=Math.floor(100*walkLoaded.reduce((n,m)=>n+m,0)/walkTotal)
 walkProgress.value=percent
 document.getElementById('opening').textContent=percent===100?'Собираем лагерь…':'Загружаем «Совёнок» · '+percent+'%'
}
let walkImages=Promise.all(walkTransfers.map(([key,url,bytes],i)=>new Promise(resolve=>{
 const req=new XMLHttpRequest()
 req.open('GET',url)
 req.responseType='blob'
 req.onprogress=e=>trackWalkTransfer(i,e.loaded)
 // One regular image request is still possible if a proxy cuts the transfer short.
 const retry=()=>resolve([key,url])
 req.onload=()=>{
 if(req.status!==200||!req.response?.size){retry();return}
 trackWalkTransfer(i,bytes)
 resolve([key,URL.createObjectURL(req.response)])
 }
 req.onabort=req.onerror=req.ontimeout=retry
 req.timeout=110000
 req.send()
})))
async function loadWebArtwork(art){
 Object.assign(art,Object.fromEntries(await walkImages))
 walkImages=null
}
