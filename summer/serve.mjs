import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

const game = new URL('./Sovyonok.html', import.meta.url)
createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  if (path !== '/' && path !== '/Sovyonok.html') {
    res.writeHead(404).end()
    return
  }
  try {
    const html = await readFile(game)
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': html.length,
      'Cache-Control': 'no-store'
    })
    res.end(html)
  } catch (error) {
    console.error(error)
    res.writeHead(500).end('Run npm run build first.')
  }
}).listen(3000, '127.0.0.1', () => console.log('http://127.0.0.1:3000/'))
