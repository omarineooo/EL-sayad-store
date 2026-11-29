// fix-image-full.mjs (rerun-safe). Run in the project folder: node fix-image-full.mjs
// Shows the FULL 3:4 product photo (with the logo) in cards and the product page: no cropping.
import fs from 'node:fs'
const f = 'src/components/ProductImage.jsx'
if (!fs.existsSync(f)) { console.log('FAIL: ' + f + ' not found. Run inside the project folder.'); process.exit(1) }
let t = fs.readFileSync(f, 'utf8')
if (t.includes('/* full-photo */')) { console.log('OK   no change (already fixed)'); process.exit(0) }
const o = t
t = t.replace("const [bad, setBad] = useState(null)", "const [bad, setBad] = useState(null)\n  ratio = '3 / 4' /* full-photo */")
t = t.replace("'overflow-hidden bg-panel '", "'overflow-hidden bg-white '")
t = t.replace('className="size-full object-cover"', 'className="size-full object-contain"')
if (t === o || !t.includes('object-contain') || !t.includes('bg-white')) { console.log('FAIL: file looks different than expected, nothing written. Send me src/components/ProductImage.jsx'); process.exit(1) }
fs.copyFileSync(f, f + '.bak3'); fs.writeFileSync(f, t)
console.log('OK   fixed ' + f + ' (backup .bak3)')
console.log('Next: npm run build ; git add -A ; git commit -m "full product photo" ; git push')
