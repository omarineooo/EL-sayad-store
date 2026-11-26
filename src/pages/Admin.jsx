// Admin panel: /admin. One shared login. Works on phones. Arabic.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../data/supabase.js'

const BUCKET = 'product-images'
const inp = 'w-full border-2 border-edge bg-night px-3 py-2.5 text-base text-white outline-none focus:border-sayad'
const btn = 'cursor-pointer border-2 border-sayad bg-sayad px-4 py-2.5 text-base font-extrabold text-night disabled:opacity-50'
const ghost = 'cursor-pointer border-2 border-sayad bg-transparent px-4 py-2.5 text-base font-bold text-sayad disabled:opacity-50'
const danger = 'cursor-pointer border-2 border-red-500 bg-transparent px-4 py-2.5 text-base font-bold text-red-400 disabled:opacity-50'

const split = (s) => String(s || '').split(/[,،\n]/).map((x) => x.trim()).filter(Boolean)
const slugify = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const errText = (e) => (e?.message || String(e || '')).replace(/violates foreign key constraint.*/i, 'ده مرتبط ببيانات تانية (مثلاً قسم فيه منتجات).')

function Field({ label, children, hint }) {
  return (
    <label className="mb-3 block">
      <span className="mb-1 block text-sm font-bold text-sayad">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}
    </label>
  )
}

function Modal({ title, onClose, onSave, saving, children, onDelete }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-night" dir="rtl">
      <div className="mx-auto max-w-2xl px-4 pb-28 pt-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-body text-xl font-black">{title}</h2>
          <button className={ghost} onClick={onClose}>إغلاق</button>
        </div>
        {children}
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t-2 border-sayad bg-night p-3">
        <div className="mx-auto flex max-w-2xl gap-2">
          <button className={btn + ' flex-1'} disabled={saving} onClick={onSave}>{saving ? 'بيحفظ...' : 'حفظ'}</button>
          {onDelete && <button className={danger} disabled={saving} onClick={onDelete}>مسح</button>}
        </div>
      </div>
    </div>
  )
}

// shrink phone photos before upload (keeps the free storage small)
async function shrink(file) {
  const bmp = await createImageBitmap(file)
  const max = 1400
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.82))
}

function Login({ onDone }) {
  const [email, setEmail] = useState(() => localStorage.getItem('sayad-admin-email') || '')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
    setBusy(false)
    if (error) return setErr('الإيميل أو الباسورد غلط')
    localStorage.setItem('sayad-admin-email', email.trim()); onDone()
  }
  return (
    <form onSubmit={go} className="mx-auto mt-16 max-w-sm px-4" dir="rtl">
      <h1 className="mb-6 font-body text-3xl font-black">لوحة التحكم</h1>
      <Field label="الإيميل"><input className={inp} type="email" dir="ltr" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
      <Field label="الباسورد"><input className={inp} type="password" dir="ltr" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required /></Field>
      {err && <p className="mb-3 font-bold text-red-400">{err}</p>}
      <button className={btn + ' w-full'} disabled={busy}>{busy ? '...' : 'دخول'}</button>
    </form>
  )
}

const emptyProduct = (cat) => ({ category: cat || '', name_ar: '', name_en: '', price: '', old_price: '', pct: '', sizes: '', colors_ar: '', colors_en: '', desc_ar: '', desc_en: '', images: [], active: true })

function ProductForm({ initial, cats, nextSort, onClose, onSaved, say }) {
  const [p, setP] = useState(() => initial
    ? { ...initial, price: String(initial.price ?? ''), old_price: initial.old_price == null ? '' : String(initial.old_price), pct: '', sizes: (initial.sizes || []).join(', '), colors_ar: (initial.colors_ar || []).join(', '), colors_en: (initial.colors_en || []).join(', '), images: initial.images || [] }
    : emptyProduct(cats[0]?.slug))
  const [saving, setSaving] = useState(false)
  const [up, setUp] = useState(false)
  const set = (k) => (e) => setP((o) => ({ ...o, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const price = Number(p.price), old = Number(p.old_price)
  const off = old > 0 && price > 0 && old > price ? Math.round((1 - price / old) * 100) : 0

  const applyPct = () => {
    const pc = Number(p.pct)
    if (!(pc > 0 && pc < 100)) return say('اكتب نسبة خصم من 1 لـ 99')
    const base = old > 0 ? old : price
    if (!(base > 0)) return say('اكتب السعر الأول')
    setP((o) => ({ ...o, old_price: String(base), price: String(Math.round(base * (1 - pc / 100))) }))
  }
  const upload = async (files) => {
    setUp(true)
    try {
      const urls = []
      for (const f of files) {
        const blob = await shrink(f)
        const name = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg'
        const { error } = await supabase.storage.from(BUCKET).upload(name, blob, { contentType: 'image/jpeg' })
        if (error) throw error
        urls.push(supabase.storage.from(BUCKET).getPublicUrl(name).data.publicUrl)
      }
      setP((o) => ({ ...o, images: [...o.images, ...urls] }))
    } catch (e) { say('الصورة ما اترفعتش: ' + errText(e)) }
    setUp(false)
  }
  const move = (i, d) => setP((o) => { const a = [...o.images]; const j = i + d; if (j < 0 || j >= a.length) return o; [a[i], a[j]] = [a[j], a[i]]; return { ...o, images: a } })

  const save = async () => {
    if (!p.category) return say('اختار القسم')
    if (!p.name_ar.trim() || !p.name_en.trim()) return say('اكتب الاسم عربي وإنجليزي')
    if (!(price > 0)) return say('اكتب سعر صحيح')
    if (p.old_price !== '' && !(old > 0)) return say('السعر قبل الخصم غلط')
    const row = {
      category: p.category, name_ar: p.name_ar.trim(), name_en: p.name_en.trim(), price, old_price: p.old_price === '' ? null : old,
      sizes: split(p.sizes).map((s) => (/^\d+(\.\d+)?$/.test(s) ? Number(s) : s)), colors_ar: split(p.colors_ar), colors_en: split(p.colors_en),
      desc_ar: p.desc_ar || '', desc_en: p.desc_en || '', images: p.images, active: !!p.active,
    }
    setSaving(true)
    const r = p.id ? await supabase.from('products').update(row).eq('id', p.id) : await supabase.from('products').insert({ ...row, sort: nextSort })
    setSaving(false)
    if (r.error) return say('ما اتحفظش: ' + errText(r.error))
    say('اتحفظ ✔'); onSaved()
  }
  const del = async () => {
    if (!confirm('تمسح المنتج ده نهائي؟')) return
    setSaving(true)
    const r = await supabase.from('products').delete().eq('id', p.id)
    setSaving(false)
    if (r.error) return say('ما اتمسحش: ' + errText(r.error))
    say('اتمسح'); onSaved()
  }

  return (
    <Modal title={p.id ? 'تعديل منتج' : 'منتج جديد'} onClose={onClose} onSave={save} saving={saving || up} onDelete={p.id ? del : null}>
      <Field label="القسم">
        <select className={inp} value={p.category} onChange={set('category')}>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name_ar}</option>)}</select>
      </Field>
      <Field label="الاسم بالعربي"><input className={inp} value={p.name_ar} onChange={set('name_ar')} /></Field>
      <Field label="الاسم بالإنجليزي"><input className={inp} dir="ltr" value={p.name_en} onChange={set('name_en')} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="السعر الحالي"><input className={inp} inputMode="decimal" dir="ltr" value={p.price} onChange={set('price')} /></Field>
        <Field label="السعر قبل الخصم" hint="سيبه فاضي لو مفيش خصم"><input className={inp} inputMode="decimal" dir="ltr" value={p.old_price} onChange={set('old_price')} /></Field>
      </div>
      <div className="mb-3 border-2 border-dashed border-sayad p-3">
        <div className="flex items-end gap-2">
          <Field label="خصم بالنسبة %"><input className={inp} inputMode="numeric" dir="ltr" placeholder="مثلاً 20" value={p.pct} onChange={set('pct')} /></Field>
          <button type="button" className={ghost + ' mb-3'} onClick={applyPct}>احسب</button>
          <button type="button" className={ghost + ' mb-3'} onClick={() => setP((o) => ({ ...o, old_price: '' }))}>شيل الخصم</button>
        </div>
        <p className="font-bold">{off ? 'الخصم: ' + off + '%  (' + old + ' ← ' + price + ')' : 'مفيش خصم'}</p>
      </div>
      <Field label="المقاسات" hint="افصل بينهم بفاصلة: 40, 41, 42"><input className={inp} dir="ltr" value={p.sizes} onChange={set('sizes')} /></Field>
      <Field label="الألوان بالعربي" hint="أسود, أبيض"><input className={inp} value={p.colors_ar} onChange={set('colors_ar')} /></Field>
      <Field label="الألوان بالإنجليزي" hint="Black, White"><input className={inp} dir="ltr" value={p.colors_en} onChange={set('colors_en')} /></Field>
      <Field label="الوصف بالعربي"><textarea className={inp} rows={3} value={p.desc_ar} onChange={set('desc_ar')} /></Field>
      <Field label="الوصف بالإنجليزي"><textarea className={inp} dir="ltr" rows={3} value={p.desc_en} onChange={set('desc_en')} /></Field>
      <Field label="الصور" hint="الصورة الأولى هي الأساسية">
        <div className="mb-2 grid grid-cols-3 gap-2">
          {p.images.map((u, i) => (
            <div key={u + i} className="border-2 border-edge p-1">
              <img src={u} alt="" className="aspect-square w-full object-cover" />
              <div className="mt-1 flex justify-between text-sm">
                <button type="button" className="px-2 text-sayad" onClick={() => move(i, -1)}>▶</button>
                <button type="button" className="px-2 text-red-400" onClick={() => setP((o) => ({ ...o, images: o.images.filter((_, k) => k !== i) }))}>✕</button>
                <button type="button" className="px-2 text-sayad" onClick={() => move(i, 1)}>◀</button>
              </div>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple disabled={up} onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) upload(f) }} className="block w-full text-base" />
        {up && <span className="text-sm text-sayad">بيرفع الصور...</span>}
      </Field>
      <label className="mb-3 flex items-center gap-2 font-bold"><input type="checkbox" className="size-5" checked={p.active} onChange={set('active')} /> ظاهر في الموقع</label>
    </Modal>
  )
}

function Products({ cats, say }) {
  const [rows, setRows] = useState(null)
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null)
  const load = useCallback(async () => {
    const r = await supabase.from('products').select('*').order('category').order('sort').order('id')
    if (r.error) say('ما قدرتش أحمل المنتجات: ' + errText(r.error)); else setRows(r.data)
  }, [say])
  useEffect(() => { load() }, [load])
  const shown = useMemo(() => (rows || []).filter((p) => (!cat || p.category === cat) && (!q || (p.name_ar + ' ' + p.name_en).toLowerCase().includes(q.toLowerCase()))), [rows, cat, q])
  const nextSort = (rows || []).reduce((m, p) => Math.max(m, p.sort || 0), 0) + 1
  const toggle = async (p) => { const r = await supabase.from('products').update({ active: !p.active }).eq('id', p.id); if (r.error) say(errText(r.error)); load() }
  const remove = async (p) => {
    if (!confirm('تمسح "' + p.name_ar + '" نهائي؟ مش هتقدر ترجعه.')) return
    const r = await supabase.from('products').delete().eq('id', p.id)
    if (r.error) return say('ما اتمسحش: ' + errText(r.error))
    say('اتمسح'); load()
  }
  const catName = (s) => cats.find((c) => c.slug === s)?.name_ar || s
  return (
    <div>
      <div className="mb-3 flex gap-2">
        <select className={inp} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">كل الأقسام</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name_ar}</option>)}</select>
        <button className={btn + ' whitespace-nowrap'} onClick={() => setEdit({})}>+ منتج</button>
      </div>
      <input className={inp + ' mb-4'} placeholder="ابحث باسم المنتج" value={q} onChange={(e) => setQ(e.target.value)} />
      {!rows ? <p>بيحمل...</p> : shown.length === 0 ? <p className="text-mute">مفيش منتجات.</p> : (
        <ul className="grid gap-2">
          {shown.map((p) => (
            <li key={p.id} className={'flex items-center gap-3 border-2 p-2 ' + (p.active ? 'border-edge' : 'border-edge opacity-50')}>
              <div className="size-16 shrink-0 bg-panel">{p.images?.[0] && <img src={p.images[0]} alt="" className="size-16 object-cover" />}</div>
              <button className="min-w-0 flex-1 text-start" onClick={() => setEdit(p)}>
                <b className="block truncate">{p.name_ar}</b>
                <span className="text-sm text-mute">{catName(p.category)} · </span>
                <span className="text-sm font-bold text-sayad">{Number(p.price)}</span>
                {p.old_price != null && Number(p.old_price) > Number(p.price) && <span className="text-sm text-mute"> (كان {Number(p.old_price)} / -{Math.round((1 - p.price / p.old_price) * 100)}%)</span>}
              </button>
              <button className={ghost + ' !px-3 !py-1.5 text-sm'} onClick={() => toggle(p)}>{p.active ? 'إخفاء' : 'إظهار'}</button>
              <button className={danger + ' !px-3 !py-1.5 text-sm'} onClick={() => remove(p)}>مسح</button>
            </li>
          ))}
        </ul>
      )}
      {edit && <ProductForm initial={edit.id ? edit : null} cats={cats} nextSort={nextSort} say={say} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load() }} />}
    </div>
  )
}

function Categories({ cats, reload, say }) {
  const [edit, setEdit] = useState(null)
  const [saving, setSaving] = useState(false)
  const save = async () => {
    const e = edit
    if (!e.name_ar.trim() || !e.name_en.trim()) return say('اكتب الاسم عربي وإنجليزي')
    setSaving(true)
    let r
    if (e.isNew) {
      const slug = slugify(e.slug || e.name_en)
      if (!slug) { setSaving(false); return say('اكتب كود القسم بالإنجليزي (حروف وأرقام)') }
      if (cats.some((c) => c.slug === slug)) { setSaving(false); return say('الكود ده موجود قبل كده') }
      r = await supabase.from('categories').insert({ slug, name_ar: e.name_ar.trim(), name_en: e.name_en.trim(), sort: (cats.reduce((m, c) => Math.max(m, c.sort || 0), 0)) + 1 })
    } else r = await supabase.from('categories').update({ name_ar: e.name_ar.trim(), name_en: e.name_en.trim() }).eq('slug', e.slug)
    setSaving(false)
    if (r.error) return say('ما اتحفظش: ' + errText(r.error))
    say('اتحفظ ✔'); setEdit(null); reload()
  }
  const removeCat = async (c) => {
    const n = await supabase.from('products').select('id', { count: 'exact', head: true }).eq('category', c.slug)
    if (!n.error && n.count > 0) return say('القسم "' + c.name_ar + '" فيه ' + n.count + ' منتج. امسح المنتجات أو انقلها لقسم تاني الأول.')
    if (!confirm('تمسح القسم "' + c.name_ar + '" نهائي؟')) return
    const r = await supabase.from('categories').delete().eq('slug', c.slug)
    if (r.error) return say(/foreign|violates|23503/i.test(r.error.message + (r.error.code || '')) ? 'القسم فيه منتجات. امسحها أو انقلها لقسم تاني الأول.' : 'ما اتمسحش: ' + errText(r.error))
    say('اتمسح'); setEdit(null); reload()
  }
  const del = () => removeCat(edit)
  const toggle = async (c) => { const r = await supabase.from('categories').update({ active: !c.active }).eq('slug', c.slug); if (r.error) say(errText(r.error)); reload() }
  const swap = async (i, d) => {
    const a = cats[i], b = cats[i + d]
    if (!a || !b) return
    // give every category a clean 0..n order, then swap the two
    const order = cats.map((c) => c.slug); [order[i], order[i + d]] = [order[i + d], order[i]]
    for (let k = 0; k < order.length; k++) { const r = await supabase.from('categories').update({ sort: k }).eq('slug', order[k]); if (r.error) return say(errText(r.error)) }
    reload()
  }
  return (
    <div>
      <button className={btn + ' mb-4'} onClick={() => setEdit({ isNew: true, slug: '', name_ar: '', name_en: '' })}>+ قسم جديد</button>
      <ul className="grid gap-2">
        {cats.map((c, i) => (
          <li key={c.slug} className={'flex items-center gap-2 border-2 border-edge p-2 ' + (c.active ? '' : 'opacity-50')}>
            <div className="flex flex-col">
              <button className="px-2 leading-none text-sayad disabled:opacity-30" disabled={i === 0} onClick={() => swap(i, -1)}>▲</button>
              <button className="px-2 leading-none text-sayad disabled:opacity-30" disabled={i === cats.length - 1} onClick={() => swap(i, 1)}>▼</button>
            </div>
            <button className="min-w-0 flex-1 text-start" onClick={() => setEdit({ ...c })}><b>{c.name_ar}</b> <span className="text-sm text-mute" dir="ltr">{c.name_en} · {c.slug}</span></button>
            <button className={ghost + ' !px-3 !py-1.5 text-sm'} onClick={() => toggle(c)}>{c.active ? 'إخفاء' : 'إظهار'}</button>
            <button className={danger + ' !px-3 !py-1.5 text-sm'} onClick={() => removeCat(c)}>مسح</button>
          </li>
        ))}
      </ul>
      {edit && (
        <Modal title={edit.isNew ? 'قسم جديد' : 'تعديل قسم'} onClose={() => setEdit(null)} onSave={save} saving={saving} onDelete={edit.isNew ? null : del}>
          <Field label="الاسم بالعربي"><input className={inp} value={edit.name_ar} onChange={(e) => setEdit({ ...edit, name_ar: e.target.value })} /></Field>
          <Field label="الاسم بالإنجليزي"><input className={inp} dir="ltr" value={edit.name_en} onChange={(e) => setEdit({ ...edit, name_en: e.target.value })} /></Field>
          {edit.isNew && <Field label="كود القسم (للرابط)" hint="حروف إنجليزي وأرقام، مثلاً: boots. بيتحط في الرابط /category/boots"><input className={inp} dir="ltr" value={edit.slug} placeholder={slugify(edit.name_en)} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} /></Field>}
        </Modal>
      )}
    </div>
  )
}

function Offers({ say }) {
  const [rows, setRows] = useState(null)
  const [edit, setEdit] = useState(null)
  const [saving, setSaving] = useState(false)
  const load = useCallback(async () => { const r = await supabase.from('offers').select('*').order('sort').order('id'); if (r.error) say(errText(r.error)); else setRows(r.data) }, [say])
  useEffect(() => { load() }, [load])
  const save = async () => {
    const e = edit
    if (!e.title_ar.trim() || !e.title_en.trim()) return say('اكتب عنوان العرض عربي وإنجليزي')
    const row = { title_ar: e.title_ar.trim(), title_en: e.title_en.trim(), note_ar: e.note_ar || '', note_en: e.note_en || '', link: e.link || '', active: !!e.active }
    setSaving(true)
    const r = e.id ? await supabase.from('offers').update(row).eq('id', e.id) : await supabase.from('offers').insert({ ...row, sort: (rows || []).reduce((m, o) => Math.max(m, o.sort || 0), 0) + 1 })
    setSaving(false)
    if (r.error) return say('ما اتحفظش: ' + errText(r.error))
    say('اتحفظ ✔'); setEdit(null); load()
  }
  const removeOffer = async (o) => { if (!confirm('تمسح العرض "' + o.title_ar + '" نهائي؟')) return; const r = await supabase.from('offers').delete().eq('id', o.id); if (r.error) return say(errText(r.error)); say('اتمسح'); setEdit(null); load() }
  const del = () => removeOffer(edit)
  const toggleOffer = async (o) => { const r = await supabase.from('offers').update({ active: !o.active }).eq('id', o.id); if (r.error) say(errText(r.error)); load() }
  const f = (k) => (e) => setEdit({ ...edit, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  return (
    <div>
      <button className={btn + ' mb-4'} onClick={() => setEdit({ title_ar: '', title_en: '', note_ar: '', note_en: '', link: '', active: true })}>+ عرض جديد</button>
      {!rows ? <p>بيحمل...</p> : rows.length === 0 ? <p className="text-mute">مفيش عروض. لما تضيف عرض ظاهر، قسم العروض بيظهر في الصفحة الرئيسية.</p> : (
        <ul className="grid gap-2">{rows.map((o) => (
          <li key={o.id} className={'flex items-center gap-2 border-2 border-edge p-2 ' + (o.active ? '' : 'opacity-50')}>
            <button onClick={() => setEdit(o)} className="min-w-0 flex-1 text-start"><b>{o.title_ar}</b><span className="block text-sm text-mute">{o.note_ar} {o.active ? '' : '(مخفي)'}</span></button>
            <button className={ghost + ' !px-3 !py-1.5 text-sm'} onClick={() => toggleOffer(o)}>{o.active ? 'إخفاء' : 'إظهار'}</button>
            <button className={danger + ' !px-3 !py-1.5 text-sm'} onClick={() => removeOffer(o)}>مسح</button>
          </li>
        ))}</ul>
      )}
      {edit && (
        <Modal title={edit.id ? 'تعديل عرض' : 'عرض جديد'} onClose={() => setEdit(null)} onSave={save} saving={saving} onDelete={edit.id ? del : null}>
          <Field label="العنوان بالعربي"><input className={inp} value={edit.title_ar} onChange={f('title_ar')} /></Field>
          <Field label="العنوان بالإنجليزي"><input className={inp} dir="ltr" value={edit.title_en} onChange={f('title_en')} /></Field>
          <Field label="ملاحظة بالعربي"><input className={inp} value={edit.note_ar} onChange={f('note_ar')} /></Field>
          <Field label="ملاحظة بالإنجليزي"><input className={inp} dir="ltr" value={edit.note_en} onChange={f('note_en')} /></Field>
          <Field label="الرابط" hint="مثلاً /category/sneakers"><input className={inp} dir="ltr" value={edit.link} onChange={f('link')} /></Field>
          <label className="mb-3 flex items-center gap-2 font-bold"><input type="checkbox" className="size-5" checked={!!edit.active} onChange={f('active')} /> ظاهر في الموقع</label>
        </Modal>
      )}
    </div>
  )
}

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [tab, setTab] = useState('products')
  const [cats, setCats] = useState([])
  const [msg, setMsg] = useState('')
  const say = useCallback((m) => { setMsg(m); clearTimeout(say.t); say.t = setTimeout(() => setMsg(''), 4000) }, [])

  useEffect(() => {
    document.title = 'لوحة التحكم'
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m)
    return () => m.remove()
  }, [])
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session || null))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s || null))
    return () => data.subscription.unsubscribe()
  }, [])
  const loadCats = useCallback(async () => {
    const r = await supabase.from('categories').select('*').order('sort').order('slug')
    if (r.error) say('ما قدرتش أحمل الأقسام: ' + errText(r.error)); else setCats(r.data)
  }, [say])
  useEffect(() => { if (session) loadCats() }, [session, loadCats])

  if (!supabase) return <p className="p-6" dir="rtl">الاتصال بـ Supabase مش شغال (راجع ملف .env).</p>
  if (session === undefined) return <p className="p-6" dir="rtl">...</p>
  if (!session) return <Login onDone={() => {}} />

  const tabs = [['products', 'المنتجات'], ['categories', 'الأقسام'], ['offers', 'العروض']]
  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-4" dir="rtl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-body text-2xl font-black">لوحة التحكم</h1>
        <div className="flex gap-2">
          <a href="/" className={ghost + ' !px-3 !py-1.5 text-sm'}>الموقع</a>
          <button className={ghost + ' !px-3 !py-1.5 text-sm'} onClick={() => supabase.auth.signOut()}>خروج</button>
        </div>
      </div>
      <div className="mb-5 grid grid-cols-3 gap-2">
        {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={(tab === k ? btn : ghost) + ' !px-2'}>{l}</button>)}
      </div>
      {tab === 'products' && <Products cats={cats} say={say} />}
      {tab === 'categories' && <Categories cats={cats} reload={loadCats} say={say} />}
      {tab === 'offers' && <Offers say={say} />}
      {msg && <div className="fixed inset-x-0 top-3 z-[60] mx-auto w-fit max-w-[92%] border-2 border-sayad bg-night px-4 py-2 font-bold shadow-lg">{msg}</div>}
    </div>
  )
}
