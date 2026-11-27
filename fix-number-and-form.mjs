// fix-number-and-form.mjs  (rerun-safe). Run from the project folder: node fix-number-and-form.mjs
// 1) puts the shop WhatsApp number 201120315131 instead of the placeholder 201000000000 (src/)
// 2) fixes the order form overflowing on phones (adds a small CSS block to your main css file)
import fs from 'node:fs'
import path from 'node:path'
if (!fs.existsSync('src')) { console.log('FAIL: run inside the project folder'); process.exit(1) }
const OLD = '201000000000', NEW = '201120315131'
let changed = 0, has = 0
const css = []
const walk = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); const s = fs.statSync(p)
  if (s.isDirectory()) { walk(p); continue }
  if (/\.css$/.test(n)) css.push(p)
  if (/\.(js|jsx|ts|tsx|json)$/.test(n)) { const t = fs.readFileSync(p, 'utf8')
    if (t.includes(OLD)) { fs.copyFileSync(p, p + '.bak1'); fs.writeFileSync(p, t.split(OLD).join(NEW)); console.log('OK   number in ' + p); changed++ }
    else if (t.includes(NEW)) has++ } } }
walk('src')
console.log(changed ? 'OK   number changed in ' + changed + ' file(s)' : has ? 'OK   number already set (no change)' : 'WARN placeholder number not found. Send me the whatsapp line from src/data/store.js')
const MARK = '/* sayad-form-fix */'
const BLOCK = `\n${MARK}
form input, form select, form textarea { min-width: 0; max-width: 100%; box-sizing: border-box; }
form .grid > *, form .flex > *, .grid > * { min-width: 0; }
form { max-width: 100%; box-sizing: border-box; }
`
const main = css.find((p) => /tailwindcss/.test(fs.readFileSync(p, 'utf8'))) || css.find((p) => /index\.css$/.test(p)) || css[0]
if (!main) { console.log('FAIL no css file found in src/'); process.exit(1) }
const t = fs.readFileSync(main, 'utf8')
if (t.includes(MARK)) console.log('OK   form fix already there (no change)')
else { fs.copyFileSync(main, main + '.bak1'); fs.writeFileSync(main, t.replace(/\s*$/, '\n') + BLOCK); console.log('OK   form fix added to ' + main) }
console.log('Done. Next: npm run build  then git add -A; git commit -m "number and form fix"; git push')
