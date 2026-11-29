import { useEffect, useState } from 'react'
import { requestQuote } from '../lead.js'

/** Floating "get a quote" prompt: appears after the hero, hides while the form or footer is on screen. */
export default function QuoteDock() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const targets = [document.getElementById('contact'), document.querySelector('.footer')].filter(Boolean)
    const visible = new Set()
    const update = () => setShow(window.scrollY > window.innerHeight * 0.85 && visible.size === 0)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)))
        update()
      },
      { threshold: 0.08 },
    )
    targets.forEach((t) => io.observe(t))
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [])

  return (
    <div className={`dock ${show ? 'dock--on' : ''}`} aria-hidden={!show}>
      <p className="dock__text">
        <strong>Free, no-obligation quote</strong>
        <span>Reply within one working day</span>
      </p>
      <button type="button" className="btn btn--navy btn--sm" tabIndex={show ? 0 : -1} onClick={() => requestQuote()}>
        Get a quote
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 10h11m-4-4 4 4-4 4" />
        </svg>
      </button>
    </div>
  )
}
