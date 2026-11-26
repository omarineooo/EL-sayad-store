import { Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
import { container, section, sectionTitle, btn } from '../components/ui.js'

export default function NotFound() {
  const { t } = useLang()
  return (
    <section className={section}>
      <div className={container}>
        <h1 className={sectionTitle}>{t('notFound.title')}</h1>
        <Link to="/" className={btn}>{t('notFound.home')}</Link>
      </div>
    </section>
  )
}
