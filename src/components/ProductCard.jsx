import { Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
import { store } from '../data/store.js'
import Placeholder from './Placeholder.jsx'
import ProductImage from './ProductImage.jsx'
import Reveal from './Reveal.jsx'

export default function ProductCard({ product, index = 0 }) {
  const { pick, lang } = useLang()
  const cur = store.currency[lang]
  const hasDiscount = product.oldPrice && product.oldPrice > product.price
  const off = hasDiscount ? Math.round((1 - product.price / product.oldPrice) * 100) : 0

  return (
    <Reveal from="up" delay={(index % 4) * 90} className="h-full">
    <Link
      to={`/product/${product.id}`}
      className="group relative block h-full border-2 border-edge bg-panel transition duration-500 hover:-translate-y-1.5 hover:border-sayad hover:shadow-[0_18px_40px_-18px_rgba(224,165,38,.45)]"
    >
      {/* Replace <Placeholder> with <img src={product.images[0]} /> when images are ready */}
      <div className="card-media"><ProductImage src={product.images && product.images[0]} label={pick(product, 'name')} ratio="1 / 1" /></div>
      {hasDiscount && (
        <span className="absolute start-2.5 top-2.5 bg-sayad px-2.5 font-black text-night">-{off}%</span>
      )}
      <div className="p-4">
        <h3 className="mb-1 font-body text-lg font-black normal-case">{pick(product, 'name')}</h3>
        <div className="flex items-baseline gap-3">
          <strong className="text-xl text-sayad">{product.price} {cur}</strong>
          {hasDiscount && <del className="text-mute">{product.oldPrice} {cur}</del>}
        </div>
      </div>
    </Link>
    </Reveal>
  )
}
