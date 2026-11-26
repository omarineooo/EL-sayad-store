import { useParams } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { container, section, sectionTitle } from '../components/ui.js'
import Reveal from '../components/Reveal.jsx'
import NotFound from './NotFound.jsx'
import { useCatalog } from '../data/catalog.jsx'

export default function Category() {
  const { categories, getByCategory, ready } = useCatalog()
  const { slug } = useParams()
  const { t, pick } = useLang()
  const cat = categories.find((c) => c.slug === slug)
  if (!cat) return ready ? <NotFound /> : null
  const items = getByCategory(slug)
  return (
    <section className={section}>
      <div className={container}>
        <Reveal as="h1" from="start" className={sectionTitle}>
          {pick(cat)} <small className="font-body text-base font-normal text-mute">{items.length} {t('category.count')}</small>
        </Reveal>
        {items.length === 0 ? (
          <p>{t('category.empty')}</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-6">
            {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </section>
  )
}
