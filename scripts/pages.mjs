import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {rmSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = file => readFileSync(file, 'utf8')
const out = 'dist/pages/'
const template = read('summer/index.html')
const game = read('summer/Sovyonok.html')
const [head, tail] = template.split('/*bundle*/')
assert.ok(tail && game.startsWith(head) && game.endsWith(tail), 'Unexpected standalone template')
const bundle = game.slice(head.length, -tail.length)
for (const marker of ['data:audio/ogg;base64,', 'data:image/webp;base64,', 'lookId']) {
  assert.ok(bundle.includes(marker), 'Incomplete game bundle: '+marker)
}
const revision = createHash('sha256').update(bundle).digest('hex').slice(0,16)
const navigation = `<nav aria-label="Режимы игры" style="display:flex;flex-wrap:wrap;gap:8px 14px;margin:4px 20px 12px;font-size:14px;pointer-events:auto">
<a href="https://play.sovyonok3d.workers.dev/">Играть онлайн</a>
<a href="./Square.html">Площадь</a>
<a href="https://github.com/ivan88899916/everlastingsummer-3d/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener">Помочь проекту</a>
<a href="./credits.txt" target="_blank" rel="noopener">Авторы</a>
</nav>`
const index = template
  .replace('<ul class="controls-list">', navigation+'<ul class="controls-list">')
  .replace('<script>/*bundle*/</script>', `<script src="./game.js?v=${revision}" onerror="document.body.classList.add('ready');document.getElementById('walk-stage').textContent='Ошибка загрузки игры. Обновите страницу.'"></script>`)
  .replace('<div class="hud-top-left">','<div class="hud-top-left"><a class="online-link" href="https://play.sovyonok3d.workers.dev/">Онлайн ↗</a>')
  .replace('</style>', '.online-link{order:3;pointer-events:auto;text-decoration:none;font:600 14px/40px "Segoe UI",sans-serif;padding:0 14px;border-radius:22px;color:#ffdf9c;background:#112d45eb}.online-link:hover{color:white}@media(pointer:coarse),(max-width:620px){.online-link{position:absolute;top:51px;left:0;white-space:nowrap}}</style>')
  .replace('</head>', '<link rel="icon" href="data:,"></head>')
assert.ok(index.includes(navigation) && index.includes('./game.js?v='))
const credits = ['CREDITS.md','LICENSE','THREE-LICENSE.txt','summer/assets/fonts/Onest-LICENSE.txt','summer/assets/fonts/Marck-LICENSE.txt'].map(read).join('\n')
const files = {
  'index.html': index,
  'game.js': bundle,
  'Square.html': read('summer/Square.html').replaceAll('Sovyonok.html#', './?square#'),
  'credits.txt': credits
}
mkdirSync(out, {recursive:true})
// Remove stale generated pages on incremental local builds.
for (const name of ['Characters.html','Atelier.html']) rmSync(out+name,{force:true})
assert.doesNotMatch(bundle, /actor-skip|plaza-names|data-actor/)
for (const [name,contents] of Object.entries(files)) {
  assert.ok(contents.length && !contents.includes('/*bundle*/'), name)
  writeFileSync(out+name, contents)
}
assert.deepEqual(readdirSync(out).sort(), Object.keys(files).sort())
console.log('GitHub Pages:', revision, Object.keys(files).join(', '))
