import { useLang } from '../i18n/LangContext.jsx'
import Placeholder from '../components/Placeholder.jsx'
import { container, section, sectionTitle } from '../components/ui.js'
import Reveal from '../components/Reveal.jsx'
import AboutShowcase from '../components/AboutShowcase.jsx'

function Block(props) {
  return (
    <Reveal from={props.flip ? 'end' : 'start'}>
      <BlockInner {...props} />
    </Reveal>
  )
}

function BlockInner({ photo, title, text, flip }) {
  return (
    <div className={`mb-12 grid items-center gap-8 ${flip ? 'md:grid-cols-[1fr_320px]' : 'md:grid-cols-[320px_1fr]'}`}>
      <div className={flip ? 'md:order-2' : ''}>
        <Placeholder label={photo} ratio="4 / 5" />
      </div>
      <div>
        <h2 className="mb-2 font-body text-4xl font-black normal-case text-sayad">{title}</h2>
        <p className="max-w-[60ch] text-neutral-300">{text}</p>
      </div>
    </div>
  )
}

export default function About() {
  const { t } = useLang()
  return (
    <section className={section}>
      <div className={container}>
        <Reveal as="h1" from="start" className={sectionTitle}>{t('about.title')}</Reveal>
        <AboutShowcase />
      </div>
    </section>
  )
}
