// Adds 6 categories: belts, caps, socks, sunglasses, watches, other. Run from the project root: node categories.mjs
// Idempotent. Never overwrites an existing product file; edits store.js, products.js, Navbar.jsx only by small insertions.
import fs from 'node:fs'
if (!fs.existsSync('src/data/store.js')) { console.log('Run from the project root (folder with package.json).'); process.exit(1) }

const CATS = [
  { slug: 'belts', ar: 'أحزمة', en: 'Belts', start: 22, sizes: "[100, 110, 120, 130]",
    items: [['حزام جلد', 'Leather Belt', 350], ['حزام كلاسيك', 'Classic Belt', 300], ['حزام رياضي', 'Sport Belt', 220]] },
  { slug: 'caps', ar: 'كابات', en: 'Caps', start: 25, sizes: "['Free']",
    items: [['كاب كلاسيك', 'Classic Cap', 180], ['كاب رياضي', 'Sport Cap', 200], ['كاب أطفال', 'Kids Cap', 150]] },
  { slug: 'socks', ar: 'شرابات', en: 'Socks', start: 28, sizes: "['36-40', '41-45']",
    items: [['شراب قطن', 'Cotton Socks', 60], ['شراب رياضي', 'Sport Socks', 80], ['شراب كلاسيك', 'Classic Socks', 70]] },
  { slug: 'sunglasses', ar: 'نظارات', en: 'Sunglasses', start: 31, sizes: "['Free']",
    items: [['نظارة شمس', 'Sunglasses', 400], ['نظارة رياضية', 'Sport Sunglasses', 450], ['نظارة كلاسيك', 'Classic Sunglasses', 380]] },
  { slug: 'watches', ar: 'ساعات', en: 'Watches', start: 34, sizes: "['Free']",
    items: [['ساعة كلاسيك', 'Classic Watch', 900], ['ساعة رياضية', 'Sport Watch', 750], ['ساعة جلد', 'Leather Watch', 1100]] },
  { slug: 'other', ar: 'أخرى', en: 'Other', start: 37, sizes: "['Free']",
    items: [['منتج 1', 'Item 1', 200], ['منتج 2', 'Item 2', 250], ['منتج 3', 'Item 3', 300]] },
]
const log = (a, b) => console.log(a.padEnd(10), b)

// 1. product files (created only if missing)
for (const c of CATS) {
  const f = `src/data/products/${c.slug}.js`
  if (fs.existsSync(f)) { log('kept', f); continue }
  const rows = c.items.map(([ar, en, price], i) => {
    const id = c.start + i
    return `  { id: ${id}, category: '${c.slug}', nameAr: '${ar}', nameEn: '${en}', price: ${price}, sizes: ${c.sizes},
    colorsAr: ['أسود', 'أبيض'], colorsEn: ['Black', 'White'],
    descAr: 'وصف المنتج هنا.', descEn: 'Product description here.',
    images: ['/images/p${id}-1.jpg', '/images/p${id}-2.jpg', '/images/p${id}-3.jpg'] },`
  }).join('\n')
  fs.writeFileSync(f, `// ${c.slug} products. Copy a block to add a product. Keep ids unique across ALL files.\nexport const ${c.slug} = [\n${rows}\n]\n`)
  log('created', f)
}

// 2. store.js categories
{
  const f = 'src/data/store.js'
  let s = fs.readFileSync(f, 'utf8'), add = ''
  for (const c of CATS) if (!s.includes(`slug: '${c.slug}'`)) add += `  { slug: '${c.slug}', ar: '${c.ar}', en: '${c.en}' },\n`
  if (add) {
    const i = s.indexOf('export const categories = [')
    const j = i < 0 ? -1 : s.indexOf('\n]', i)
    if (j < 0) log('NOT FOUND', f + ' (categories list)')
    else { fs.writeFileSync(f + '.bak4', s); s = s.slice(0, j + 1) + add + s.slice(j + 1); fs.writeFileSync(f, s); log('patched', f) }
  } else log('already', f)
}

// 3. products.js merge
{
  const f = 'src/data/products.js'
  let s = fs.readFileSync(f, 'utf8'), changed = false
  const missing = CATS.filter((c) => !s.includes(`from './products/${c.slug}.js'`))
  if (missing.length) {
    const imp = missing.map((c) => `import { ${c.slug} } from './products/${c.slug}.js'\n`).join('')
    const idx = [...s.matchAll(/^import .*\n/gm)].pop()
    const e = s.match(/export \{ ([^}]*) \}/)
    const arr = s.match(/export const products = \[([^\]]*)\]/)
    if (!idx || !e || !arr) log('NOT FOUND', f + ' (expected layout)')
    else {
      fs.writeFileSync(f + '.bak4', s)
      const names = missing.map((c) => c.slug)
      s = s.replace(e[0], () => `export { ${e[1].trim()}, ${names.join(', ')} }`)
      s = s.replace(arr[0], () => `export const products = [${arr[1].trim()}, ${names.map((n) => '...' + n).join(', ')}]`)
      const at = idx.index + idx[0].length
      s = s.slice(0, at) + imp + s.slice(at)
      fs.writeFileSync(f, s); changed = true; log('patched', f)
    }
  } else log('already', f)
}

// 4. navbar: allow wrapping to 2 rows on desktop so 13 items never overflow
{
  const f = 'src/components/Navbar.jsx'
  let s = fs.readFileSync(f, 'utf8')
  const a = 'lg:static lg:flex lg:flex-row lg:items-center lg:border-0 lg:bg-transparent lg:p-0'
  const b = 'lg:static lg:flex lg:max-w-[74%] lg:flex-row lg:flex-wrap lg:items-center lg:justify-end lg:gap-x-4 lg:gap-y-1 lg:border-0 lg:bg-transparent lg:p-0 lg:py-2 lg:text-[.88rem]'
  if (s.includes(b)) log('already', f)
  else if (!s.includes(a)) log('NOT FOUND', f + ' (nav classes; send me the nav className line)')
  else { fs.writeFileSync(f + '.bak4', s); fs.writeFileSync(f, s.replace(a, b)); log('patched', f) }
}

// 5. home tile numbers: 01..13 (the old code printed 010, 011...)
{
  const f = 'src/pages/Home.jsx'
  let s = fs.readFileSync(f, 'utf8')
  const a = '0{i + 1}', b = "{String(i + 1).padStart(2, '0')}"
  if (s.includes(b)) log('already', f)
  else if (!s.includes(a)) log('NOT FOUND', f + ' (tile number)')
  else { fs.writeFileSync(f + '.bak4', s); fs.writeFileSync(f, s.replace(a, () => b)); log('patched', f) }
}

console.log('--- check ---')
const chk = (f, m) => console.log((fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(m) ? 'OK      ' : 'MISSING ') + f + ' ' + m)
for (const c of CATS) { chk('src/data/store.js', `slug: '${c.slug}'`); chk('src/data/products.js', `...${c.slug}`) }
chk('src/components/Navbar.jsx', 'lg:flex-wrap')
chk('src/pages/Home.jsx', 'padStart')
console.log('Restart npm run dev. Replace the placeholder photos: /images/p22-1.jpg ... in public/images.')
