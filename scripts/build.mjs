import { cpSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'

/**
 * 发布构建：把 web/ 原样拷贝到 dist/，只把上游写死的绝对资源路径换成部署前缀。
 *
 * 上游的来源有两种，必须按这个顺序处理：
 *   CDN 绝对地址  https://web.hycdn.cn/arknights/webview/
 *   裸写路径      /arknights/webview/
 * 前者包含后者，先换前者，否则会换出双份前缀。
 *
 * 前缀由 PAGES_BASE_PATH 提供（CI 里由 workflow 注入），空串表示部署在根路径。
 * dist/ 内部是扁平结构（assets/、*.js、*.css 直接位于 dist 根），Pages 把 dist 挂到
 * /<repo>/ 下，所以资源地址就是 <prefix>/<文件>，不再带 /arknights/webview/ 这一层。
 * 除此之外不触碰任何文件内容；取数地址的改动在 web/ 里已经做好。
 */

const SRC = resolve('web')
const DIST = resolve('dist')
const CDN_BASE = 'https://web.hycdn.cn/arknights/webview/'
const MIRROR = '/arknights/webview/'
// 替身不含站点根，两次替换都落到它上面，最后一次性还原
const SLOT = '@@BASE@@'

const TEXT_EXT = new Set(['.html', '.js', '.css', '.json', '.svg'])

const PREFIX = (process.env.PAGES_BASE_PATH || '/').replace(/\/+$/, '')
const target = `${PREFIX}/`

function rewrite(text) {
  return text.split(CDN_BASE).join(SLOT).split(MIRROR).join(SLOT).split(SLOT).join(target)
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

rmSync(DIST, { recursive: true, force: true })
cpSync(SRC, DIST, { recursive: true })

for (const file of walk(DIST)) {
  if (!TEXT_EXT.has(extname(file))) continue
  const text = readFileSync(file, 'utf8')
  const next = rewrite(text)
  if (next !== text) {
    writeFileSync(file, next)
    console.log(`rewritten ${relative(DIST, file)}`)
  }
}

writeFileSync(join(DIST, '.nojekyll'), '')
console.log(`target = "${target}"`)
