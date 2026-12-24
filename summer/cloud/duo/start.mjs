import {execFile} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {homeInterface,serveDuo} from './server.mjs'

const session=new URL('../duo-session.txt',import.meta.url)
function current(){
 try{return readFileSync(session,'utf8').trim()}catch{return ''}
}
if(process.argv.includes('--stop')){
 writeFileSync(session,'')
 process.exit(0)
}
const ip=homeInterface(process.env.CAMP_IP).address
const port=Number(process.env.CAMP_PORT||3410)
let game,url
try{
 game=await serveDuo({ip,port})
 url=game.url
 writeFileSync(session,url)
 // A desktop shortcut can stop a background room without killing unrelated Node processes.
 const timer=setInterval(()=>{
  if(current()!==url){clearInterval(timer);game.close()}
 },1000)
 process.once('SIGINT',()=>{
  clearInterval(timer)
  if(current()===url)writeFileSync(session,'')
  game.close()
 })
}catch(err){
 if(err.code!=='EADDRINUSE')throw err
 url=current()
 const prefix='http://'+ip+':'+port+'/'
 if(!url.startsWith(prefix)||!/^\w{32}\/$/.test(url.slice(prefix.length))||
   !(await fetch(url+'invite.svg',{redirect:'error',signal:AbortSignal.timeout(1500)})).ok)
  throw Error('Порт занят. Задайте другой CAMP_PORT.')
}
console.log('\nСовёнок · прогулка вдвоём\n')
if(ip==='127.0.0.1')console.log('Домашняя сеть не найдена. Доступ только с этого компьютера.')
console.log('Откройте на двух устройствах в одной сети:\n\n'+url)
if(game)console.log('\nОставьте окно открытым. Остановка — Ctrl+C.')
if(process.argv.includes('--open')&&process.platform==='win32')
 execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],err=>{if(err)console.log('Откройте ссылку вручную.')})
