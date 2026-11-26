// Products are split per category in src/data/products/*.js.
// This file merges them. The rest of the app only imports from here.
import { sports } from './products/sports.js'
import { classic } from './products/classic.js'
import { sneakers } from './products/sneakers.js'
import { casual } from './products/casual.js'
import { kids } from './products/kids.js'
import { womens } from './products/womens.js'
import { slippers } from './products/slippers.js'
import { belts } from './products/belts.js'
import { caps } from './products/caps.js'
import { socks } from './products/socks.js'
import { sunglasses } from './products/sunglasses.js'
import { watches } from './products/watches.js'
import { other } from './products/other.js'

export { sports, classic, sneakers, casual, kids, womens, slippers, belts, caps, socks, sunglasses, watches, other }

export const products = [...sports, ...classic, ...sneakers, ...casual, ...kids, ...womens, ...slippers, ...belts, ...caps, ...socks, ...sunglasses, ...watches, ...other]

export const getProduct = (id) => products.find((p) => String(p.id) === String(id))
export const getByCategory = (slug) => products.filter((p) => p.category === slug)
