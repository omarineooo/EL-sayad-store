// Shows real product photos (card + product page). Run from the project root: node images.mjs
import fs from 'node:fs'
const COMP = "import { useState } from 'react'\nimport Placeholder from './Placeholder.jsx'\n\n// Shows the real photo; if the file is missing or fails, shows the striped placeholder.\nexport default function ProductImage({ src, label, ratio = '1 / 1', className = '' }) {\n  const [badSrc, setBadSrc] = useState(null)\n  if (!src || badSrc === src) return <Placeholder label={label} ratio={ratio} className={className} />\n  return (\n    <img\n      src={src}\n      alt={typeof label === 'string' ? label : ''}\n      loading=\"lazy\"\n      onError={() => setBadSrc(src)}\n      className={`block w-full border-2 border-edge object-cover ${className}`}\n      style={{ aspectRatio: ratio }}\n    />\n  )\n}\n"
const PATCHES = [["src/components/ProductCard.jsx", "import Placeholder from './Placeholder.jsx'", "import Placeholder from './Placeholder.jsx'\nimport ProductImage from './ProductImage.jsx'"], ["src/components/ProductCard.jsx", "<Placeholder label={pick(product, 'name')} ratio=\"1 / 1\" />", "<ProductImage src={product.images && product.images[0]} label={pick(product, 'name')} ratio=\"1 / 1\" />"], ["src/pages/Product.jsx", "import Placeholder from '../components/Placeholder.jsx'", "import Placeholder from '../components/Placeholder.jsx'\nimport ProductImage from '../components/ProductImage.jsx'"], ["src/pages/Product.jsx", "<Placeholder label={`${t('product.photo')} ${active + 1}`} ratio=\"1 / 1\" />", "<ProductImage src={product.images[active]} label={`${t('product.photo')} ${active + 1}`} ratio=\"1 / 1\" />"], ["src/pages/Product.jsx", "<Placeholder label={i + 1} ratio=\"1 / 1\" />", "<ProductImage src={img} label={i + 1} ratio=\"1 / 1\" />"]]
if (!fs.existsSync('src/components')) { console.log('Run this from the project root (folder with package.json).'); process.exit(1) }
fs.writeFileSync('src/components/ProductImage.jsx', COMP)
console.log('wrote src/components/ProductImage.jsx')
for (const [file, from, to] of PATCHES) {
  let s = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
  if (s === null) { console.log('MISSING FILE', file); continue }
  if (s.includes(to)) { console.log('already   ', file); continue }
  if (!s.includes(from)) { console.log('NOT FOUND ', file, '->', from.slice(0, 45)); continue }
  if (!fs.existsSync(file + '.bak2')) fs.writeFileSync(file + '.bak2', s)
  fs.writeFileSync(file, s.replace(from, () => to)); console.log('patched   ', file)
}
const ok = (f) => fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('ProductImage')
console.log('--- check ---')
for (const f of ['src/components/ProductCard.jsx', 'src/pages/Product.jsx']) console.log(ok(f) ? 'OK      ' : 'MISSING ', f)
console.log('Photos must be in public/images and listed in each product images: [...] (first one is the card photo). Restart: npm run dev')
