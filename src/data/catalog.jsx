// Live catalog: categories, products and offers come from Supabase.
// It starts with the data files (so the page is never blank) and falls back to them
// if Supabase is unreachable or empty.
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase.js'
import { categories as codeCategories } from './store.js'
import { products as codeProducts } from './products.js'
import { offers as codeOffers } from './offers.js'

const CACHE = 'sayad-catalog-v1'

const fallback = {
  categories: codeCategories,
  products: codeProducts,
  offers: codeOffers,
}

const mapCategory = (r) => ({ slug: r.slug, ar: r.name_ar, en: r.name_en })
const mapProduct = (r) => ({
  id: r.id,
  category: r.category,
  nameAr: r.name_ar,
  nameEn: r.name_en,
  price: Number(r.price),
  oldPrice: r.old_price == null ? undefined : Number(r.old_price),
  sizes: r.sizes || [],
  colorsAr: r.colors_ar || [],
  colorsEn: r.colors_en || [],
  descAr: r.desc_ar || '',
  descEn: r.desc_en || '',
  images: r.images || [],
})
const mapOffer = (r) => ({
  id: r.id,
  titleAr: r.title_ar,
  titleEn: r.title_en,
  noteAr: r.note_ar,
  noteEn: r.note_en,
  link: r.link,
})

function readCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE) || 'null')
    if (c && Array.isArray(c.categories) && c.categories.length && Array.isArray(c.products)) return c
  } catch {}
  return null
}

function build(data, ready) {
  const { categories, products, offers } = data
  return {
    categories,
    products,
    offers,
    ready,
    getProduct: (id) => products.find((p) => String(p.id) === String(id)),
    getByCategory: (slug) => products.filter((p) => p.category === slug),
  }
}

const Ctx = createContext(build(fallback, true))

export function CatalogProvider({ children }) {
  const [data, setData] = useState(() => (supabase && readCache()) || fallback)
  const [ready, setReady] = useState(!supabase)

  const load = useMemo(
    () => async () => {
      if (!supabase) return
      try {
        const [c, p, o] = await Promise.all([
          supabase.from('categories').select('*').eq('active', true).order('sort').order('slug'),
          supabase.from('products').select('*').eq('active', true).order('sort').order('id'),
          supabase.from('offers').select('*').eq('active', true).order('sort').order('id'),
        ])
        if (c.error || p.error || !c.data?.length) throw c.error || p.error || new Error('empty catalog')
        const next = {
          categories: c.data.map(mapCategory),
          products: p.data.map(mapProduct),
          offers: { enabled: !o.error && !!o.data?.length, items: o.error ? [] : o.data.map(mapOffer) },
        }
        setData(next)
        try { localStorage.setItem(CACHE, JSON.stringify(next)) } catch {}
      } catch (e) {
        console.warn('Catalog: using the data files (' + (e?.message || 'offline') + ')')
      } finally {
        setReady(true)
      }
    },
    []
  )

  useEffect(() => {
    load()
    // refresh when the tab comes back, so admin edits show up without a manual reload
    const onVis = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [load])

  const value = useMemo(() => build(data, ready), [data, ready])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useCatalog = () => useContext(Ctx)
