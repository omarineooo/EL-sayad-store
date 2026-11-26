import { Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
import Hero from '../components/Hero.jsx'
import Offers from '../components/Offers.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { container, section, sectionTitle } from '../components/ui.js'
import Reveal from '../components/Reveal.jsx'
import { useCatalog } from '../data/catalog.jsx'

export default function Home() {
  const { categories, products } = useCatalog()
  const { t, pick } = useLang()
  return (
    <>
      <Hero />
      <Offers />
      <section className={section} id="sections">
        <div className={container}>
          <Reveal as="h2" from="start" className={sectionTitle}>{t('home.sections')}</Reveal>
          <div className="grid grid-cols-2 border-2 border-sayad md:grid-cols-4">
            {categories.map((c, i) => (
              <Reveal key={c.slug} from="up" delay={(i % 4) * 90}>
              <Link
                to={`/category/${c.slug}`}
                className="group flex h-full min-h-40 items-end justify-between border border-sayad p-5 transition hover:bg-sayad hover:text-night"
              >
                <span className="font-display text-2xl text-sayad group-hover:text-night">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-2xl font-black md:text-3xl">{pick(c)}</span>
              </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className={section}>
        <div className={container}>
          <Reveal as="h2" from="start" className={sectionTitle}>{t('home.latest')}</Reveal>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-6">
            {products.slice(0, 8).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>
    </>
  )
}
