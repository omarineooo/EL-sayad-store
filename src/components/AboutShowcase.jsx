import { useState } from 'react'
import { useLang } from '../i18n/LangContext.jsx'
import { store } from '../data/store.js'
import Placeholder from './Placeholder.jsx'
import Reveal from './Reveal.jsx'

// Two rows (owner first, shop second), photos alternate sides. Same 3:4 photo size for both.
// Ratio/focus: store.about.photoRatio / ownerFocus / shopFocus.
function Frame({ src, label, ratio, focus, tag }) {
  const [bad, setBad] = useState(false)
  return (
    <div className="group relative mx-auto w-full max-w-[380px] rounded-2xl border border-edge bg-panel p-2 shadow-[0_0_60px_-18px_rgba(224,165,38,0.45)] transition duration-300 hover:-translate-y-1 hover:border-sayad hover:shadow-[0_0_70px_-12px_rgba(224,165,38,0.6)]">
      <div className="relative overflow-hidden rounded-xl bg-night" style={{ aspectRatio: ratio }}>
        {src && !bad ? (
          <img
            src={src}
            alt={label}
            loading="lazy"
            decoding="async"
            onError={() => setBad(true)}
            className="block h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
            style={{ objectPosition: focus }}
          />
        ) : (
          <Placeholder label={label} ratio={ratio} className="!border-0" />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-sayad/40" aria-hidden="true" />
        <span className="absolute start-3 top-3 rounded-full bg-sayad px-3 py-1 text-xs font-extrabold text-night shadow-lg">{tag}</span>
      </div>
    </div>
  )
}

function Text({ title, name, role, text }) {
  return (
    <div className="max-w-[56ch]">
      <Reveal as="h2" from="up" delay={120} className="font-body text-4xl font-black normal-case text-sayad">
        {title}
      </Reveal>
      <Reveal from="up" delay={200}>
        {name ? <p className="mt-3 text-xl font-extrabold">{name}</p> : null}
        {role ? <p className="text-mute">{role}</p> : null}
        <div className="my-5 flex items-center gap-2" aria-hidden="true">
          <span className="h-1 w-12 rounded-full bg-sayad" />
          <span className="h-1 w-2 rounded-full bg-sayad/50" />
        </div>
        <p className="text-lg leading-relaxed text-neutral-300">{text}</p>
      </Reveal>
    </div>
  )
}

export default function AboutShowcase() {
  const { t, pick } = useLang()
  const a = store.about || {}
  const ratio = a.photoRatio || '3 / 4'
  return (
    <div className="grid gap-20 pb-6">
      {/* Owner first */}
      <div className="grid items-center gap-10 md:grid-cols-[380px_1fr]">
        <Reveal from="start">
          <Frame src={a.ownerPhoto} label={t('about.photoOwner')} ratio={ratio} focus={a.ownerFocus || '50% 25%'} tag={t('about.ownerTitle')} />
        </Reveal>
        <Text title={t('about.ownerTitle')} name={pick(a, 'ownerName')} role={pick(a, 'ownerRole')} text={t('about.ownerText')} />
      </div>

      {/* Shop second */}
      <div className="grid items-center gap-10 md:grid-cols-[1fr_380px]">
        <div className="md:order-1">
          <Text title={t('about.storeTitle')} text={t('about.storeText')} />
        </div>
        <Reveal from="end" className="md:order-2">
          <Frame src={a.shopPhoto} label={t('about.photoStore')} ratio={ratio} focus={a.shopFocus || '50% 50%'} tag={t('about.storeTitle')} />
        </Reveal>
      </div>
    </div>
  )
}
