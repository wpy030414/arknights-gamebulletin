/** 本地预览：优先服务构建产物 dist/，未构建时回退到 web/ */
import http from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep } from 'node:path'

const ROOT = existsSync(resolve('dist/index.html')) ? resolve('dist') : resolve('web')
const PORT = Number(process.env.PORT || 5173)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
}

http
  .createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    // 构建把 CDN 前缀统一改成了 /<base>/arknights/webview/，dist 内部是扁平结构，这里剥掉前缀
    const stripped = pathname.replace(/^(?:[^/]+)?\/arknights\/webview\//, '/')
    let file = normalize(join(ROOT, stripped))

    if (!file.startsWith(ROOT + sep) && file !== ROOT) {
      res.writeHead(403).end()
      return
    }
    const isNavigation = !extname(stripped) || pathname === '/gameBulletin'
    if (pathname === '/' || (isNavigation && !existsSync(file))) {
      // 只对页面导航回退到 index.html，脚本 / 样式缺失时如实 404，避免把 HTML 当 JS 执行
      file = join(ROOT, 'index.html')
    } else if (!existsSync(file)) {
      res.writeHead(404).end('not found')
      return
    }
    if (!statSync(file).isFile()) {
      res.writeHead(404).end('not found')
      return
    }

    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' })
    createReadStream(file).pipe(res)
  })
  .listen(PORT, () => console.log(`http://localhost:${PORT}/`))