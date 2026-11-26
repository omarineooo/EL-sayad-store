// Sets the footer Instagram and Facebook links. Run from the project root: node social.mjs  (safe to re-run)
import fs from 'node:fs'
const IG = 'https://www.instagram.com/moustafa.mahmoud.1'
const FB = 'https://www.facebook.com/elsayad.shoz'
const out = (a, b) => console.log(a.padEnd(10), b)

const f = 'src/data/store.js'
if (!fs.existsSync(f)) { console.log('Run from the project root (folder with package.json).'); process.exit(1) }
let s = fs.readFileSync(f, 'utf8'), orig = s
for (const [key, url] of [['instagram', IG], ['facebook', FB]]) {
  const re = new RegExp(`(\\n\\s*${key}:\\s*)(['"\`])[^'"\`]*\\2`)
  if (!re.test(s)) { out('NOT FOUND', `${key} line in ${f}`); continue }
  s = s.replace(re, (m, p) => `${p}'${url}'`)
}
if (s !== orig) { fs.writeFileSync(f + '.bak5', orig); fs.writeFileSync(f, s); out('patched', f) } else out('already', f)

const g = 'src/components/Footer.jsx'
let t = fs.readFileSync(g, 'utf8')
if (t.includes('rel="noopener noreferrer"')) out('already', g)
else if (t.includes('rel="noreferrer"')) { fs.writeFileSync(g + '.bak5', t); fs.writeFileSync(g, t.split('rel="noreferrer"').join('rel="noopener noreferrer"')); out('patched', g) }
else out('NOT FOUND', g + ' (rel attribute)')

console.log('--- check ---')
const c = fs.readFileSync(f, 'utf8')
console.log(c.includes(IG) ? 'OK      instagram' : 'MISSING instagram', '|', c.includes(FB) ? 'OK      facebook' : 'MISSING facebook')
console.log('WhatsApp number is still the placeholder in store.js (whatsapp: ...). Restart npm run dev.')
