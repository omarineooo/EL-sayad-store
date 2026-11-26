import { useState } from 'react'
import Placeholder from './Placeholder.jsx'

// Shows the real photo when there is one. If it is missing or fails to load, shows the placeholder.
export default function ProductImage({ src, label, ratio = '1 / 1', className = '' }) {
  const [bad, setBad] = useState(null)
  if (!src || bad === src) return <Placeholder label={label} ratio={ratio} />
  return (
    <div className={'overflow-hidden bg-panel ' + className} style={{ aspectRatio: ratio }}>
      <img src={src} alt={typeof label === 'string' ? label : ''} loading="lazy" onError={() => setBad(src)} className="size-full object-cover" />
    </div>
  )
}
