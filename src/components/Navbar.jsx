import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
import { store } from '../data/store.js'
import { container } from './ui.js'
import { useCatalog } from '../data/catalog.jsx'

const linkClass = ({ isActive }) =>
  `border-b-2 py-0.5 hover:border-sayad hover:text-sayad ${isActive ? 'border-sayad text-sayad' : 'border-transparent'}`

export default function Navbar() {
  const { categories } = useCatalog()
  const { t, pick, lang, toggleLang } = useLang()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b-[3px] border-sayad bg-night">
      <div className={`${container} flex min-h-[68px] items-center justify-between gap-4`}>
        <Link to="/" className="flex items-center gap-2.5" onClick={close}>
          <img
            src="/images/logo.svg"
            alt={lang === 'ar' ? store.nameAr : store.nameEn}
            className="h-14 w-auto object-contain"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
      
          <span className="font-display text-xl text-sayad rtl:font-body rtl:font-black">
            {lang === 'ar' ? store.nameAr : store.nameEn}
          </span>
        </Link>

        <button
          className="flex flex-col gap-[5px] lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={t('nav.menu')}
        >
          <span className="block h-[3px] w-[26px] bg-sayad" />
          <span className="block h-[3px] w-[26px] bg-sayad" />
          <span className="block h-[3px] w-[26px] bg-sayad" />
        </button>

        <nav
          className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col items-start gap-3 border-b-[3px] border-sayad bg-night px-[4%] py-4 text-[.95rem] font-semibold lg:static lg:flex lg:max-w-[74%] lg:flex-row lg:flex-wrap lg:items-center lg:justify-end lg:gap-x-4 lg:gap-y-1 lg:border-0 lg:bg-transparent lg:p-0 lg:py-2 lg:text-[.88rem]`}
        >
          <NavLink to="/about" onClick={close} className={linkClass}>{t('nav.about')}</NavLink>
          {categories.map((c) => (
            <NavLink key={c.slug} to={`/category/${c.slug}`} onClick={close} className={linkClass}>
              {pick(c)}
            </NavLink>
          ))}
          <button className="cursor-pointer bg-sayad px-3.5 py-1.5 font-extrabold text-night" onClick={toggleLang}>
            {t('lang.toggle')}
          </button>
        </nav>
      </div>
    </header>
  )
}
