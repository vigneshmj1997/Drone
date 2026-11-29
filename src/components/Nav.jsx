import { useEffect, useState } from 'react'
import Hud from './Hud.jsx'
import { asset } from '../asset.js'

const LINKS = [
  ['Capabilities', '#services'],
  ['Engineering', '#engineering'],
  ['Hangar', '#hangar'],
  ['Process', '#process'],
  ['Contact', '#contact'],
]

export default function Nav({ hud }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobile menu: lock page scroll, close on Escape or when resizing to desktop.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const mq = window.matchMedia('(min-width: 1024px)')
    const onMq = (e) => e.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
      <a href="#top" className="nav__brand" aria-label="NEKHBET home" onClick={close}>
        <img src={asset('/assets/emblem.png')} alt="" className="nav__emblem" />
        <img src={asset('/assets/wordmark.png')} alt="NEKHBET" className="nav__wordmark" />
      </a>
      {hud && <Hud />}
      <nav className="nav__links" id="site-menu" aria-label="Primary">
        {LINKS.map(([label, href], i) => (
          <a key={href} href={href} onClick={close} style={{ '--i': i }}>
            <span className="nav__num mono">{String(i + 1).padStart(2, '0')}</span>
            {label}
          </a>
        ))}
        <a href="#contact" className="btn btn--navy btn--sm nav__cta" onClick={close} style={{ '--i': LINKS.length }}>
          Book a flight
        </a>
        <p className="nav__menu-foot mono">Aerial Solution · 25°07′N 32°48′E</p>
      </nav>
      <button
        className="nav__toggle"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>
    </header>
  )
}
