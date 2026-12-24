import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {BlockList} from 'node:net'
import {WebSocketServer,WebSocket} from 'ws'
import QRCode from 'qrcode-terminal/vendor/QRCode/index.js'
import levels from 'qrcode-terminal/vendor/QRCode/QRErrorCorrectLevel.js'

const home=/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/
export function homeInterface(ip){
 const options=Object.entries(networkInterfaces()).flatMap(([name,list])=>
  list.filter(n=>n.family==='IPv4'&&n.cidr&&(
   ip?n.address===ip:!n.internal&&!/virtual|vEthernet|tap|tun|vpn|docker|vmware|loopback/i.test(name)
  )&&(home.test(n.address)||n.address==='127.0.0.1')))
 if(ip&&!options.length)throw Error('Адрес недоступен в локальной сети: '+ip)
 return options.find(n=>n.address.startsWith('192.168.'))||options[0]||homeInterface('127.0.0.1')
}

function qrImage(url){
 const code=new QRCode(-1,levels.M)
 code.addData(url);code.make()
 const size=code.moduleCount+8
 let path=''
 code.modules.forEach((row,y)=>row.forEach((on,x)=>{if(on)path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}))
 return Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+path+'" fill="#102f40"/></svg>')
}

const mime={html:'text/html; charset=utf-8',js:'text/javascript',jpg:'image/jpeg',webp:'image/webp',png:'image/png',ogg:'audio/ogg',svg:'image/svg+xml',txt:'text/plain'}

// Only relay bounded pose data. Movement and collisions remain local.
function pose(data){
 let p
 try{p=JSON.parse(data)}catch{return}
 if(!p||typeof p!=='object')return
 const {x,y,z,yaw,layer,jump,boat}=p
 if(![x,y,z,yaw].every(Number.isFinite)||Math.abs(x)>2000||Math.abs(z)>2000||
    Math.abs(y)>100||Math.abs(yaw)>3.15||![0,1,2].includes(layer)||
    !Number.isSafeInteger(jump)||typeof boat!=='boolean')return
 return {x,y,z,yaw,layer,jump,boat}
}

export async function serveDuo({ip='127.0.0.1',port=0}={}){
 const nic=homeInterface(ip),subnet=new BlockList()
 const mask=nic.netmask.split('.').map(Number)
 const network=ip.split('.').map((v,i)=>v&mask[i]).join('.')
 subnet.addSubnet(network,+nic.cidr.split('/')[1])
 const prefix='/'+randomBytes(16).toString('hex')+'/'
 const files=new Map()
 const manifest=JSON.parse(readFileSync(new URL('../duo-files.json',import.meta.url)))
 for(const name of Object.keys(manifest))files.set(name,readFileSync(new URL('../duo-dist/'+name,import.meta.url)))
 const peers=new Set(),wss=new WebSocketServer({noServer:true,maxPayload:512,perMessageDeflate:false})
 let origin
 const allowed=req=>req.headers.host===origin.slice(7)&&subnet.check(req.socket.remoteAddress)&&
  (ip==='127.0.0.1'||home.test(req.socket.remoteAddress))&&req.url.startsWith(prefix)
 const server=createServer((req,res)=>{
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Frame-Options','DENY')
  if(!allowed(req)||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end()
  const name=req.url.split('?')[0].slice(prefix.length)||'index.html',bytes=files.get(name)
  if(!bytes)return res.writeHead(404).end()
  res.setHeader('Content-Type',mime[name.split('.').pop()]||'application/octet-stream')
  res.setHeader('Content-Length',bytes.length)
  res.end(bytes)
 })
 server.on('upgrade',(req,socket,head)=>{
  if(!allowed(req)||req.headers.origin!==origin||req.url!==prefix+'sync')return socket.destroy()
  wss.handleUpgrade(req,socket,head,ws=>{
   ws.on('error',()=>ws.terminate())
   if(peers.size>=2)return ws.close(4002,'full')
   const other=[...peers][0]
   ws.slot=other?.slot===1?2:1
   ws.alive=true
   peers.add(ws)
   ws.send(JSON.stringify({type:'hello',slot:ws.slot,joining:!!other,other:other?.last||null}))
   let count=0,since=Date.now()
   ws.on('pong',()=>{ws.alive=true})
   ws.on('message',(data,binary)=>{
    if(Date.now()-since>=1000){count=0;since=Date.now()}
    const p=!binary&&pose(data)
    if(!p||++count>40)return ws.close(1008,'invalid pose')
    ws.last=p
    for(const peer of peers)if(peer!==ws&&peer.readyState===WebSocket.OPEN&&peer.bufferedAmount<8192)
     peer.send(JSON.stringify({type:'pose',pose:p}))
   })
   ws.on('close',()=>{
    peers.delete(ws)
    for(const peer of peers)if(peer.readyState===WebSocket.OPEN)peer.send('{"type":"left"}')
   })
  })
 })
 await new Promise((resolve,reject)=>server.once('error',reject).listen(port,ip,resolve))
 origin='http://'+ip+':'+server.address().port
 const url=origin+prefix
 files.set('invite.svg',qrImage(url))
 const pulse=setInterval(()=>{
  for(const ws of peers){
   if(!ws.alive){ws.terminate();continue}
   ws.alive=false;ws.ping()
  }
 },10000)
 return {url,close(){
  clearInterval(pulse)
  for(const ws of wss.clients)ws.terminate()
  wss.close()
  server.closeAllConnections()
  return new Promise(resolve=>server.close(resolve))
 }}
}
