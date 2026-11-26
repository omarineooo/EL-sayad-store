import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import BackgroundArt from './BackgroundArt.jsx'

export default function Layout() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    window.scrollTo(0, 0)
    first.current = false
  }, [pathname])
  const animate = !first.current
  return (
    <div className="relative flex min-h-screen flex-col">
      <BackgroundArt />
      <Navbar />
      {animate && <div key={"c" + pathname} className="curtain" aria-hidden="true" />}
      <main key={"m" + pathname} className={`relative z-10 flex-1 ${animate ? 'page-enter' : ''}`}>
        <Outlet />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  )
}
