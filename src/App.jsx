import { lazy, Suspense, useEffect, useState } from 'react'
import Loader from './components/Loader.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Credentials from './components/Credentials.jsx'
import Services from './components/Services.jsx'
import Inspections from './components/Inspections.jsx'
import Engineering from './components/Engineering.jsx'
import Hangar from './components/Hangar.jsx'
import Process from './components/Process.jsx'
import Faq from './components/Faq.jsx'
import Contact from './components/Contact.jsx'
import QuoteDock from './components/QuoteDock.jsx'
import Footer from './components/Footer.jsx'
import SafeCanvas from './components/SafeCanvas.jsx'
import { flight } from './three/store.js'

const Scene = lazy(() => import('./three/Scene.jsx'))

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [has3d] = useState(webglAvailable)

  // Map scroll position to a fractional "stage" the 3D rig flies between.
  // The drone holds still while a section is centred and travels between them.
  useEffect(() => {
    const sections = [...document.querySelectorAll('[data-stage]')]
    let centers = []
    const measure = () => {
      centers = sections.map((s) => {
        const r = s.getBoundingClientRect()
        return r.top + window.scrollY + r.height / 2
      })
    }
    const update = () => {
      const v = window.scrollY + window.innerHeight / 2
      let stage = 0
      if (v >= centers[centers.length - 1]) stage = centers.length - 1
      else if (v > centers[0]) {
        const i = centers.findIndex((c, k) => v >= c && v < centers[k + 1])
        stage = i + smoothstep(0.18, 0.82, (v - centers[i]) / (centers[i + 1] - centers[i]))
      }
      flight.stage = stage
    }
    const onResize = () => {
      measure()
      update()
    }
    const onPointer = (e) => {
      if (e.pointerType === 'touch') return // finger drags shouldn't yank the drone around
      flight.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      flight.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    onResize()
    const ro = new ResizeObserver(onResize)
    ro.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  // Reveal-on-scroll for elements marked .reveal
  useEffect(() => {
    if (!ready) return
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    )
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ready])

  const finishIntro = () => {
    flight.ready = true
    setReady(true)
  }

  return (
    <>
      <Loader onDone={finishIntro} />
      {has3d && (
        <SafeCanvas>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </SafeCanvas>
      )}
      <Nav hud={has3d} />
      <main className={ready ? 'is-ready' : ''}>
        <Hero has3d={has3d} />
        <Marquee />
        <Credentials />
        <Services />
        <Inspections has3d={has3d} />
        <Engineering />
        <Hangar has3d={has3d} />
        <Process />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <QuoteDock />
    </>
  )
}
