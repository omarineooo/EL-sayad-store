import fs from 'fs'
import path from 'path'

const txt = fs.readFileSync('products-split.txt', 'utf8').replace(/\r\n/g, '\n')
const parts = txt.split(/^===== (.+?) =====\n/m)
for (let i = 1; i < parts.length; i += 2) {
  const file = parts[i].replace(/\s*\(.*\)$/, '').trim()
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, parts[i + 1].trim() + '\n')
  console.log('wrote', file)
}