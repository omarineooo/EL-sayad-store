import { createElement, useEffect, useRef, useState } from 'react'
import motionCss from './motion.css?inline'

const VERSION = 'motion v4'

// Windows "Show animations" off / battery saver / macOS "Reduce motion" turn on prefers-reduced-motion.
// Add ?motion=on to any URL to force animations on (remembered), ?motion=off to go back.
if (typeof window !== 'undefined') {
  // Injected from JS so it works no matter how index.css / Tailwind is set up.
  if (!document.getElementById('motion-css')) {
    const st = document.createElement('style')
    st.id = 'motion-css'
    st.textContent = motionCss
    document.head.appendChild(st)
  }
  const q = new URLSearchParams(window.location.search).get('motion')
  if (q === 'on') localStorage.setItem('motion', 'on')
  if (q === 'off') localStorage.removeItem('motion')
  if (localStorage.getItem('motion') === 'on') document.documentElement.dataset.motion = 'on'
  console.info(
    '[' + VERSION + '] system reduced-motion =',
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    '| forced on =',
    document.documentElement.dataset.motion === 'on'
  )
  if (q === 'debug') sessionStorage.setItem('motion-debug', '1')
  if (q === 'nodebug') sessionStorage.removeItem('motion-debug')
  if (sessionStorage.getItem('motion-debug')) {
    const box = document.createElement('pre')
    box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;background:#000;color:#0f0;font:12px/1.4 monospace;padding:8px;max-width:92vw;white-space:pre-wrap;pointer-events:none'
    const tick = () => {
      const probe = document.createElement('div')
      probe.className = 'rv rv-up'
      probe.style.cssText = 'position:absolute;visibility:hidden'
      document.body.appendChild(probe)
      const op = getComputedStyle(probe).opacity
      probe.remove()
      box.textContent = [
        VERSION + '  (?motion=nodebug hides this)',
        'system reduced-motion: ' + window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        'forced on: ' + (document.documentElement.dataset.motion === 'on'),
        'css loaded (rv hidden state, want 0): ' + op,
        'reveal elements: ' + document.querySelectorAll('.rv').length + ', revealed: ' + document.querySelectorAll('.rv-in').length,
        'page wipe elements: ' + document.querySelectorAll('.curtain').length,
        'IntersectionObserver: ' + ('IntersectionObserver' in window),
        'path: ' + location.pathname,
      ].join('\n')
    }
    const start = () => { document.body.appendChild(box); tick(); setInterval(tick, 800) }
    if (document.body) start()
    else document.addEventListener('DOMContentLoaded', start)
  }
}

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  document.documentElement.dataset.motion !== 'on'

// Reveals its children when scrolled into view.
// from: up | down | start | end | scale | fade | mask | rise
// start/end follow the page direction (flip automatically in Arabic).
export default function Reveal({ as = 'div', from = 'up', delay = 0, className = '', style, children, ...rest }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced() || !('IntersectionObserver' in window)) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0, rootMargin: from === 'rise' ? '0px' : '0px 0px -8% 0px' }
    )
    // A fully clipped element never counts as visible, so rise watches its (visible) parent box.
    io.observe(from === 'rise' ? el.parentElement || el : el)
    return () => io.disconnect()
  }, [from])
  return createElement(
    as,
    { ref, className: `rv rv-${from} ${shown ? 'rv-in' : ''} ${className}`, style: { ...style, '--rv-d': `${delay}ms` }, ...rest },
    children
  )
}
