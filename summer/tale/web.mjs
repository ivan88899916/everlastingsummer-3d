import {build} from 'esbuild'
import sharp from 'sharp'
import {readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {banner as license} from '../pack.mjs'

const file=name=>new URL(name,import.meta.url)
const read=name=>readFileSync(file(name),'utf8')
const playerSource=()=>['life','lunch','blocking','gait','actors','player'].map(name=>read(name+'.js')).join('\n')

function template(emit){
 const story=JSON.parse(read('story.json'))
 story.media={}
 for(const folder of ['images','music']){
  for(const name of readdirSync(file('assets/'+folder)).sort()){
   if(!/^[\w().-]+\.(?:jpg|png|ogg)$/.test(name))throw Error('Unexpected asset '+name)
   const key=folder+'/'+name
   story.media[key]=emit(key,readFileSync(file('assets/'+key)))
  }
 }
 for(const turn of Object.values(story.turns)){
  turn.url=emit(turn.url,readFileSync(file('assets/'+turn.url)))
 }
 return read('index.html').replace('/*style*/',()=>read('style.css'))
  .replace('/*story*/',()=>JSON.stringify(story).replaceAll('<','\\u003c'))
}

// The camp and the story share static assets, but never run two WebGL
// renderers or two session clients on one page.
export async function addStory({html,put,art,sounds,grove}){
 const relative=map=>Object.fromEntries(Object.entries(map).map(([k,url])=>[k,html?'.'+url:url]))
 const script=await build({banner:license,stdin:{contents:[
  'import * as T from "three";const defaultView=0;',
  'const ART='+JSON.stringify(relative(art))+',SOUNDS='+JSON.stringify(relative(sounds))+';',
  grove,playerSource()
 ].join('\n'),resolveDir:fileURLToPath(file('../'))},bundle:true,format:'iife',minify:true,write:false,target:'es2021'})
 const emit=(name,bytes)=>put('tale/'+name,bytes).replace('./tale/','./')
 const src=emit('story.js',script.outputFiles[0].contents)
 const back='<a class="camp-return" href="../">‹ В главное меню</a>'
 const page=template(emit)
  .replace('</head>','<link rel="icon" href="data:,"><meta name="robots" content="noindex"></head>')
  .replace('<div id="title">','<div id="title">'+back)
  .replace('<div id="saved"></div>','<div id="saved"></div>'+back)
  .replace('id="finish">В главное меню','id="finish">На заставку')
  .replace('</style>',`
   .camp-return{display:inline-block;padding:11px 16px;color:#fff4da;text-decoration:none;
    border:1px solid #d4ecff55;border-radius:25px;background:#0b1c36df;font:600 15px "Segoe UI",sans-serif}
   #title>.camp-return{position:absolute;left:var(--edge);top:max(20px,env(safe-area-inset-top))}
   #options>.camp-return{margin-bottom:6px;padding:9px 14px}
   .camp-return:hover,.camp-return:focus-visible{background:#244267;border-color:#ffe1a7}
   @media(max-height:460px){#title>.camp-return{top:8px;padding:7px 12px}}
  </style>`)
  .replace('<script>/*bundle*/</script>',()=>'<script src="'+src+'"></script>')
 if(!page.includes('src="'+src+'"'))throw Error('Missing Winter Tale player')
 put('tale/index.html',page)
 if(!html)return
 const cover=await sharp(fileURLToPath(file('assets/images/square_night.jpg')))
  .resize(680).webp({quality:85}).toBuffer()
 const banner=put('art/winter-tale.webp',cover)
 return html.replace('<form id="net-form">',`
  <a id="net-tale" href="./tale/">Пройти Winter Tale</a>
  <form id="net-form">`).replace('</style>',`
  #net-room #net-solo{margin-bottom:9px}
  #net-tale{display:flex;align-items:center;justify-content:flex-start;padding:0 18px;min-height:54px;
   margin-bottom:16px;border-radius:11px;color:#fff9e9;text-decoration:none;grid-column:1;
   background:linear-gradient(90deg,#0b2447 12%,#0b2447e8 45%,#0b244722 82%),url("${banner}") right -176px center/414px auto no-repeat #0b2447}
  #net-tale:hover{filter:brightness(1.18)}
  #net-tale:focus-visible{outline:3px solid #19645e;outline-offset:2px}
  #net-room:has(#net-members:not([hidden])) #net-tale{display:none}
  @media(max-height:550px) and (min-width:640px){
   #net-room #net-form{grid-row:1/6}
   #net-room #net-tale{margin-bottom:10px;min-height:44px}
   #net-room[open]:has(#net-form:not([hidden])):has(#net-members[hidden]){padding-block:min(5vh,22px)}
  }
  @media(max-height:680px) and (max-width:639px){
   #net-room #net-tale{min-height:44px;margin-bottom:10px}
   #net-room #net-heading{margin-bottom:8px}
   #net-room #net-form{padding-top:10px}
  }
 </style>`)
}
