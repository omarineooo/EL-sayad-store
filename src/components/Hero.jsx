import { useLang } from '../i18n/LangContext.jsx'
import { container, btn, display } from './ui.js'
import Reveal from './Reveal.jsx'

// Hero: same two-column layout as before. The illustration is the hero's background on the
// end side (right in English, left in Arabic), the text sits on the start side.
// The art fades out on every edge (mask) and uses blend mode "lighten" so its black becomes
// exactly the page black (#0c0c0c): one continuous surface, no box. On phones the art sits under the text.
const fade = {
  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 12%, #000 90%, transparent 100%), linear-gradient(to right, transparent 0, #000 16%, #000 84%, transparent 100%)',
  maskImage: 'linear-gradient(to bottom, transparent 0, #000 12%, #000 90%, transparent 100%), linear-gradient(to right, transparent 0, #000 16%, #000 84%, transparent 100%)',
  WebkitMaskComposite: 'source-in',
  maskComposite: 'intersect',
  mixBlendMode: 'lighten',
}

export default function Hero() {
  const { t } = useLang()
  return (
    <section className="overflow-hidden border-b-[3px] border-sayad bg-night text-sayad">
      <div className={`${container} relative md:min-h-[78vh]`}>
        <div className="relative z-10 pt-10 md:flex md:min-h-[78vh] md:w-[42%] md:flex-col md:justify-center md:py-12">
          <Reveal as="span" from="start" delay={150} className="mb-4 inline-block self-start bg-sayad px-3 py-0.5 font-extrabold text-night">{t('hero.kicker')}</Reveal>
          <Reveal as="h1" from="mask" delay={300} className={`${display} mb-4 text-[clamp(2.6rem,6.2vw,5.6rem)]`}>{t('hero.title')}</Reveal>
          <Reveal as="p" from="up" delay={550} className="mb-6 max-w-[32ch] text-lg font-semibold text-white/90 sm:text-xl">{t('hero.sub')}</Reveal>
          <Reveal from="up" delay={750}><a href="#sections" className={btn}>{t('hero.cta')}</a></Reveal>
        </div>

        <div className="pointer-events-none relative -mt-2 md:absolute md:inset-y-0 md:end-0 md:mt-0 md:flex md:w-[68%] md:items-center" aria-hidden="true">
          <img
            src="/images/hero-forest.jpg"
            alt=""
            width="1536"
            height="1024"
            fetchpriority="high"
            decoding="async"
            style={fade}
            className="block h-auto w-full select-none"
          />
        </div>
      </div>
    </section>
  )
}
