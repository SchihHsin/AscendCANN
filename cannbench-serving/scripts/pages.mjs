import { mkdirSync, readdirSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

// A stable Pages route and stable git filenames, with cache keys per asset.
const from = 'dist/client/'
mkdirSync('assets', { recursive: true })
let html = readFileSync(from + 'index.html','utf8')
for (const file of readdirSync(from + 'assets')) {
  if (/^leaderboard-[a-z]+\.(webp|png)$/.test(file)) copyFileSync(from + 'assets/' + file, 'assets/' + file)
}
for (const name of ['assets/serving.js','assets/index.css','cannbench.svg']) {
  const key = createHash('sha256').update(readFileSync(from + name)).digest('hex').slice(0,10)
  copyFileSync(from + name, name)
  html = html.replace('./' + name, './' + name + '?v=' + key)
}
writeFileSync('index.html', html)
