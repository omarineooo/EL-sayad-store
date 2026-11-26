import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
import Placeholder from '../components/Placeholder.jsx'
import ProductImage from '../components/ProductImage.jsx'
import OrderForm from '../components/OrderForm.jsx'
import { store } from '../data/store.js'
import { container, section, display } from '../components/ui.js'
import NotFound from './NotFound.jsx'
import { useCatalog } from '../data/catalog.jsx'

export default function Product() {
  const { categories, getProduct, ready } = useCatalog()
  const { id } = useParams()
  const { t, pick, lang } = useLang()
  const [active, setActive] = useState(0)
  const product = getProduct(id)
  if (!product) return ready ? <NotFound /> : null
  const cat = categories.find((c) => c.slug === product.category)
  const colors = lang === 'ar' ? product.colorsAr : product.colorsEn
  const cur = store.currency[lang]

  return (
    <section className={section}>
      <div className={container}>
        <Link to={`/category/${product.category}`} className="mb-6 inline-block font-bold text-sayad">
          {t('product.back')} · {pick(cat)}
        </Link>
        <div className="stag grid items-start gap-10 md:grid-cols-2">
          <div>
            {/* Swap each Placeholder for <img src={product.images[i]} /> later */}
            <ProductImage src={product.images[active]} label={`${t('product.photo')} ${active + 1}`} ratio="1 / 1" />
            <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-2.5">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  className={`cursor-pointer border-2 p-0 ${i === active ? 'border-sayad' : 'border-transparent'}`}
                  onClick={() => setActive(i)}
                >
                  <ProductImage src={img} label={i + 1} ratio="1 / 1" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <h1 className={`${display} mb-2 text-[clamp(2rem,4vw,3rem)]`}>{pick(product, 'name')}</h1>
            <p className="mb-2 flex items-baseline gap-3">
              <strong className="text-3xl text-sayad">{product.price} {cur}</strong>
              {product.oldPrice && <del className="text-mute">{product.oldPrice} {cur}</del>}
            </p>
            <p className="mb-2">{pick(product, 'desc')}</p>
            <p className="mb-2"><b>{t('product.sizes')}:</b> {product.sizes.join(' / ')}</p>
            <p className="mb-2"><b>{t('product.colors')}:</b> {colors.join(' / ')}</p>
            <OrderForm product={product} />
          </div>
        </div>
      </div>
    </section>
  )
}
