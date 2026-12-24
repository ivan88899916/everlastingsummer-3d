import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = file => readFileSync(file, 'utf8')
const out = 'dist/pages/'
const template = read('summer/index.html')
const game = read('summer/Sovyonok.html')
const [head, tail] = template.split('/*bundle*/')
assert.ok(tail && game.startsWith(head) && game.endsWith(tail), 'Unexpected standalone template')
const bundle = game.slice(head.length, -tail.length)
for (const marker of ['data:audio/ogg;base64,', 'plaza-names', 'actor-skip', 'casting']) {
  assert.ok(bundle.includes(marker), 'Incomplete game bundle: '+marker)
}
const revision = createHash('sha256').update(bundle).digest('hex').slice(0,16)
const navigation = `<nav aria-label="Режимы игры" style="display:flex;flex-wrap:wrap;gap:8px 14px;margin:4px 20px 12px;font-size:14px;pointer-events:auto">
<a href="./Square.html">Площадь</a><a href="./Characters.html">Галерея</a>
<a href="./Atelier.html">Ателье</a><a href="./credits.txt" target="_blank" rel="noopener">Авторы</a>
</nav>`
const index = template
  .replace('<ul class="controls-list">', navigation+'<ul class="controls-list">')
  .replace('<script>/*bundle*/</script>', `<script src="./game.js?v=${revision}" onerror="document.body.classList.add('ready');document.getElementById('walk-stage').textContent='Ошибка загрузки игры. Обновите страницу.'"></script>`)
  .replace('</head>', '<link rel="icon" href="data:,"></head>')
assert.ok(index.includes(navigation) && index.includes('./game.js?v='))
const credits = read('CREDITS.md').split('## Другие компоненты')[0] + '\n' +
  ['THREE-LICENSE.txt','summer/assets/fonts/Onest-LICENSE.txt','summer/assets/fonts/Marck-LICENSE.txt'].map(read).join('\n')
const files = {
  'index.html': index,
  'game.js': bundle,
  'Atelier.html': read('summer/Atelier.html').replace('</head>', '<link rel="author" href="./credits.txt"></head>'),
  'Characters.html': read('summer/Characters.html').replaceAll('Sovyonok.html#', './?gallery#'),
  'Square.html': read('summer/Square.html').replaceAll('Sovyonok.html#', './?square#'),
  'credits.txt': credits
}
mkdirSync(out, {recursive:true})
for (const [name,contents] of Object.entries(files)) {
  assert.ok(contents.length && !contents.includes('/*bundle*/'), name)
  writeFileSync(out+name, contents)
}
assert.deepEqual(readdirSync(out).sort(), Object.keys(files).sort())
console.log('GitHub Pages:', revision, Object.keys(files).join(', '))
