import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import SafeCanvas from './SafeCanvas.jsx'
import { asset } from '../asset.js'

const HangarViewer = lazy(() => import('../three/HangarViewer.jsx'))

const PARTS = [
  ['Gimbal', '3-axis stabilised 6K camera'],
  ['Arms', 'Folding carbon-weave, gold hinges'],
  ['Props', 'Twisted low-noise blades'],
  ['Power', 'Hot-swap smart battery'],
]

export default function Hangar({ has3d }) {
  const stage = useRef()
  const [inView, setInView] = useState(false)
  const [exploded, setExploded] = useState(false)
  const [spinning, setSpinning] = useState(true)

  // Only run the viewer's WebGL context while it is near the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '200px 0px' })
    io.observe(stage.current)
    return () => io.disconnect()
  }, [])

  return (
    <section className="section hangar" id="hangar" data-stage>
      <div className="container hangar__inner">
        <header className="hangar__head reveal">
          <p className="eyebrow">Hangar</p>
          <h2>
            Inspect the
            <br />
            airframe.
          </h2>
          <p className="section__lede">
            Drag to orbit our flagship platform. Take it apart to see how every component is engineered to keep the
            camera steady and the mission on schedule.
          </p>
          <ul className="parts">
            {PARTS.map(([k, v]) => (
              <li key={k}>
                <span className="mono">{k}</span>
                {v}
              </li>
            ))}
          </ul>
        </header>

        <div className="viewer reveal" ref={stage}>
          {has3d ? (
            inView && (
              <SafeCanvas fallback={<img className="viewer__fallback" src={asset('/assets/emblem.png')} alt="" />}>
                <Suspense fallback={null}>
                  <HangarViewer exploded={exploded} spinning={spinning} />
                </Suspense>
              </SafeCanvas>
            )
          ) : (
            <img className="viewer__fallback" src={asset('/assets/emblem.png')} alt="" />
          )}
          <i className="viewer__corner viewer__corner--tl" />
          <i className="viewer__corner viewer__corner--tr" />
          <i className="viewer__corner viewer__corner--bl" />
          <i className="viewer__corner viewer__corner--br" />
          <span className="viewer__tag mono">NKB-01 · Flagship</span>
          {has3d && <span className="viewer__hint mono">Drag to rotate</span>}
          {has3d && (
            <div className="viewer__controls">
              <button className={`toggle ${exploded ? 'toggle--on' : ''}`} aria-pressed={exploded} onClick={() => setExploded((v) => !v)}>
                {exploded ? 'Assemble' : 'Explode view'}
              </button>
              <button className={`toggle ${spinning ? 'toggle--on' : ''}`} aria-pressed={spinning} onClick={() => setSpinning((v) => !v)}>
                Rotors {spinning ? 'on' : 'off'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
