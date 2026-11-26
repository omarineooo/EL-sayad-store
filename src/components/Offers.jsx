import { Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
import { container, sectionTitle, section, btn } from './ui.js'
import Reveal from './Reveal.jsx'
import { useCatalog } from '../data/catalog.jsx'

// Shown only when offers.enabled === true in src/data/offers.js
export default function Offers() {
  const { offers } = useCatalog()
  const { t, pick } = useLang()
  if (!offers.enabled || offers.items.length === 0) return null
  return (
    <section className={`${section} border-y-2 border-sayad bg-panel`}>
      <div className={container}>
        <Reveal as="h2" from="start" className={sectionTitle}>{t('offers.title')}</Reveal>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
          {offers.items.map((o) => (
            <Link key={o.id} to={o.link} className="group border-2 border-sayad p-6 hover:bg-sayad hover:text-night">
              <h3 className="font-body text-xl font-black normal-case">{pick(o, 'title')}</h3>
              <p>{pick(o, 'note')}</p>
              <span className={`${btn} mt-2 !px-4 !py-1.5 text-sm group-hover:!border-night group-hover:!bg-night group-hover:!text-sayad`}>
                {t('offers.cta')}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
