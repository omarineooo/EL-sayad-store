import { useState } from 'react'
import { useLang } from '../i18n/LangContext.jsx'
import { store } from '../data/store.js'
import { btn } from './ui.js'

const field = 'border-2 border-edge bg-night p-2.5 font-body text-white focus:border-sayad focus:outline-none'
const label = 'grid gap-1 text-sm font-semibold'

// No backend: on submit we open the owner's WhatsApp with the order prefilled.
export default function OrderForm({ product }) {
  const { t, pick, lang } = useLang()
  const colors = lang === 'ar' ? product.colorsAr : product.colorsEn
  const [f, setF] = useState({ name: '', phone: '', address: '', size: '', color: '', qty: 1, notes: '' })
  const [error, setError] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!f.name || !f.phone || !f.address || !f.size) return setError(true)
    setError(false)
    const lines = [
      t('order.msgHello'),
      `${t('order.msgProduct')}: ${pick(product, 'name')} (#${product.id})`,
      `${t('order.msgPrice')}: ${product.price} ${store.currency[lang]}`,
      `${t('order.msgSize')}: ${f.size}`,
      f.color && `${t('order.msgColor')}: ${f.color}`,
      `${t('order.msgQty')}: ${f.qty}`,
      `${t('order.msgName')}: ${f.name}`,
      `${t('order.msgPhone')}: ${f.phone}`,
      `${t('order.msgAddress')}: ${f.address}`,
      f.notes && `${t('order.msgNotes')}: ${f.notes}`,
    ].filter(Boolean)
    const url = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`
    window.open(url, '_blank', 'noopener')
  }

  return (
    <form className="mt-6 grid gap-3.5 border-2 border-sayad bg-panel p-6" onSubmit={submit}>
      <h3 className="font-body text-2xl font-black normal-case text-sayad">{t('order.title')}</h3>
      <label className={label}>{t('order.name')} *<input className={field} value={f.name} onChange={set('name')} /></label>
      <label className={label}>{t('order.phone')} *<input className={field} type="tel" dir="ltr" value={f.phone} onChange={set('phone')} /></label>
      <label className={label}>{t('order.address')} *<input className={field} value={f.address} onChange={set('address')} /></label>
      <div className="grid grid-cols-3 gap-3">
        <label className={label}>{t('order.size')} *
          <select className={field} value={f.size} onChange={set('size')}>
            <option value="">{t('order.choose')}</option>
            {product.sizes.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className={label}>{t('order.color')}
          <select className={field} value={f.color} onChange={set('color')}>
            <option value="">{t('order.choose')}</option>
            {colors.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className={label}>{t('order.qty')}
          <input className={field} type="number" min="1" value={f.qty} onChange={set('qty')} />
        </label>
      </div>
      <label className={label}>{t('order.notes')}<textarea className={field} rows="2" value={f.notes} onChange={set('notes')} /></label>
      {error && <p className="font-bold text-red-400">{t('order.required')}</p>}
      <button className={btn} type="submit">{t('order.submit')}</button>
    </form>
  )
}
