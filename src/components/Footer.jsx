import { Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
import { store } from '../data/store.js'
import { container } from './ui.js'
import Reveal from './Reveal.jsx'
import { useCatalog } from '../data/catalog.jsx'

const link = 'hover:underline'

export default function Footer() {
  const { categories } = useCatalog()
  const { t, pick, lang } = useLang()
  const name = lang === 'ar' ? store.nameAr : store.nameEn
  return (
    <footer className="mt-12 overflow-hidden bg-sayad pt-12 text-night">
      <div className={`${container} grid grid-cols-2 gap-8 text-[.85rem] font-extrabold uppercase leading-[1.9] tracking-wide md:grid-cols-[1.2fr_1.4fr_1fr_1fr]`}>
        <div>
          <p>{lang === 'ar' ? store.addressAr : store.addressEn}</p>
          <p dir="ltr" className="text-start">{store.phone}</p>
        </div>
        <div>
          <p>{t('footer.tagline')}</p>
        </div>
        <div>
          <h4 className="mb-0.5 text-xs opacity-60">{t('footer.sections')}</h4>
          <ul>
            <li><Link className={link} to="/about">{t('footer.about')}</Link></li>
            {categories.map((c) => (
              <li key={c.slug}><Link className={link} to={`/category/${c.slug}`}>{pick(c)}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-0.5 text-xs opacity-60">{t('footer.social')}</h4>
          <ul>
            <li><a className={link} href={store.instagram} target="_blank" rel="noopener noreferrer">{t('footer.instagram')}</a></li>
            <li><a className={link} href={store.facebook} target="_blank" rel="noopener noreferrer">{t('footer.facebook')}</a></li>
            <li><a className={link} href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noopener noreferrer">{t('footer.whatsapp')}</a></li>
          </ul>
        </div>
      </div>

      {/* Giant cropped brand name. Sizes are in vw so it always spans the screen. */}
     <div
        aria-hidden="true"
        className="mt-10 h-[.98em] select-none overflow-hidden whitespace-nowrap text-center font-display text-[29vw] uppercase leading-none rtl:h-[1.12em] rtl:font-body rtl:text-[32vw] rtl:font-black rtl:normal-case rtl:leading-[.85]"
      >
        <Reveal from="rise">{t('footer.big')}</Reveal>
      </div>

      <div className="flex justify-between gap-4 bg-night px-[4%] py-3.5 text-[.8rem] font-extrabold uppercase text-sayad">
        <span>© {new Date().getFullYear()} {name}</span>
        <Link to="/admin" className="opacity-50 transition hover:opacity-100">{lang === 'ar' ? 'الأدمن' : 'Admin'}</Link>
        <span>{t('footer.rights')}</span>
      </div>
    </footer>
  )
}
